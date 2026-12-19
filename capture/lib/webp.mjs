// Turns a PNG still into a lossless WebP with the same pixels, about a third of the size, then deletes the PNG.
import { execFile, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import { promisify } from "node:util";
import zlib from "node:zlib";

const run = promisify(execFile);

// cwebp and dwebp come with libwebp: brew install webp, or apt install webp.
export function webpTools() {
  for (const tool of ["cwebp", "dwebp"]) {
    if (spawnSync(tool, ["-version"]).status !== 0) return `${tool} missing: run brew install webp (or apt install webp)`;
  }
}

// -z 9 is the smallest lossless setting. -exact keeps the colour under clear pixels, and the colour profile stays,
// so a still drawn on a Display P3 screen looks the same. Other metadata, such as EXIF, goes.
export async function toWebp(png) {
  const webp = png.replace(/\.png$/i, ".webp");
  const part = `${webp}.part`;
  try {
    await run("cwebp", ["-quiet", "-z", "9", "-exact", "-metadata", "icc", png, "-o", part]);
    const { stdout } = await run("dwebp", ["-quiet", "-pam", part, "-o", "-"], { encoding: "buffer", maxBuffer: 1 << 30 });
    const before = pngPixels(fs.readFileSync(png));
    const after = pamPixels(stdout);
    if (before.width !== after.width || before.height !== after.height || !before.rgba.equals(after.rgba)) {
      throw new Error(`${webp}: pixels differ from the PNG`);
    }
    if (!sameProfile(before.icc, webpProfile(fs.readFileSync(part)))) throw new Error(`${webp}: colour profile lost`);
    fs.renameSync(part, webp);
  } finally {
    fs.rmSync(part, { force: true });
  }
  const sizes = { png, webp, before: fs.statSync(png).size, after: fs.statSync(webp).size };
  fs.rmSync(png);
  return sizes;
}

// Converts the PNGs a few at a time; one that fails stays a PNG and is reported.
export async function toWebpAll(pngs, jobs = os.availableParallelism?.() ?? os.cpus().length) {
  const done = [];
  const failed = [];
  const queue = [...pngs];
  const worker = async () => {
    for (let png; (png = queue.shift()); ) {
      await toWebp(png).then((r) => done.push(r), (e) => failed.push(`${png}: ${e.message.split("\n")[0]}`));
    }
  };
  await Promise.all(Array.from({ length: Math.min(jobs, pngs.length) }, worker));
  return { done, failed };
}

const sameProfile = (a, b) => (!a && !b) || (a && b && a.equals(b));

// The ICC profile of a WebP, from its ICCP chunk; null when it has none.
function webpProfile(webp) {
  for (let at = 12; at + 8 <= webp.length; at += 8 + webp.readUInt32LE(at + 4) + (webp.readUInt32LE(at + 4) & 1)) {
    if (webp.toString("latin1", at, at + 4) === "ICCP") return webp.subarray(at + 8, at + 8 + webp.readUInt32LE(at + 4));
  }
  return null;
}

// dwebp -pam writes a header of text lines, then RGBA.
function pamPixels(pam) {
  const end = pam.indexOf("ENDHDR\n") + 7;
  const header = Object.fromEntries(pam.toString("latin1", 0, end).split("\n").map((line) => line.split(" ")));
  return { width: Number(header.WIDTH), height: Number(header.HEIGHT), rgba: pam.subarray(end) };
}

// The RGBA pixels of an 8-bit, non-interlaced PNG, the kind screenshots are, and its ICC profile.
export function pngPixels(png) {
  let width, height, depth, type, interlace, palette, alpha, icc = null;
  const data = [];
  for (let at = 8; at < png.length; at += 12 + png.readUInt32BE(at)) {
    const body = png.subarray(at + 8, at + 8 + png.readUInt32BE(at));
    const kind = png.toString("latin1", at + 4, at + 8);
    if (kind === "IHDR") [width, height, depth, type, interlace] = [body.readUInt32BE(0), body.readUInt32BE(4), body[8], body[9], body[12]];
    else if (kind === "PLTE") palette = body;
    else if (kind === "tRNS") alpha = body;
    else if (kind === "iCCP") icc = zlib.inflateSync(body.subarray(body.indexOf(0) + 2));
    else if (kind === "IDAT") data.push(body);
  }
  if (depth !== 8 || interlace) throw new Error(`PNG of bit depth ${depth}${interlace ? ", interlaced" : ""}: convert it by hand`);
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type];
  const raw = zlib.inflateSync(Buffer.concat(data));
  const stride = width * channels;
  const rows = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const out = rows.subarray(y * stride, (y + 1) * stride);
    const up = y ? rows.subarray((y - 1) * stride, y * stride) : Buffer.alloc(stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= channels ? out[i - channels] : 0;
      const b = up[i];
      const c = i >= channels ? up[i - channels] : 0;
      const p = a + b - c;
      const [pa, pb, pc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)];
      const paeth = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      out[i] = line[i] + [0, a, b, (a + b) >> 1, paeth][filter];
    }
  }
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0, o = 0; i < rows.length; i += channels, o += 4) {
    if (type === 3) {
      const k = rows[i];
      palette.copy(rgba, o, k * 3, k * 3 + 3);
      rgba[o + 3] = alpha && k < alpha.length ? alpha[k] : 255;
    } else if (channels <= 2) {
      rgba.fill(rows[i], o, o + 3);
      rgba[o + 3] = channels === 2 ? rows[i + 1] : alpha && alpha.readUInt16BE(0) === rows[i] ? 0 : 255;
    } else {
      rows.copy(rgba, o, i, i + 3);
      const opaque = !alpha || alpha.readUInt16BE(0) !== rows[i] || alpha.readUInt16BE(2) !== rows[i + 1] || alpha.readUInt16BE(4) !== rows[i + 2];
      rgba[o + 3] = channels === 4 ? rows[i + 3] : opaque ? 255 : 0;
    }
  }
  return { width, height, rgba, icc };
}
