// node scripts/compare_shots.mjs <baseURL> <headURL> [--pages /,/docs/x,search:/] [--out dir] [--threshold 0.001] [--ignore css,css]
// Screenshots each page of two builds at 375 and 1440 wide, light and dark, and compares them pixel by pixel,
// so a theme refactor can show that nothing changed. `search:<path>` shoots the page with the search dialog open.
// A pair above the threshold, or of a different height, writes <out>/<name>.diff.png and the exit code is 1.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { chromium } from 'playwright-core'
import core from 'playwright-core/lib/coreBundle'
import { loadBlog } from '../pages/.vitepress/blog/data.mjs'

const WIDTHS = [375, 1440]
const THEMES = ['light', 'dark']

if (!fs.existsSync(core.registry.registry.findExecutable('chromium-headless-shell').executablePath())) {
  throw new Error('Chromium missing: run npx playwright-core install chromium')
}

const args = process.argv.slice(2)
const option = (name, fallback) => {
  const at = args.indexOf(`--${name}`)
  if (at === -1) return fallback
  const [value] = args.splice(at, 2).slice(1)
  return value
}
const pagesOption = option('pages')
const out = path.resolve(option('out', path.join(os.tmpdir(), 'compare-shots')))
const threshold = Number(option('threshold', '0.001'))
const ignore = option('ignore', '')
const [baseURL, headURL] = args
if (!baseURL || !headURL) {
  throw new Error('Usage: node scripts/compare_shots.mjs <baseURL> <headURL> [--pages ...] [--out dir] [--threshold n] [--ignore css,...]')
}

const newest = loadBlog({ cards: false }).posts[0].url
const pages = pagesOption ? pagesOption.split(',') : ['/', '/docs/configuration/sales_transaction', newest, 'search:/']
const nameOf = (page) => {
  const [, search, route] = page.match(/^(search:)?(.*)$/)
  const slug = route.replace(/^\/|\/$/g, '').replaceAll('/', '-') || 'home'
  return search ? `${slug}-search` : slug
}

// Pixels are compared in a page of Chromium, so no image library is needed.
const compare = async ({ base, head }) => {
  const load = (data) =>
    new Promise((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = reject
      image.src = `data:image/png;base64,${data}`
    })
  const [a, b] = await Promise.all([load(base), load(head)])
  const width = Math.max(a.width, b.width)
  const height = Math.max(a.height, b.height)
  const draw = (image) => {
    const canvas = new OffscreenCanvas(width, height)
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(image, 0, 0)
    return ctx.getImageData(0, 0, width, height).data
  }
  const [pa, pb] = [draw(a), draw(b)]
  const diff = new OffscreenCanvas(width, height)
  const ctx = diff.getContext('2d')
  const result = ctx.createImageData(width, height)
  let changed = 0
  for (let i = 0; i < pa.length; i += 4) {
    // Outside the shorter image the pixel is transparent, so it counts as a difference.
    const same = pa[i] === pb[i] && pa[i + 1] === pb[i + 1] && pa[i + 2] === pb[i + 2] && pa[i + 3] === pb[i + 3]
    if (same) {
      const grey = 255 - (255 - (pb[i] + pb[i + 1] + pb[i + 2]) / 3) * 0.25
      result.data.set([grey, grey, grey, 255], i)
    } else {
      changed++
      result.data.set([255, 0, 0, 255], i)
    }
  }
  ctx.putImageData(result, 0, 0)
  const blob = await diff.convertToBlob({ type: 'image/png' })
  const png = await new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.readAsDataURL(blob)
  })
  return { share: changed / (width * height), sizes: [[a.width, a.height], [b.width, b.height]], png }
}

const shoot = async (context, url, page) => {
  const tab = await context.newPage()
  try {
    const response = await tab.goto(url, { waitUntil: 'networkidle' })
    // Two builds that both serve the same error page would otherwise compare as identical.
    if (!response || !response.ok()) throw new Error(`${url} did not load (${response ? response.status() : 'no response'})`)
    await tab.addStyleTag({
      content: `*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}${
        ignore ? `${ignore}{visibility:hidden!important}` : ''
      }`,
    })
    // Images below the fold load only once they are near the viewport.
    await tab.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
        scrollTo(0, y)
        await new Promise((resolve) => setTimeout(resolve, 50))
      }
      scrollTo(0, 0)
      // The outline marks the heading in view once the scroll settles.
      await new Promise((resolve) => setTimeout(resolve, 300))
      // The image of the other theme is hidden and never loads, so wait only for the ones on show.
      const shown = [...document.images].filter((image) => image.getClientRects().length && !image.complete)
      await Promise.all(shown.map((image) => new Promise((resolve) => {
        image.addEventListener('load', resolve)
        image.addEventListener('error', resolve)
      })))
      await document.fonts.ready
    })
    if (page.startsWith('search:')) {
      await tab.keyboard.press('/')
      await tab.locator('.DocSearch-Modal').waitFor({ state: 'visible' })
      await tab.evaluate(() => document.fonts.ready)
    }
    return (await tab.screenshot({ fullPage: true })).toString('base64')
  } finally {
    await tab.close()
  }
}

fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
let failed = 0
try {
  const checker = await (await browser.newContext()).newPage()
  await checker.goto('about:blank')
  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
      await context.addInitScript((value) => localStorage.setItem('vitepress-theme-appearance', value), theme)
      for (const page of pages) {
        const route = page.replace(/^search:/, '')
        const name = `${nameOf(page)}-${width}-${theme}`
        const base = await shoot(context, new URL(route, baseURL).href, page)
        const head = await shoot(context, new URL(route, headURL).href, page)
        const { share, sizes, png } = await checker.evaluate(compare, { base, head })
        const resized = sizes[0][1] !== sizes[1][1] || sizes[0][0] !== sizes[1][0]
        const bad = resized || share > threshold
        let line = `${name} ${share.toFixed(4)}`
        if (resized) line += ` size ${sizes[0].join('x')} -> ${sizes[1].join('x')}`
        if (share > 0 || resized) {
          const file = path.join(out, `${name}.diff.png`)
          fs.writeFileSync(file, Buffer.from(png, 'base64'))
          line += ` ${file}`
        }
        console.log(bad ? `FAIL ${line}` : `ok   ${line}`)
        if (bad) failed++
      }
      await context.close()
    }
  }
} finally {
  await browser.close()
}
process.exitCode = failed ? 1 : 0
