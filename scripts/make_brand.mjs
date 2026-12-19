// yarn brand: writes the favicon, app icon and social cards into pages/public/ and website/public/, and a share card for each website page into website/public/cards/.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import matter from 'gray-matter'
import { chromium } from 'playwright-core'
import core from 'playwright-core/lib/coreBundle'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = ['pages/public', 'website/public'].map((dir) => path.join(ROOT, dir))
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8')
const font = (name) => pathToFileURL(path.join(ROOT, 'shared/fonts', name)).href

if (!fs.existsSync(core.registry.registry.findExecutable('chromium-headless-shell').executablePath())) {
  throw new Error('Chromium missing: run npx playwright-core install chromium')
}

const GLYPH = read('shared/brand/stamp.svg').match(/ d="([^"]+)"/)[1]
const TILE = read('shared/brand/tile.svg')
const stamp = (fill) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="5.5 4.5 17 16"><path d="${GLYPH}" fill="${fill}"/></svg>\n`

const SOCIAL = {
  'pages/public': 'India Compliance documentation',
  'website/public': 'Your GST, from invoice to return, inside ERPNext.',
}

const card = (headline, address = headline.startsWith('India') ? 'docs.indiacompliance.app' : 'indiacompliance.app') => `<!doctype html>
<html><head><meta charset="utf-8"><style>
  @font-face { font-family: Inter; font-weight: 100 900; src: url('${font('inter-latin.woff2')}') format('woff2'); }
  @font-face { font-family: Manrope; font-weight: 200 800; src: url('${font('manrope-latin.woff2')}') format('woff2'); }
  html, body { margin: 0; }
  body { box-sizing: border-box; position: relative; display: flex; flex-direction: column; justify-content: space-between;
    width: 1200px; height: 630px; padding: 84px; background: #fcfcfb; color: #1a1a19; font-family: Inter, sans-serif; }
  .lock { display: flex; align-items: center; gap: 16px; font: 700 34px Manrope, sans-serif; letter-spacing: -0.01em; }
  .lock svg { height: 38px; display: block; }
  h1 { margin: 0; max-width: 760px; font: 700 76px/1.08 Manrope, sans-serif; letter-spacing: -0.02em; }
  small { font-size: 26px; color: #6e6e66; }
  .tile { position: absolute; right: 84px; bottom: 84px; width: 216px; height: 216px; }
</style></head><body>
  <span class="lock">${stamp('#1a1a19').replace('<svg ', '<svg fill="#1a1a19" ')}India Compliance</span>
  <h1>${headline}</h1>
  <small>${address}</small>
  <img class="tile" src="data:image/svg+xml;base64,${Buffer.from(TILE).toString('base64')}">
</body></html>`

const PAGE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'brand-')), 'page.html')
const browser = await chromium.launch()
const shoot = async (html, size, transparent = false) => {
  const page = await browser.newPage({ viewport: { width: size.width, height: size.height } })
  // A page set from a string cannot load the font files, so it goes through a file.
  fs.writeFileSync(PAGE, html)
  await page.goto(pathToFileURL(PAGE).href)
  await page.evaluate(() => document.fonts.ready)
  const png = await page.screenshot({ type: 'png', omitBackground: transparent })
  await page.close()
  return png
}

// The app icon is square and filled, because iOS rounds its corners itself.
const tilePage = (px, fill = '') => `<body style="margin:0;background:${fill || 'transparent'}"><img src="data:image/svg+xml;base64,${Buffer.from(TILE).toString('base64')}" width="${px}" height="${px}" style="display:block"></body>`

// An ICO is an ICONDIR, one ICONDIRENTRY per image, then the images; PNG data is allowed inside.
const ico = (images) => {
  const head = Buffer.alloc(6 + 16 * images.length)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(images.length, 4)
  let offset = head.length
  images.forEach(({ size, png }, i) => {
    const at = 6 + 16 * i
    head.writeUInt8(size, at)
    head.writeUInt8(size, at + 1)
    head.writeUInt16LE(1, at + 4)
    head.writeUInt16LE(32, at + 6)
    head.writeUInt32LE(png.length, at + 8)
    head.writeUInt32LE(offset, at + 12)
    offset += png.length
  })
  return Buffer.concat([head, ...images.map((i) => i.png)])
}

const icons = []
for (const size of [16, 32, 48]) icons.push({ size, png: await shoot(tilePage(size), { width: size, height: size }, true) })
const apple = await shoot(tilePage(180, '#0f6b5c'), { width: 180, height: 180 })

for (const dir of OUT) {
  const rel = path.relative(ROOT, dir)
  fs.writeFileSync(path.join(dir, 'favicon.svg'), TILE)
  fs.writeFileSync(path.join(dir, 'favicon.ico'), ico(icons))
  fs.writeFileSync(path.join(dir, 'apple-touch-icon.png'), apple)
  fs.writeFileSync(path.join(dir, 'social.png'), await shoot(card(SOCIAL[rel]), { width: 1200, height: 630 }))
}

// A website page's card shows its title, or its cardTitle when the title is too long for the card, over its address.
const CARDS = path.join(ROOT, 'website/public/cards')
fs.mkdirSync(CARDS, { recursive: true })
const pages = fs.globSync('website/**/*.md', { cwd: ROOT }).filter((file) => !/(^|\/)\.|^website\/(404|README)\.md$/.test(file))
for (const file of pages.sort()) {
  const { data } = matter(read(file))
  const route = file.replace(/^website\//, '').replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
  const slug = route.replace(/\/$/, '').replaceAll('/', '-') || 'home'
  fs.writeFileSync(path.join(CARDS, `${slug}.png`), await shoot(card(html(data.cardTitle ?? data.title), `indiacompliance.app/${route}`), { width: 1200, height: 630 }))
  console.log(`website/public/cards/${slug}.png`)
}
await browser.close()

function html(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
}
