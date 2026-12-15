// Records a scripted walkthrough as 2x frames plus a timeline; render.py adds camera, cursor and captions.
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

const { chromium } = await import(process.env.PLAYWRIGHT_CORE || 'playwright-core');

const BASE = process.env.BASE_URL || 'http://localhost:8001';
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), 'out');
const VIEWPORT = { width: 1280, height: 720 };
const DPR = 2;
// Every still has this width, so all render at the same scale in the docs column; a form fits in it.
const STILL_WIDTH = 960;
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function record(name, url, story) {
  const dir = path.join(OUT, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.join(dir, 'frames'), { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: DPR });
  await context.addCookies([{ name: 'sid', value: process.env.SID, domain: 'localhost', path: '/' }]);
  // Collapsed desk sidebar: more room for the form, less to read.
  await context.addInitScript(() => localStorage.setItem('desk-sidebar-collapsed', '1'));
  // Scrollbars are noise on video.
  await context.addInitScript(() => addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style');
    s.textContent = '::-webkit-scrollbar{display:none} *{scrollbar-width:none} input,textarea{caret-color:#111}';
    document.head.append(s);
  }));
  const page = await context.newPage();
  await page.goto(BASE + url);

  const frames = [], events = [];
  const now = () => performance.now() / 1000;
  // Screencast frames come at 1x, so poll 2x screenshots instead (~20 fps; render.py fills to 30).
  const cdp = await context.newCDPSession(page);
  // One capture at a time: overlapping captureScreenshot calls with different clips return tiled garbage.
  let queue = Promise.resolve();
  const capture = params => (queue = queue.then(() => cdp.send('Page.captureScreenshot', params)));
  const clip = { x: 0, y: 0, ...VIEWPORT, scale: DPR };
  let capturing = true;
  const loop = (async () => {
    while (capturing) {
      const t = now();
      const { data } = await capture({ format: 'jpeg', quality: 90, optimizeForSpeed: true, clip });
      const f = `${String(frames.length).padStart(5, '0')}.jpg`;
      fs.writeFileSync(path.join(dir, 'frames', f), Buffer.from(data, 'base64'));
      frames.push({ t: (t + now()) / 2, f });
    }
  })();

  const d = director(page, events, now, capture);
  await d.ready();
  await sleep(300);
  const start = now();
  await story(d);
  capturing = false;
  await loop;
  fs.writeFileSync(path.join(dir, 'timeline.json'), JSON.stringify({ viewport: VIEWPORT, dpr: DPR, start, end: now(), frames, events }));
  await browser.close();
  console.log(`${name}: ${frames.length} frames, ${(now() - start).toFixed(1)}s`);
}

function director(page, events, now, capture) {
  let mouse = { x: VIEWPORT.width * 0.62, y: VIEWPORT.height * 0.55 };
  const log = e => events.push({ t: now(), ...e });
  const box = async target => {
    const b = await (typeof target === 'string' ? page.locator(target).first() : target).boundingBox();
    return [b.x, b.y, b.width, b.height];
  };
  const field = name => page.locator(`.frappe-control[data-fieldname="${name}"]`).first();

  const d = {
    page, field,
    wait: ms => sleep(ms),
    ready: () => page.waitForLoadState('networkidle').then(() => sleep(1500)),
    caption: text => log({ kind: 'caption', text }),
    end: () => log({ kind: 'end' }),
    // Zoom so the target fills the frame, capped so text stays crisp from 2x frames.
    zoom: async (target, max = 1.8) => log({ kind: 'zoom', rect: await box(target), max }),
    zoomOut: () => log({ kind: 'zoom', rect: null }),
    async move(target, ms) {
      const [x, y, w, h] = await box(target);
      const to = { x: x + Math.min(w / 2, 60), y: y + h / 2 };
      const dist = Math.hypot(to.x - mouse.x, to.y - mouse.y);
      ms ??= Math.min(900, 350 + dist * 0.8);
      const from = { ...mouse }, t0 = performance.now();
      for (let p = 0; p < 1;) {
        p = Math.min(1, (performance.now() - t0) / ms);
        mouse = { x: from.x + (to.x - from.x) * ease(p), y: from.y + (to.y - from.y) * ease(p) };
        await page.mouse.move(mouse.x, mouse.y);
        log({ kind: 'cursor', ...mouse });
        await sleep(12);
      }
    },
    async click(target) {
      await d.move(target);
      await sleep(120);
      log({ kind: 'click', ...mouse });
      await page.mouse.click(mouse.x, mouse.y);
      await sleep(250);
    },
    type: async (text, delay = 70) => { await page.keyboard.type(text, { delay }); await sleep(500); },
    async pick(text) {
      const option = page.locator('ul[role=listbox]:visible [role=option]', { hasText: text }).first();
      await option.waitFor();
      await d.click(option);
      await sleep(900);
    },
    // Smooth-scroll the desk's scroll container so the target sits `top` px below the viewport top.
    async scrollTo(target, top = 110, ms = 800) {
      const el = await (typeof target === 'string' ? page.locator(target).first() : target).elementHandle();
      await page.evaluate(([el, top, ms]) => new Promise(done => {
        const sc = document.querySelector('.main-section') || document.scrollingElement;
        const from = sc.scrollTop, to = from + el.getBoundingClientRect().top - top, t0 = performance.now();
        const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
        const step = () => {
          const p = Math.min(1, (performance.now() - t0) / ms);
          sc.scrollTop = from + (to - from) * ease(p);
          p < 1 ? requestAnimationFrame(step) : done();
        };
        step();
      }), [el, top, ms]);
      await sleep(200);
    },
    // 2x still, STILL_WIDTH wide and centred on the targets, with an optional green ring on the part the text names.
    async shot(file, targets, { pad = 20, ring } = {}) {
      const boxes = await Promise.all([].concat(targets).map(box));
      const left = Math.min(...boxes.map(b => b[0])), right = Math.max(...boxes.map(b => b[0] + b[2]));
      if (right - left > STILL_WIDTH) throw new Error(`${file}: targets are ${Math.round(right - left)}px wide; a still is ${STILL_WIDTH}px`);
      const x0 = Math.min(Math.max(0, (left + right - STILL_WIDTH) / 2), VIEWPORT.width - STILL_WIDTH), x1 = x0 + STILL_WIDTH;
      const y0 = Math.max(0, Math.min(...boxes.map(b => b[1])) - pad);
      const y1 = Math.min(VIEWPORT.height, Math.max(...boxes.map(b => b[1] + b[3])) + pad);
      await page.evaluate(() => document.activeElement?.blur());
      if (ring) await page.evaluate(([x, y, w, h]) => {
        const r = Object.assign(document.createElement('div'), { id: 'docs-ring' });
        Object.assign(r.style, { position: 'fixed', left: `${x - 6}px`, top: `${y - 6}px`, width: `${w + 12}px`, height: `${h + 12}px`,
          border: '3px solid #18794e', borderRadius: '10px', boxShadow: '0 0 0 6px rgba(24,121,78,.15)', zIndex: 9999, pointerEvents: 'none' });
        document.body.append(r);
      }, await box(ring));
      const clip = { x: x0, y: y0, width: x1 - x0, height: y1 - y0, scale: DPR };
      const { data } = await capture({ format: 'png', clip });
      fs.writeFileSync(path.join(OUT, file), Buffer.from(data, 'base64'));
      await page.evaluate(() => document.getElementById('docs-ring')?.remove());
    },
  };
  return d;
}
