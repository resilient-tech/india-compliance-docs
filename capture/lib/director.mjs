// Records a scripted walkthrough as 2x frames plus a timeline; render.py adds camera, cursor and captions.
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { chromium } from "playwright-core";
import { toWebpAll } from "./webp.mjs";

const VIEWPORT = { width: 1280, height: 720 };
const DPR = 2;
// Every still has this width, so all render at the same scale in the docs column; a form fits in it.
const STILL_WIDTH = 960;
// A phone still is the whole page at this width, 800 px at 2x, and tall enough that a stacked form never scrolls.
const PHONE_WIDTH = 400;
const PHONE_HEIGHT = 2400;
// A phone page caps its title at 125 px, so a still would end a name in "...": the title takes the room it needs,
// and when it is long the buttons move under it, on the right.
const PHONE_HEAD = `
  .page-head .es-breadcrumbs, .page-head .es-breadcrumbs__label { max-width: none !important }
  .page-head .title-area { overflow: visible !important }
  .page-head, .page-head .page-head-content { height: auto !important; flex-wrap: wrap !important; row-gap: 8px }
  .page-head .standard-items-section { margin-left: auto }
`;
// The ring is docs green; a dark still takes the green VitePress uses on a dark page.
// The docs link underline: brand green at 70% on light, 55% on dark (theme/index.css), so a ring reads as the same mark.
const RING = { light: "rgb(15 107 92 / 70%)", dark: "rgb(94 209 185 / 55%)" };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function record({ base, sid, dir, name, story, data, dark = false }) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.join(dir, "frames"), { recursive: true });

  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: DPR,
    });
    await context.addCookies([
      { name: "sid", value: sid, domain: "localhost", path: "/" },
    ]);
    // Collapsed desk sidebar: more room for the form, less to read.
    await context.addInitScript(() =>
      localStorage.setItem("desk-sidebar-collapsed", "1"),
    );
    // Scrollbars are noise on video.
    await context.addInitScript(() =>
      addEventListener("DOMContentLoaded", () => {
        const s = document.createElement("style");
        s.textContent =
          "::-webkit-scrollbar{display:none} *{scrollbar-width:none} input,textarea{caret-color:#111}";
        document.head.append(s);
      }),
    );
    const page = await context.newPage();
    await page.goto(base + story.url);

    const frames = [];
    const events = [];
    const now = () => performance.now() / 1000;
    // Screencast frames come at 1x, so poll 2x screenshots instead (~20 fps; render.py fills to 30).
    const cdp = await context.newCDPSession(page);
    // One capture at a time: overlapping captureScreenshot calls with different clips return tiled garbage.
    let queue = Promise.resolve();
    // A dark still runs in the queue as a whole, so no video frame catches the page in the dark theme.
    const alone = (work) => (queue = queue.then(work));
    const shoot = (params) => cdp.send("Page.captureScreenshot", params);
    const capture = (params) => alone(() => shoot(params));
    // A capture puts the old page size back when it ends, so a story's resize waits its turn too.
    const resize = page.setViewportSize.bind(page);
    page.setViewportSize = (size) => (queue = queue.then(() => resize(size)));
    const clip = { x: 0, y: 0, ...VIEWPORT, scale: DPR };

    // render.py crops and scales assuming 2x frames; a 1x or 4x frame would silently blur or misplace the camera.
    const probe = Buffer.from((await capture({ format: "png", clip })).data, "base64");
    const size = `${probe.readUInt32BE(16)}x${probe.readUInt32BE(20)}`;
    const want = `${VIEWPORT.width * DPR}x${VIEWPORT.height * DPR}`;
    if (size !== want) throw new Error(`frames are ${size}, expected ${want}`);

    let capturing = true;
    const loop = (async () => {
      while (capturing) {
        const t = now();
        const { data: jpeg } = await capture({
          format: "jpeg",
          quality: 90,
          optimizeForSpeed: true,
          clip,
        });
        const f = `${String(frames.length).padStart(5, "0")}.jpg`;
        fs.writeFileSync(path.join(dir, "frames", f), Buffer.from(jpeg, "base64"));
        frames.push({ t: (t + now()) / 2, f });
      }
    })();

    const still = (s) => path.join(dir, `${name}_${s}.png`);
    // Where each phone crop sits in its full still, in still pixels; --publish copies it to the docs.
    const crops = {};
    const d = director(page, events, now, capture, still, crops, dark && ((params) => alone(() => inDark(page, () => shoot(params)))));
    await d.ready();
    await sleep(300);
    const start = now();
    try {
      await story.run(d, data);
    } finally {
      capturing = false;
      await loop;
      fs.writeFileSync(path.join(dir, "crops.json"), JSON.stringify(crops));
    }
    fs.writeFileSync(
      path.join(dir, "timeline.json"),
      JSON.stringify({ viewport: VIEWPORT, dpr: DPR, start, end: now(), frames, events }),
    );
    console.log(`${name}: ${frames.length} frames, ${(now() - start).toFixed(1)}s`);
  } finally {
    await browser.close();
  }
  // Chromium captures PNG; each still is kept as a lossless WebP with the same pixels, about a third of the size.
  const { failed } = await toWebpAll(fs.readdirSync(dir).filter((f) => f.endsWith(".png")).map((f) => path.join(dir, f)));
  if (failed.length) throw new Error(`stills left as PNG: ${failed.join("; ")}`);
}

