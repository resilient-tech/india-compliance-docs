// yarn capture <section/name> [--framed] [--publish] [--stills] [--dark] | yarn capture:setup [world] [--bench P] [--site S] [-- bench new-site args]
// yarn capture:mp4 [--force]
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import core from "playwright-core/lib/coreBundle";
import { record } from "./lib/director.mjs";
import { webpTools } from "./lib/webp.mjs";
import { rewriteReferences } from "../scripts/to_webp.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const LOCAL = path.join(ROOT, "local.json");
const OUT = path.join(ROOT, "out");
const PAGES = path.join(ROOT, "..", "pages");
const DOCS = path.join(PAGES, "docs");
// A story under stories/blog/ is for a blog post, whose pictures sit in pages/blog/assets/.
const assetsOf = (section) => (section === "blog" ? "blog/assets" : `docs/${section}/assets`);
const CROPS = path.join(ROOT, "..", "pages", ".vitepress", "phone-crops.json");

const stop = (msg) => {
  throw Object.assign(new Error(msg), { plain: true });
};
const exists = (p) => fs.existsSync(p);
const siteOf = (local, world) => local.sites?.[world] ?? `docs-${world}.localhost`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// bench runs from sites/, so PYTHONPATH must be absolute.
function bench(local, site, method, kwargs) {
  const r = spawnSync(
    "bench",
    ["--site", site, "execute", `__import__('seed').${method}`, "--kwargs", JSON.stringify(kwargs)],
    {
      cwd: local.bench,
      env: { ...process.env, PYTHONPATH: path.join(ROOT, "site") },
      stdio: ["ignore", "pipe", "inherit"],
      encoding: "utf8",
    },
  );
  if (r.status !== 0) stop(`${r.stdout}\nbench execute seed.${method} failed on ${site}`);
  return r.stdout.trim().split("\n").pop();
}

const seed = (local, site, world, scenario) =>
  JSON.parse(bench(local, site, "start", scenario ? { world, scenario } : { world }));

async function setup(args) {
  let world, benchPath, site;
  const extra = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--bench") benchPath = args[++i];
    else if (a === "--site") site = args[++i];
    else if (a === "--") continue;
    // Yarn 1 drops the "--" separator, so any unknown flag starts the new-site args.
    else if (a.startsWith("-") || extra.length || world) extra.push(a);
    else world = a;
  }
  world ??= "aarav";
  if (!exists(path.join(ROOT, "site", "worlds", `${world}.py`))) stop(`no world capture/site/worlds/${world}.py`);

  const local = exists(LOCAL) ? JSON.parse(fs.readFileSync(LOCAL, "utf8")) : {};
  if (!benchPath && !local.bench) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    benchPath = await rl.question("Bench folder (holds apps/ and sites/): ");
    rl.close();
  }
  local.bench = path.resolve(benchPath || local.bench);
  local.port ??= 8001;
  local.sites ??= {};
  if (site) local.sites[world] = site;
  site = siteOf(local, world);
  fs.writeFileSync(LOCAL, JSON.stringify(local, null, 2) + "\n");
  console.log(`wrote ${path.relative(process.cwd(), LOCAL)}`);

  if (!exists(path.join(local.bench, "sites", site))) {
    const r = spawnSync(
      "bench",
      ["new-site", site, "--install-app", "erpnext", "--install-app", "india_compliance", ...extra],
      { cwd: local.bench, stdio: "inherit" },
    );
    if (r.status !== 0) stop(`bench new-site ${site} failed`);
  }
  bench(local, site, "finish", { sid: seed(local, site, world).sid });
  console.log(`${site} is ready for world ${world}`);
}

function preflight(local) {
  const { registry } = core.registry;
  for (const name of ["chromium-headless-shell", "ffmpeg"]) {
    if (!exists(registry.findExecutable(name).executablePath())) {
      stop(`${name} missing: run npx playwright-core install chromium`);
    }
  }
  const python = path.join(local.bench, "env", "bin", "python");
  if (spawnSync(python, ["-c", "import PIL"]).status !== 0) {
    stop(`Pillow missing: run ${python} -m pip install Pillow`);
  }
  const font =
    process.env.CAPTION_FONT || path.join(os.homedir(), "Library/Fonts/Inter_600SemiBold.ttf");
  if (!exists(font)) stop(`caption font ${font} missing: install Inter or set CAPTION_FONT to Inter SemiBold .ttf`);
  const webp = webpTools();
  if (webp) stop(webp);
  return { python, font, ffmpeg: registry.findExecutable("ffmpeg").executablePath() };
}

