// Records a scripted walkthrough as 2x frames plus a timeline; render.py adds camera, cursor and captions.
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { chromium } from "playwright-core";

const VIEWPORT = { width: 1280, height: 720 };
const DPR = 2;
// Every still has this width, so all render at the same scale in the docs column; a form fits in it.
const STILL_WIDTH = 960;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function record({ base, sid, dir, name, story, data }) {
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
    const capture = (params) =>
      (queue = queue.then(() => cdp.send("Page.captureScreenshot", params)));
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
    const d = director(page, events, now, capture, still);
    await d.ready();
    await sleep(300);
    const start = now();
    try {
      await story.run(d, data);
    } finally {
      capturing = false;
      await loop;
    }
    fs.writeFileSync(
      path.join(dir, "timeline.json"),
      JSON.stringify({ viewport: VIEWPORT, dpr: DPR, start, end: now(), frames, events }),
    );
    console.log(`${name}: ${frames.length} frames, ${(now() - start).toFixed(1)}s`);
  } finally {
    await browser.close();
  }
}

function director(page, events, now, capture, still) {
  let mouse = { x: VIEWPORT.width * 0.62, y: VIEWPORT.height * 0.55 };
  let zoomed = false;
  const log = (e) => events.push({ t: now(), ...e });
  const locate = (target) =>
    typeof target === "string" ? page.locator(target).first() : target;
  const box = async (target) => {
    const b = await locate(target).boundingBox();
    return [b.x, b.y, b.width, b.height];
  };
  const field = (name) =>
    page.locator(`.frappe-control[data-fieldname="${name}"]`).first();

  const d = {
    page,
    field,
    cell: (table, row, fieldname) =>
      field(table)
        .locator(`.grid-row[data-idx="${row}"] [data-fieldname="${fieldname}"]`)
        .first(),
    wait: (ms) => sleep(ms),
    ready: () => page.waitForLoadState("networkidle").then(() => sleep(1500)),
    caption: (text) => log({ kind: "caption", text }),
    end: () => log({ kind: "end" }),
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
    async shot(name, targets, { pad = 20, ring, top = 150 } = {}) {
      targets = [].concat(targets);
      await d.scrollTo(targets[0], top, 1);
      const boxes = await Promise.all(targets.map(box));
      const left = Math.min(...boxes.map((b) => b[0]));
      const right = Math.max(...boxes.map((b) => b[0] + b[2]));
      if (right - left > STILL_WIDTH) {
        throw new Error(
          `${name}: targets are ${Math.round(right - left)}px wide; a still is ${STILL_WIDTH}px. ` +
            `Left and right edges: ${JSON.stringify(boxes.map((b) => [Math.round(b[0]), Math.round(b[0] + b[2])]))}`,
        );
      }
      const x0 = Math.min(
        Math.max(0, (left + right - STILL_WIDTH) / 2),
        VIEWPORT.width - STILL_WIDTH,
      );
      const y0 = Math.max(0, Math.min(...boxes.map((b) => b[1])) - pad);
      // A story can make the page taller for a still of a long form.
      const y1 = Math.min(
        page.viewportSize().height,
        Math.max(...boxes.map((b) => b[1] + b[3])) + pad,
      );
      await page.evaluate(() => document.activeElement?.blur());
      if (ring) {
        const rings = await Promise.all([].concat(ring).map(box));
        const [rx, ry] = [Math.min(...rings.map((b) => b[0])), Math.min(...rings.map((b) => b[1]))];
        const rw = Math.max(...rings.map((b) => b[0] + b[2])) - rx;
        const rh = Math.max(...rings.map((b) => b[1] + b[3])) - ry;
        await page.evaluate(
          ([x, y, w, h]) => {
            const r = Object.assign(document.createElement("div"), { id: "docs-ring" });
            Object.assign(r.style, {
              position: "fixed",
              left: `${x - 9}px`,
              top: `${y - 9}px`,
              width: `${w + 18}px`,
              height: `${h + 18}px`,
              border: "3px solid #18794e",
              borderRadius: "12px",
              zIndex: 9999,
              pointerEvents: "none",
            });
            document.body.append(r);
          },
          [rx, ry, rw, rh],
        );
      }
      const { data } = await capture({
        format: "png",
        clip: { x: x0, y: y0, width: STILL_WIDTH, height: y1 - y0, scale: DPR },
        // Paint below the first 720 px when a story made the page taller.
        captureBeyondViewport: true,
      });
      fs.writeFileSync(still(name), Buffer.from(data, "base64"));
      await page.evaluate(() => document.getElementById("docs-ring")?.remove());
    },
  };
  return d;
}
