// node scripts/to_webp.mjs: turns every PNG still in an assets/ folder under pages/ into a lossless WebP with the same pixels,
// deletes the PNG and points every reference at the WebP. Run it again after a branch adds PNGs: it converts just those.
// A PNG outside assets/ stays: pages/public/ holds files other sites fetch by name, such as the blog's share cards.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toWebpAll, webpTools } from "../capture/lib/webp.mjs";

const PAGES = fileURLToPath(new URL("../pages/", import.meta.url));
// Build output and caches hold copies, and public/ is served by name.
const SKIP = new Set([".vitepress/dist", ".vitepress/cache", "public", "node_modules"].map((p) => path.join(PAGES, p)));
const TEXT = /\.(md|vue|ts|mjs|js|json|css|html)$/;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const file = path.join(dir, e.name);
    if (SKIP.has(file)) return [];
    return e.isDirectory() ? walk(file) : [file];
  });
}

export const stillPngs = () => walk(PAGES).filter((f) => /\.png$/i.test(f) && f.split(path.sep).includes("assets"));
// Only a name the reference rewrite can find is converted; a space or bracket would leave the page naming a deleted PNG.
const SAFE_NAME = /^[\w.-]+\.png$/i;

// A reference to a PNG that is gone, with a WebP of the same name in its place, now names the WebP.
// A path resolves from the file it is in, or from pages/, as phone-crops.json keys do.
export function rewriteReferences() {
  const changed = [];
  for (const file of walk(PAGES).filter((f) => TEXT.test(f))) {
    const text = fs.readFileSync(file, "utf8");
    const next = text.replace(/[\w./-]+\.png\b/gi, (ref) => {
      const webp = ref.replace(/\.png$/i, ".webp");
      const moved = [path.dirname(file), PAGES].some((from) => {
        const at = path.resolve(from, ref.replace(/^\//, ""));
        return !fs.existsSync(at) && fs.existsSync(at.replace(/\.png$/i, ".webp"));
      });
      return moved ? webp : ref;
    });
    if (next !== text) {
      fs.writeFileSync(file, next);
      changed.push(path.relative(PAGES, file));
    }
  }
  return changed;
}

async function main() {
  const missing = webpTools();
  if (missing) throw new Error(missing);
  const [pngs, odd] = stillPngs().reduce((sides, f) => (sides[SAFE_NAME.test(path.basename(f)) ? 0 : 1].push(f), sides), [[], []]);
  const { done, failed } = await toWebpAll(pngs);
  failed.push(...odd.map((f) => `${f}: rename it with letters, digits, _, . and - only, then run this again`));
  for (const r of done.sort((a, b) => a.png.localeCompare(b.png))) {
    console.log(`${path.relative(PAGES, r.webp)}  ${kb(r.before)} -> ${kb(r.after)}`);
  }
  const changed = rewriteReferences();
  for (const file of changed) console.log(`updated ${file}`);
  const before = done.reduce((n, r) => n + r.before, 0);
  const after = done.reduce((n, r) => n + r.after, 0);
  console.log(`${done.length} stills: ${mb(before)} -> ${mb(after)}${before ? `, ${Math.round((1 - after / before) * 100)}% smaller` : ""}; ${changed.length} files updated`);
  for (const f of failed) console.error(`kept as PNG, ${f}`);
  if (failed.length) process.exitCode = 1;
}

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const mb = (n) => `${(n / 1e6).toFixed(2)} MB`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
