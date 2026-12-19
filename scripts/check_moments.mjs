// node scripts/check_moments.mjs <baseURL> [--pages /design-system,/]
// Loads each page at 375, 768, 1280 and 1440 wide, in light and dark, and checks every drawn ERPNext screen ([data-moment]):
// no text in it wraps onto a second line, no value is cut off, and no text renders below 12px,
// measured from the rendered boxes so a scaled screen counts as it shows.
// Exits 1 with one line per failure.
import fs from 'node:fs'
import { chromium } from 'playwright-core'
import core from 'playwright-core/lib/coreBundle'

const WIDTHS = [375, 768, 1280, 1440]
const THEMES = ['light', 'dark']
const MIN_TEXT = 12

if (!fs.existsSync(core.registry.registry.findExecutable('chromium-headless-shell').executablePath())) {
  throw new Error('Chromium missing: run npx playwright-core install chromium')
}

const args = process.argv.slice(2)
const at = args.indexOf('--pages')
const pages = at === -1 ? ['/design-system'] : args.splice(at, 2)[1].split(',')
const [baseURL] = args
if (!baseURL) throw new Error('Usage: node scripts/check_moments.mjs <baseURL> [--pages /design-system,/]')

// Runs in the page: returns one line per problem.
function inspect(minText) {
  const problems = []
  const visible = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
  const lineBox = (el) => {
    while (el.parentElement && getComputedStyle(el).display === 'inline') el = el.parentElement
    return el
  }
  // Rects of text on one line overlap vertically, whatever the font size of each piece.
  const lineCount = (rects) => {
    const lines = []
    for (const rect of [...rects].filter((r) => r.width > 0.5 && r.height > 0).sort((a, b) => a.top - b.top)) {
      const line = lines.at(-1)
      if (line && rect.top < line.bottom - 1) line.bottom = Math.max(line.bottom, rect.bottom)
      else lines.push({ bottom: rect.bottom })
    }
    return lines.length
  }
  const textRects = (node) => {
    const range = document.createRange()
    range.selectNodeContents(node)
    return [...range.getClientRects()]
  }
  // offsetWidth is the box before zoom and transforms, the bounding box after them; a wide box keeps its rounding small.
  const scale = (el) => {
    while (el.parentElement && el.offsetWidth < 200) el = el.parentElement
    return el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1
  }
  const name = (root, el, text) => {
    const where = el.closest('[data-k]')?.dataset.k ?? el.closest('.erp-field, .erp-table-field')?.querySelector('.erp-label, .erp-check-label')?.textContent.replace(/\s*\*$/, '')
    return `[${root.dataset.moment || 'sample'}]${where ? ` ${where}` : ''} "${text.trim().replace(/\s+/g, ' ').slice(0, 48)}"`
  }

  const roots = [...document.querySelectorAll('[data-moment]')].filter(visible)
  if (!roots.length) return ['no moments on the page']
  for (const root of roots) {
    // Text that shares one line box: each block, flex item or grid item with the inline text inside it.
    const groups = new Map()
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement
      if (!node.textContent.trim() || parent.closest('script') || !visible(parent)) continue
      const box = lineBox(parent)
      if (!groups.has(box)) groups.set(box, [])
      groups.get(box).push(node)
    }
    for (const [box, nodes] of groups) {
      const text = nodes.map((node) => node.textContent).join('')
      const lines = lineCount(nodes.flatMap(textRects))
      // The step list beside a screen is prose, so only its size counts.
      if (lines > 1 && !box.closest('.ic-moment-steps')) problems.push(`${name(root, box, text)} wraps onto ${lines} lines`)
      for (const node of nodes) {
        const size = parseFloat(getComputedStyle(node.parentElement).fontSize) * scale(box)
        if (size < minText - 0.05) {
          problems.push(`${name(root, box, node.textContent)} renders at ${size.toFixed(1)}px, under ${minText}px`)
          break
        }
      }
    }

    // A value is never cut: an identifier too long for its field shows its short form, which always fits.
    for (const value of root.querySelectorAll('[data-value]')) {
      if (!visible(value)) continue
      const text = value.innerText
      if (lineCount(textRects(value)) > 1) problems.push(`${name(root, value, text)} value wraps`)
      const box = value.getBoundingClientRect()
      // Only a box that clips can cut its own text; one that lets it run out is cut by the first ancestor that clips.
      let cut = getComputedStyle(value).overflowX !== 'visible' && value.scrollWidth > value.clientWidth + 0.5 ? value : null
      for (let el = value.parentElement; !cut && el && el !== root.parentElement; el = el.parentElement) {
        if (getComputedStyle(el).overflowX === 'visible') continue
        const clip = el.getBoundingClientRect()
        if (box.right > clip.right + 0.5 || box.left < clip.left - 0.5 || box.bottom > clip.bottom + 0.5) cut = el
      }
      if (cut) problems.push(`${name(root, value, text)} is cut off${cut === value ? '' : ` by .${cut.classList[0] ?? cut.tagName.toLowerCase()}`}`)
    }
  }
  return problems
}

const browser = await chromium.launch()
let failures = 0
const fail = (line) => {
  failures++
  console.log(`FAIL ${line}`)
}
try {
  for (const route of pages) {
    for (const theme of THEMES) {
      for (const width of WIDTHS) {
        const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme })
        await context.addInitScript((value) => localStorage.setItem('vitepress-theme-appearance', value), theme)
        const page = await context.newPage()
        const response = await page.goto(new URL(route, baseURL).href, { waitUntil: 'load' })
        const where = `${route} ${width} ${theme}`
        if (!response || response.status() >= 400) {
          fail(`${where}: the page answered ${response ? response.status() : 'no response'}`)
          await context.close()
          continue
        }
        await page.evaluate(() => document.fonts.ready)
        const dark = await page.evaluate(() => document.documentElement.classList.contains('dark'))
        if (dark !== (theme === 'dark')) fail(`${where}: the page did not switch to ${theme}`)
        const problems = await page.evaluate(inspect, MIN_TEXT)
        problems.forEach((problem) => fail(`${where}: ${problem}`))
        if (!problems.length) console.log(`ok   ${where}`)
        await context.close()
      }
    }
  }
} finally {
  await browser.close()
}
process.exit(failures ? 1 : 0)
