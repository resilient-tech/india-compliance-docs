// node scripts/check_weight.mjs <baseURL> [--budgets scripts/weight-budgets.json]
// Loads each page of the budgets file at 1440x900 and sums the bytes sent over the wire by type (KB),
// lists images apart, reports layout shift, and exits 1 when a page is over a budget.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import core from 'playwright-core/lib/coreBundle'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const TYPES = { Document: 'html', Stylesheet: 'css', Script: 'js', Font: 'font', Media: 'video' }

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

// Bytes come from the network layer, so frames, workers and range requests all count.
async function measure(browser, route) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send('Network.enable')

  const requests = new Map()
  cdp.on('Network.requestWillBeSent', ({ requestId, request, type }) => requests.set(requestId, { url: request.url, type, bytes: 0 }))
  cdp.on('Network.responseReceived', ({ requestId, type }) => {
    if (requests.has(requestId)) requests.get(requestId).type = type
  })
  cdp.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
    if (requests.has(requestId)) requests.get(requestId).bytes = encodedDataLength
  })

  await page.addInitScript(() => {
    window.__cls = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value
    }).observe({ type: 'layout-shift', buffered: true })
  })

  await page.goto(new URL(route, baseURL).href, { waitUntil: 'load' })
  await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {})
  const cls = await page.evaluate(() => window.__cls)
  await context.close()

  const sums = { html: 0, css: 0, js: 0, font: 0, video: 0, other: 0 }
  const images = []
  let videoRequests = 0
  for (const { url, type, bytes } of requests.values()) {
    if (url.startsWith('data:')) continue
    if (type === 'Image') images.push({ url, bytes })
    else sums[TYPES[type] ?? 'other'] += bytes
    if (type === 'Media') videoRequests++
  }
  const total = Object.values(sums).reduce((a, b) => a + b, 0)
  return { sums, images, videoRequests, cls, total }
}

const browser = await chromium.launch()
let failed = false
for (const budget of pages) {
  const { sums, images, videoRequests, cls, total } = await measure(browser, budget.path)
  const row = (name, value) => console.log(`  ${name.padEnd(8)} ${kb(value).toFixed(1).padStart(8)} KB`)
  console.log(budget.path)
  for (const [name, value] of Object.entries(sums)) row(name, value)
  row('total', total)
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
