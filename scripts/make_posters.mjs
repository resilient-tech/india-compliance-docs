// yarn posters: writes <name>.poster.webp beside each pages/docs/**/assets/*.webm that has none or an older one.
// The still is the frame a third into the clip, which blocks.mjs showed through #t= before, at the clip's width.
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import core from 'playwright-core/lib/coreBundle'
import { webmSeconds } from '../pages/.vitepress/blocks.mjs'

const DOCS = fileURLToPath(new URL('../pages/docs/', import.meta.url))

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const file = path.join(dir, e.name)
  return e.isDirectory() ? walk(file) : [file]
})

// The ffmpeg that capture/capture.mjs uses, so the kit and this script need one install.
const ffmpeg = core.registry.registry.findExecutable('ffmpeg').executablePath()
if (!fs.existsSync(ffmpeg)) throw new Error('ffmpeg missing: run npx playwright-core install ffmpeg')
if (spawnSync('cwebp', ['-version']).status !== 0) throw new Error('cwebp missing: run brew install webp (or apt install webp)')

let written = 0
for (const clip of walk(DOCS).filter((f) => f.endsWith('.webm') && f.split(path.sep).includes('assets'))) {
  const poster = clip.replace(/\.webm$/, '.poster.webp')
  if (fs.existsSync(poster) && fs.statSync(poster).mtimeMs > fs.statSync(clip).mtimeMs) continue
  const seconds = webmSeconds(clip)
  // Playwright's ffmpeg writes only PNG, through its image2 muxer, so cwebp makes the WebP from that file.
  const png = path.join(os.tmpdir(), `poster-${process.pid}.png`)
  try {
    execFileSync(ffmpeg, ['-v', 'error', '-y', '-ss', String(seconds ? seconds / 3 : 0), '-i', clip, '-frames:v', '1', '-update', '1', '-f', 'image2', png])
    execFileSync('cwebp', ['-quiet', '-q', '80', '-metadata', 'icc', png, '-o', poster])
  } finally {
    fs.rmSync(png, { force: true })
  }
  console.log(`${path.relative(DOCS, poster)} ${(fs.statSync(poster).size / 1024).toFixed(1)} KB`)
  written++
}
console.log(written ? `${written} posters written` : 'every poster is up to date')