// Playwright's ffmpeg encodes only VP8, so the MP4 needs a full ffmpeg: "ffmpeg" in local.json, or the one on PATH.
function h264Ffmpeg(local) {
  return [local.ffmpeg, "ffmpeg"].find((ffmpeg) => {
    const r = ffmpeg && spawnSync(ffmpeg, ["-hide_banner", "-encoders"], { encoding: "utf8" });
    return r?.status === 0 && r.stdout.includes("libx264");
  });
}

const noMp4 = 'no ffmpeg with libx264: install ffmpeg or set "ffmpeg" in capture/local.json';

// The MP4 is for phones that cannot play WebM: H.264 at 720p fills a phone screen, and its index comes first so it starts at once.
// It is written under another name first, so a failed run leaves no half MP4 for capture:mp4 to skip and phones to get.
function toMp4(ffmpeg, webm) {
  const mp4 = webm.replace(/\.webm$/, ".mp4");
  const part = `${mp4}.part`;
  const r = spawnSync(
    ffmpeg,
    ["-y", "-loglevel", "error", "-i", webm, "-vf", "scale=-2:720", "-c:v", "libx264", "-preset", "slow", "-crf", "23",
     "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", "-f", "mp4", part],
    { stdio: "inherit" },
  );
  if (r.status !== 0) {
    fs.rmSync(part, { force: true });
    stop(`ffmpeg could not write ${mp4}`);
  }
  fs.renameSync(part, mp4);
  console.log(path.relative(process.cwd(), mp4), `${(fs.statSync(mp4).size / 1e6).toFixed(2)} MB`);
}

// Writes the MP4 of every published clip that has none, or of every clip with --force.
async function mp4All(args) {
  const local = exists(LOCAL) ? JSON.parse(fs.readFileSync(LOCAL, "utf8")) : {};
  const ffmpeg = h264Ffmpeg(local) ?? stop(noMp4);
  const clips = fs
    .readdirSync(DOCS, { recursive: true })
    .filter((f) => f.endsWith(".webm") && (args.includes("--force") || !exists(path.join(DOCS, f.replace(/\.webm$/, ".mp4")))));
  for (const clip of clips) toMp4(ffmpeg, path.join(DOCS, clip));
  console.log(`${clips.length} MP4 written`);
}

// A phone still cut from the full one gets its place in phone-crops.json, so a tap in the docs opens the full still there.
// A phone still of the page drawn narrow loses any place an earlier crop of that name left.
function publishCrops(section, files, cuts) {
  const crops = JSON.parse(fs.readFileSync(CROPS, "utf8"));
  // A dark phone crop has the place of its light one.
  for (const f of files.filter((f) => f.endsWith(".phone.webp") && !f.endsWith(".dark.phone.webp"))) {
    const still = `${assetsOf(section)}/${f.replace(/\.phone\.webp$/, ".webp")}`;
    // The line of the still's PNG, from before it was a WebP.
    delete crops[still.replace(/\.webp$/, ".png")];
    if (cuts[f]) crops[still] = cuts[f];
    else delete crops[still];
  }
  const line = (k) => `  ${JSON.stringify(k)}: { ${Object.entries(crops[k]).map(([f, v]) => `${JSON.stringify(f)}: ${JSON.stringify(v)}`).join(", ")} }`;
  fs.writeFileSync(CROPS, `{\n${Object.keys(crops).sort().map(line).join(",\n")}\n}\n`);
}