// Takes a screenshot with the desk in its dark theme, as the theme switcher sets it, then puts the theme back.
// The theme changes only on this page, so the capture user's own setting stays as it is.
async function inDark(page, shoot) {
  const theme = (mode) =>
    page.evaluate(
      ([mode, ring]) =>
        new Promise((done) => {
          const root = document.documentElement;
          // Without transitions the still shows the finished colours.
          if (!document.getElementById("docs-no-transitions")) {
            const s = Object.assign(document.createElement("style"), { id: "docs-no-transitions" });
            s.textContent = "*, *::before, *::after { transition: none !important }";
            document.head.append(s);
          }
          window.docsTheme ??= [root.getAttribute("data-theme-mode"), root.getAttribute("data-theme")];
          const [mode0, theme0] = mode === "dark" ? ["dark", "dark"] : window.docsTheme;
          mode0 ? root.setAttribute("data-theme-mode", mode0) : root.removeAttribute("data-theme-mode");
          theme0 ? root.setAttribute("data-theme", theme0) : root.removeAttribute("data-theme");
          const r = document.getElementById("docs-ring");
          if (r) r.style.borderColor = ring;
          // Two frames, so the new colours are painted before the screenshot.
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              if (mode !== "dark") {
                delete window.docsTheme;
                document.getElementById("docs-no-transitions")?.remove();
              }
              done();
            }),
          );
        }),
      [mode, RING[mode]],
    );
  await theme("dark");
  try {
    return await shoot();
  } finally {
    await theme("light");
  }
}

// The corner of a phone crop where the docs' enlarge badge crosses no ring: top right when it can.
// The badge reaches 14 px into a crop shown 342 px wide, the docs column on a 390 px phone; 16 px leaves a gap.
function badgeCorner({ width, height, ring }) {
  if (!ring) return "tr";
  const size = (16 * width) / Math.min(342, width);
  const [rx, ry, rw, rh] = ring;
  const corners = { tr: [width - size, 0], tl: [0, 0], br: [width - size, height - size], bl: [0, height - size] };
  // The 3 px line crosses the square when the square meets the ring's box without sitting wholly inside the line.
  const crosses = ([x, y]) =>
    x < rx + rw && x + size > rx && y < ry + rh && y + size > ry &&
    !(x >= rx + 3 && x + size <= rx + rw - 3 && y >= ry + 3 && y + size <= ry + rh - 3);
  return Object.keys(corners).find((c) => !crosses(corners[c])) ?? "tr";
}

