// yarn capture <section/name> [--framed] [--publish] | yarn capture:setup [world] [--bench P] [--site S] [-- bench new-site args]
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import core from "playwright-core/lib/coreBundle";
import { record } from "./lib/director.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const LOCAL = path.join(ROOT, "local.json");
const OUT = path.join(ROOT, "out");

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
  return { python, font, ffmpeg: registry.findExecutable("ffmpeg").executablePath() };
}

async function capture(args) {
  const story = args.find((a) => !a.startsWith("--"));
  if (!story) stop("usage: yarn capture <section/name> [--framed] [--publish]");
  const file = path.join(ROOT, "stories", `${story}.mjs`);
  if (!exists(file)) stop(`no story capture/stories/${story}.mjs`);
  const { default: s } = await import(pathToFileURL(file));

  if (!exists(LOCAL)) stop(`no capture/local.json: run yarn capture:setup ${s.world}`);
  const local = JSON.parse(fs.readFileSync(LOCAL, "utf8"));
  const site = siteOf(local, s.world);
  if (!exists(path.join(local.bench, "sites", site))) stop(`no site ${site}: run yarn capture:setup ${s.world}`);
  const { python, font, ffmpeg } = preflight(local);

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
    await record({ base, sid, dir, name, story: s, data });

    for (const extra of args.includes("--framed") ? [[], ["--framed"]] : [[]]) {
      const r = spawnSync(python, [path.join(ROOT, "lib", "render.py"), dir, ...extra], {
        env: { ...process.env, FFMPEG: ffmpeg, CAPTION_FONT: font },
        stdio: "inherit",
      });
      if (r.status !== 0) stop("render.py failed");
    }

    if (args.includes("--publish")) {
      const assets = path.join(ROOT, "..", "pages", "docs", section, "assets");
      fs.mkdirSync(assets, { recursive: true });
      const files = fs
        .readdirSync(dir)
        .filter((f) => f === `${name}.webm` || (f.startsWith(`${name}_`) && f.endsWith(".png")));
      for (const f of files) {
        fs.copyFileSync(path.join(dir, f), path.join(assets, f));
        console.log(`published ${path.relative(process.cwd(), path.join(assets, f))}`);
      }
    }
  } finally {
    cleanup();
  }
}

const [cmd, ...rest] = process.argv.slice(2);
(cmd === "setup" ? setup(rest) : capture([cmd, ...rest].filter(Boolean))).catch((e) => {
  console.error(e.plain ? e.message : e);
  process.exitCode = 1;
});