async function capture(args) {
  const story = args.find((a) => !a.startsWith("--"));
  if (!story) stop("usage: yarn capture <section/name> [--framed] [--publish] [--stills] [--dark]");
  const file = path.join(ROOT, "stories", `${story}.mjs`);
  if (!exists(file)) stop(`no story capture/stories/${story}.mjs`);
  const { default: s } = await import(pathToFileURL(file));

  if (!exists(LOCAL)) stop(`no capture/local.json: run yarn capture:setup ${s.world}`);
  const local = JSON.parse(fs.readFileSync(LOCAL, "utf8"));
  const site = siteOf(local, s.world);
  if (!exists(path.join(local.bench, "sites", site))) stop(`no site ${site}: run yarn capture:setup ${s.world}`);
  const { python, font, ffmpeg } = preflight(local);
  const h264 = h264Ffmpeg(local);
  if (!h264) console.warn(`${noMp4}; this video gets no MP4 until you run yarn capture:mp4`);

  const base = `http://localhost:${local.port}`;
  const answers = () => fetch(`${base}/api/method/ping`).then((r) => r.ok, () => false);
  let server, sid;
  const cleanup = () => {
    if (sid) bench(local, site, "finish", { sid });
    sid = null;
    // bench serve runs frappe in a child process, so stop the whole group.
    if (server?.exitCode === null) process.kill(-server.pid);
    server = null;
  };
  process.once("SIGINT", () => {
    cleanup();
    process.exit(130);
  });
  try {
    if (!(await fetch(base).then(() => true, () => false))) {
      fs.mkdirSync(OUT, { recursive: true });
      const log = fs.openSync(path.join(OUT, "serve.log"), "w");
      server = spawn("bench", ["--site", site, "serve", "--port", String(local.port)], {
        cwd: local.bench,
        detached: true,
        stdio: ["ignore", log, log],
      });
      for (let i = 0; !(await answers()); i++) {
        if (server.exitCode !== null || i > 120) stop(`bench serve did not start: see capture/out/serve.log`);
        await sleep(500);
      }
    }

    const { sid: minted, data } = seed(local, site, s.world, s.prepare);
    sid = minted;
    const user = await fetch(`${base}/api/method/frappe.auth.get_logged_user`, {
      headers: { cookie: `sid=${sid}` },
    }).then((r) => (r.ok ? r.json() : {}), () => ({}));
    if (user.message !== "Administrator") stop(`port ${local.port} is serving another site`);

    const name = path.basename(story);
    const section = path.dirname(story);
    const dir = path.join(OUT, section, name);
    const assets = path.join(PAGES, assetsOf(section));
    // Once a story's stills have dark copies in the docs, every run takes them, so a new light still never sits beside an old dark one.
    const dark =
      args.includes("--dark") ||
      (exists(assets) && fs.readdirSync(assets).some((f) => f.startsWith(`${name}_`) && /\.dark\.(webp|png)$/.test(f)));
    await record({ base, sid, dir, name, story: s, data, dark });

    // --stills renders no video, so --publish leaves the published video as it is.
    const renders = args.includes("--stills") ? [] : args.includes("--framed") ? [[], ["--framed"]] : [[]];
    for (const extra of renders) {
      const r = spawnSync(python, [path.join(ROOT, "lib", "render.py"), dir, ...extra], {
        env: { ...process.env, FFMPEG: ffmpeg, CAPTION_FONT: font },
        stdio: "inherit",
      });
      if (r.status !== 0) stop("render.py failed");
    }
    // An MP4 from an earlier run would show phones the old video.
    if (renders.length) {
      fs.rmSync(path.join(dir, `${name}.mp4`), { force: true });
      if (h264 && exists(path.join(dir, `${name}.webm`))) toMp4(h264, path.join(dir, `${name}.webm`));
    }

    if (args.includes("--publish")) {
      fs.mkdirSync(assets, { recursive: true });
      const files = fs
        .readdirSync(dir)
        .filter((f) => [`${name}.webm`, `${name}.mp4`].includes(f) || (f.startsWith(`${name}_`) && f.endsWith(".webp")));
      for (const f of files) {
        fs.copyFileSync(path.join(dir, f), path.join(assets, f));
        // A PNG of the same still, from before stills were WebP, would sit beside it; the pages then name the WebP.
        if (f.endsWith(".webp")) fs.rmSync(path.join(assets, f.replace(/\.webp$/, ".png")), { force: true });
        console.log(`published ${path.relative(process.cwd(), path.join(assets, f))}`);
      }
      for (const page of rewriteReferences()) console.log(`updated pages/${page}`);
      if (renders.length && !files.includes(`${name}.mp4`)) fs.rmSync(path.join(assets, `${name}.mp4`), { force: true });
      publishCrops(section, files, JSON.parse(fs.readFileSync(path.join(dir, "crops.json"), "utf8")));
    }
  } finally {
    cleanup();
  }
}

const [cmd, ...rest] = process.argv.slice(2);
(cmd === "setup" ? setup(rest) : cmd === "mp4" ? mp4All(rest) : capture([cmd, ...rest].filter(Boolean))).catch((e) => {
  console.error(e.plain ? e.message : e);
  process.exitCode = 1;
});