// `captureDark` is set when the run takes dark stills too: each still is taken again in the desk's dark theme, the same rectangle.
function director(page, events, now, capture, still, crops, captureDark) {
  let mouse = { x: VIEWPORT.width * 0.62, y: VIEWPORT.height * 0.55 };
  let zoomed = false;
  let ended = false;
  const log = (e) => events.push({ t: now(), ...e });
  const locate = (target) =>
    typeof target === "string" ? page.locator(target).first() : target;
  const box = async (target) => {
    const b = await locate(target).boundingBox();
    return [b.x, b.y, b.width, b.height];
  };
  const field = (name) =>
    page.locator(`.frappe-control[data-fieldname="${name}"]`).first();

  // One 2x still `width` CSS px wide, centred on the targets and ending at `edge` at most; a phone still is the whole page.
  const frame = async (file, targets, { pad, ring, top, width, edge, whole = false }) => {
    await d.scrollTo(targets[0], top, 1);
    const boxes = await Promise.all(targets.map(box));
    const left = Math.min(...boxes.map((b) => b[0]));
    const right = Math.max(...boxes.map((b) => b[0] + b[2]));
    const view = page.viewportSize();
    if (!whole && right - left > width) {
      throw new Error(
        `${path.basename(file)}: targets are ${Math.round(right - left)}px wide; a still is ${width}px. ` +
          `Left and right edges: ${JSON.stringify(boxes.map((b) => [Math.round(b[0]), Math.round(b[0] + b[2])]))}`,
      );
    }
    const x0 = whole ? 0 : Math.min(Math.max(0, (left + right - width) / 2), edge - width);
    const y0 = Math.max(0, Math.min(...boxes.map((b) => b[1])) - pad);
    // A story can make the page taller for a still of a long form.
    const y1 = Math.min(view.height, Math.max(...boxes.map((b) => b[1] + b[3])) + pad);
    await page.evaluate(() => document.activeElement?.blur());
    let drawn = null;
    if (ring) {
      const rings = await Promise.all([].concat(ring).map(box));
      const [rx, ry] = [Math.min(...rings.map((b) => b[0])), Math.min(...rings.map((b) => b[1]))];
      const rw = Math.max(...rings.map((b) => b[0] + b[2])) - rx;
      const rh = Math.max(...rings.map((b) => b[1] + b[3])) - ry;
      drawn = [rx - 9 - x0, ry - 9 - y0, rw + 18, rh + 18];
      await page.evaluate(
        ([x, y, w, h, ring]) => {
          const r = Object.assign(document.createElement("div"), { id: "docs-ring" });
          Object.assign(r.style, {
            position: "fixed",
            left: `${x - 9}px`,
            top: `${y - 9}px`,
            width: `${w + 18}px`,
            height: `${h + 18}px`,
            border: `2px solid ${ring}`,
            borderRadius: "12px",
            zIndex: 9999,
            pointerEvents: "none",
          });
          document.body.append(r);
        },
        [rx, ry, rw, rh, RING.light],
      );
    }
    const params = {
      format: "png",
      clip: { x: x0, y: y0, width, height: y1 - y0, scale: DPR },
      // Paint below the first 720 px when a story made the page taller.
      captureBeyondViewport: true,
    };
    fs.writeFileSync(file, Buffer.from((await capture(params)).data, "base64"));
    // name_shot.dark.png and name_shot.dark.phone.png sit beside the light ones, so the docs find them.
    if (captureDark) fs.writeFileSync(file.replace(/(\.phone)?\.png$/, ".dark$1.png"), Buffer.from((await captureDark(params)).data, "base64"));
    await page.evaluate(() => document.getElementById("docs-ring")?.remove());
    // The ring's outer edge is given from the still's top left.
    return { x: x0, y: y0, width, height: y1 - y0, ring: drawn };
  };

  const d = {
    page,
    field,
    cell: (table, row, fieldname) =>
      field(table)
        .locator(`.grid-row[data-idx="${row}"] [data-fieldname="${fieldname}"]`)
        .first(),
    // CSS for a phone still: only these columns of the child table, at these CSS px widths, without the tick boxes,
    // row numbers and edit buttons. About 340 px fit; a longer name wraps.
    columns(table, widths) {
      const grid = `.frappe-control[data-fieldname="${table}"]`;
      const keep = Object.keys(widths).map((f) => `:not([data-fieldname="${f}"])`).join("");
      return [
        `${grid} .grid-static-col${keep}, ${grid} .row-check, ${grid} .row-index, ${grid} .col:has(> .btn-open-row) { display: none !important }`,
        `${grid} .sticky-grid-col { position: static !important }`,
        // A phone still is all a phone reader sees, so a long name or heading wraps instead of ending in "...".
        `${grid} .grid-heading-row, ${grid} .grid-static-col { height: auto !important; min-height: 32px }`,
        `${grid} .grid-static-col .ellipsis { white-space: normal !important; overflow: visible !important; text-overflow: clip !important }`,
        ...Object.entries(widths).map(
          ([f, w]) => `${grid} .grid-static-col[data-fieldname="${f}"] { flex: 1 0 ${w}px !important; width: ${w}px !important }`,
        ),
      ].join("\n");
    },
    // CSS for a phone still: only these fields of the form, and only the sections and columns that hold them.
    only(...fieldnames) {
      const kept = fieldnames.map((f) => `[data-fieldname="${f}"]`);
      const keep = kept.map((k) => `:not(${k})`).join("");
      const has = kept.map((k) => `.frappe-control${k}`).join(", ");
      return [
        `.form-column > form > .frappe-control[data-fieldname]${keep} { display: none !important }`,
        `.form-layout .form-section:not(:has(${has})), .form-layout .form-column:not(:has(${has})) { display: none !important }`,
      ].join("\n");
    },
    // CSS for a phone still of a report: only these columns, by index, at these CSS px widths.
    reportColumns(widths) {
      const keep = Object.keys(widths).map((i) => `:not(.dt-cell--col-${i})`).join("");
      return [
        `.dt-cell${keep} { display: none !important }`,
        // A sticky column keeps its place from the full table, which leaves a gap where the hidden columns were.
        `.dt-cell--sticky { position: static !important }`,
        ...Object.entries(widths).map(
          ([i, w]) => `.dt-cell__content--col-${i}, .dt-cell__content--header-${i} { width: ${w}px !important }`,
        ),
      ].join("\n");
    },
    // CSS for a phone still: only these elements, what is inside them and the ring show, on white, so a crop cuts no word.
    alone: (...selectors) =>
      `body * { visibility: hidden !important }\n${[...selectors, "#docs-ring"].map((s) => `${s}, ${s} *`).join(", ")} { visibility: visible !important }`,
    // CSS for a phone still of a report: on a phone its filters fill the screen.
    noFilters: ".page-form { display: none !important }",
    wait: (ms) => sleep(ms),
    ready: () => page.waitForLoadState("networkidle").then(() => sleep(1500)),
    caption: (text) => log({ kind: "caption", text }),
    end: () => {
      ended = true;
      log({ kind: "end" });
    },
    // Zoom so the target fills the frame, capped so text stays crisp from 2x frames.
    async zoom(target, max = 1.8) {
      zoomed = true;
      log({ kind: "zoom", rect: await box(target), max });
    },
    zoomOut() {
      zoomed = false;
      log({ kind: "zoom", rect: null });
    },
    async move(target, ms) {
      const [x, y, w, h] = await box(target);
      const to = { x: x + Math.min(w / 2, 60), y: y + h / 2 };
      const dist = Math.hypot(to.x - mouse.x, to.y - mouse.y);
      ms ??= Math.min(900, 350 + dist * 0.8);
      const from = { ...mouse };
      const t0 = performance.now();
      for (let p = 0; p < 1; ) {
        p = Math.min(1, (performance.now() - t0) / ms);
        mouse = {
          x: from.x + (to.x - from.x) * ease(p),
          y: from.y + (to.y - from.y) * ease(p),
        };
        await page.mouse.move(mouse.x, mouse.y);
        log({ kind: "cursor", ...mouse });
        await sleep(12);
      }
    },
    async click(target) {
      await d.move(target);
      await sleep(120);
      log({ kind: "click", ...mouse });
      await page.mouse.click(mouse.x, mouse.y);
      await sleep(250);
    },
    async type(text, delay = 70) {
      await page.keyboard.type(text, { delay });
      await sleep(500);
    },
    async replace(text) {
      await page.keyboard.press("ControlOrMeta+A");
      await d.type(text);
    },
    async pick(text) {
      const option = page
        .locator("ul[role=listbox]:visible [role=option]", { hasText: text })
        .first();
      await option.waitFor();
      await d.click(option);
      await sleep(900);
    },
    // Smooth-scroll the desk's scroll container so the target sits `top` px below the viewport top.
    async scrollTo(target, top = 110, ms = 800) {
      const el = await locate(target).elementHandle();
      await page.evaluate(
        ([el, top, ms]) =>
          new Promise((done) => {
            const sc =
              document.querySelector(".main-section") || document.scrollingElement;
            const from = sc.scrollTop;
            const to = from + el.getBoundingClientRect().top - top;
            const t0 = performance.now();
            const ease = (t) =>
              t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
            const step = () => {
              const p = Math.min(1, (performance.now() - t0) / ms);
              sc.scrollTop = from + (to - from) * ease(p);
              p < 1 ? requestAnimationFrame(step) : done();
            };
            step();
          }),
        [el, top, ms],
      );
      await sleep(200);
    },
    // A new caption; the camera pulls back so the viewer sees where the next step happens.
    async step(text) {
      d.caption(text);
      if (zoomed) d.zoomOut();
      await sleep(500);
    },
    // Scroll only when the target sits under the sticky header or the caption, then zoom in and let the camera land.
    async focus(target, { zoom = 1.8 } = {}) {
      if (zoomed) {
        d.zoomOut();
        await sleep(500);
      }
      const [, y, , h] = await box(target);
      const header = await page.evaluate(
        () => document.querySelector(".page-head")?.getBoundingClientRect().bottom ?? 0,
      );
      if (y < header + 20 || y + h > VIEWPORT.height - 120) {
        await d.scrollTo(target, header + 60);
      }
      await d.zoom(target, zoom);
      await sleep(450);
    },
    hold: (ms = 2500) => sleep(ms),
    // 2x still, STILL_WIDTH wide and centred on the targets, with an optional green ring around the ring target or targets.
    // Then the same targets again with the page PHONE_WIDTH wide, where ERPNext stacks a form's columns, as name.phone.png.
    // `phone: false` skips that; `phone: { targets, ring, pad, top, width, height, before, after }` changes it, and `before`/`after` run around it.
    // A wider phone still holds one more table column, at a smaller size on the phone.
    // `phone: { css }` styles the page for the phone still only, for example with d.columns().
    // `phone: { crop: true }` keeps the page as it is and cuts PHONE_WIDTH around the targets, for a menu or dialog that a narrow page would move.
    async shot(name, targets, { pad = 20, ring, top = 150, phone = {} } = {}) {
      const full = await frame(still(name), [].concat(targets), { pad, ring, top, width: STILL_WIDTH, edge: VIEWPORT.width });
      // The resize would show in the video, so a still taken before d.end() gets no phone copy.
      if (!phone || !ended) return;
      // The first target places a phone crop in the full still, as the page may scroll between the two.
      // It is held, not found again, so phone CSS that hides it from a :visible selector still leaves its place readable.
      const anchor = phone.crop && (await locate([].concat(targets)[0]).elementHandle());
      const place = () => anchor.evaluate((el) => [el.getBoundingClientRect().x, el.getBoundingClientRect().y]);
      const mark = phone.crop && (await place());
      const file = still(name).replace(/\.png$/, ".phone.png");
      const size = page.viewportSize();
      let tables = [];
      // The desktop still is saved, so a phone still that fails only warns; the page goes back as it was either way.
      try {
        if (!phone.crop) {
          await page.setViewportSize({ width: phone.width ?? PHONE_WIDTH, height: phone.height ?? PHONE_HEIGHT });
          // ERPNext lays the form out again on resize, and a grid redraws its rows a moment later.
          await sleep(900);
        }
        // A toast, and the bottom bar of the phone layout, would sit over the still.
        const css = [".es-toast-container, #alert-container, .desk-mobile-nav { display: none !important }", PHONE_HEAD, phone.css ?? ""].join("\n");
        await page.addStyleTag({ content: css }).then((h) => h.evaluate((el) => (el.id = "docs-phone-css")));
        // The desk gives a report table on a phone the screen's height, which on a page this tall leaves the totals far below,
        // so each table ends at its last row for the still. A table drawn shorter than its rows would draw none.
        tables = await page.evaluate(() =>
          [...document.querySelectorAll(".dt-scrollable")].map((el) => {
            const was = el.style.getPropertyValue("height");
            const rows = [...el.querySelectorAll(".dt-row")].map((r) => r.getBoundingClientRect().bottom);
            if (rows.length) el.style.setProperty("height", `${Math.ceil(Math.max(...rows) - el.getBoundingClientRect().top) + 1}px`, "important");
            return was;
          }),
        );
        await phone.before?.();
        // A phone's tab bar scrolls sideways: it shows the active tab, and a tab the edge would cut is left out.
        await page.evaluate(() => {
          for (const bar of document.querySelectorAll(".form-tabs-list .form-tabs")) {
            bar.querySelector(".nav-link.active")?.closest(".nav-item")?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
            const { left, right } = bar.getBoundingClientRect();
            for (const tab of bar.querySelectorAll(".nav-item")) {
              const r = tab.getBoundingClientRect();
              if (!r.width || (r.left >= left - 1 && r.right <= right + 1)) continue;
              // Its own visibility goes back after the still, so a tab a story hid stays hidden.
              tab.dataset.docsCut = tab.style.visibility;
              tab.style.visibility = "hidden";
            }
          }
        });
        const cut = await frame(file, [].concat(phone.targets ?? targets), {
          pad: phone.pad ?? pad,
          ring: "ring" in phone ? phone.ring : ring,
          top: phone.top ?? top,
          width: phone.width ?? PHONE_WIDTH,
          edge: page.viewportSize().width,
          whole: !phone.crop,
        });
        if (phone.crop) {
          // A mark that left the page leaves no place, and the still stays: the docs then treat it as a mobile view.
          const moved = await place().catch(() => null);
          if (!moved) {
            console.warn(`no place for the phone crop of ${name}: its first target left the page. Add its line to phone-crops.json by hand.`);
            return;
          }
          const atX = mark[0] - full.x - (moved[0] - cut.x);
          const atY = mark[1] - full.y - (moved[1] - cut.y);
          // Only the part inside the full still, so the docs never scroll the viewer past its edge.
          const [x, y] = [Math.max(0, atX), Math.max(0, atY)];
          crops[path.basename(file).replace(/\.png$/, ".webp")] = {
            x: Math.round(x * DPR),
            y: Math.round(y * DPR),
            w: Math.round((Math.min(atX + cut.width, full.width) - x) * DPR),
            h: Math.round((Math.min(atY + cut.height, full.height) - y) * DPR),
            badge: badgeCorner(cut),
          };
        }
      } catch (e) {
        fs.rmSync(file, { force: true });
        fs.rmSync(file.replace(/\.phone\.png$/, ".dark.phone.png"), { force: true });
        console.warn(`no phone still for ${name}: ${e.message.split("\n")[0]}. Give the shot a phone option, or phone: false.`);
      } finally {
        await phone.after?.();
        await page.evaluate((tables) => {
          document.getElementById("docs-phone-css")?.remove();
          document.querySelectorAll("[data-docs-cut]").forEach((tab) => {
            tab.style.visibility = tab.dataset.docsCut;
            delete tab.dataset.docsCut;
          });
          document.getElementById("docs-ring")?.remove();
          document.querySelectorAll(".dt-scrollable").forEach((el, i) => el.style.setProperty("height", tables[i] ?? ""));
        }, tables);
        if (!phone.crop) {
          await page.setViewportSize(size);
          await sleep(900);
        }
      }
    },
  };
  return d;
}
