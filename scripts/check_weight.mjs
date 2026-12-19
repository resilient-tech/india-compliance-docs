// node scripts/check_weight.mjs <baseURL> [--budgets scripts/weight-budgets.json]
// Loads each page of the budgets file at 1440x900 and sums the bytes sent over the wire by type (KB),
// lists images apart, reports layout shift, and exits 1 when a page is over a budget.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import core from 'playwright-core/lib/coreBundle'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const TYPES = { document: 'html', stylesheet: 'css', script: 'js', font: 'font', media: 'video' }

if (!fs.existsSync(core.registry.registry.findExecutable('chromium-headless-shell').executablePath())) {
  throw new Error('Chromium missing: run npx playwright-core install chromium')
}

const args = process.argv.slice(2)
const at = args.indexOf('--budgets')
const budgetsFile = path.resolve(ROOT, at === -1 ? 'scripts/weight-budgets.json' : args.splice(at, 2)[1])
const [baseURL] = args
if (!baseURL) throw new Error('Usage: node scripts/check_weight.mjs <baseURL> [--budgets file]')

const { pages } = JSON.parse(fs.readFileSync(budgetsFile, 'utf8'))
const kb = (bytes) => bytes / 1024

// Playwright reports every finished request of the context, so frames from other origins, workers and range requests all count.
async function measure(browser, route) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()

  // A video the browser starts and then cancels is still a request, so it counts here and not only when it finishes.
  let videoRequests = 0
  context.on('request', (request) => {
    if (request.resourceType() === 'media') videoRequests++
  })
  const sizes = []
  context.on('requestfinished', (request) => {
    // Chromium marks a <link rel="prefetch"> fetch with Sec-Purpose: prefetch; it is idle speculation, not the first load.
    sizes.push(Promise.all([request.sizes(), request.allHeaders()]).then(([{ responseBodySize, responseHeadersSize }, headers]) => ({
      url: request.url(),
      type: request.resourceType(),
      prefetch: /prefetch/.test(headers['sec-purpose'] ?? ''),
      bytes: Math.max(0, responseBodySize) + Math.max(0, responseHeadersSize),
    })).catch(() => null))
  })

  await page.addInitScript(() => {
    window.__cls = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value
    }).observe({ type: 'layout-shift', buffered: true })
  })

  const response = await page.goto(new URL(route, baseURL).href, { waitUntil: 'load' })
  // A mistyped path would otherwise be measured as the small 404 page and pass.
  if (!response || response.status() >= 400) {
    await context.close()
    return { missing: response ? response.status() : 'no response' }
  }
  await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {})
  const cls = await page.evaluate(() => window.__cls)
  const requests = (await Promise.all(sizes)).filter(Boolean)
  await context.close()

  const sums = { html: 0, css: 0, js: 0, font: 0, video: 0, other: 0 }
  const images = []
  let prefetch = 0
  for (const { url, type, bytes, prefetch: speculative } of requests) {
    if (url.startsWith('data:')) continue
    if (speculative) {
      prefetch += bytes
      continue
    }
    if (type === 'image') images.push({ url, bytes })
    else sums[TYPES[type] ?? 'other'] += bytes
  }
  const total = Object.values(sums).reduce((a, b) => a + b, 0)
  return { sums, images, prefetch, videoRequests, cls, total }
}

const browser = await chromium.launch()
let failed = false
for (const budget of pages) {
  const result = await measure(browser, budget.path)
  if (result.missing) {
    failed = true
    console.log(`FAIL ${budget.path}: the page answered ${result.missing}, so it was not measured`)
    continue
  }
  const { sums, images, prefetch, videoRequests, cls, total } = result
  const row = (name, value) => console.log(`  ${name.padEnd(8)} ${kb(value).toFixed(1).padStart(8)} KB`)
  console.log(budget.path)
  for (const [name, value] of Object.entries(sums)) row(name, value)
  row('total', total)
  console.log(`  prefetch (not counted): ${kb(prefetch).toFixed(1)} KB`)
  console.log(`  images (not counted): ${images.length} files, ${kb(images.reduce((a, b) => a + b.bytes, 0)).toFixed(1)} KB`)
  console.log(`  video requests: ${videoRequests}   cls: ${cls.toFixed(4)}`)

  const over = (name, value, limit, unit = '') => {
    if (limit === undefined || value <= limit) return
    failed = true
    console.log(`FAIL ${budget.path}: ${name} ${value}${unit} is over the budget of ${limit}${unit}`)
  }
  over('total', kb(total).toFixed(1), budget.total, ' KB')
  over('js', kb(sums.js).toFixed(1), budget.js, ' KB')
  over('fonts', kb(sums.font).toFixed(1), budget.fonts, ' KB')
  over('videoRequests', videoRequests, budget.videoRequests)
  over('cls', Number(cls.toFixed(4)), budget.cls)
}
await browser.close()
process.exit(failed ? 1 : 0)
