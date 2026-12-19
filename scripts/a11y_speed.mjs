// Run axe and measure LCP, CLS and transfer size on key pages of a served build, and write what needs fixing as Markdown.
// Usage: a11y_speed.mjs <base-url> <report.md>. Exits 0 either way; the report is empty when nothing needs fixing.
import fs from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright-core'

const [base, reportFile] = process.argv.slice(2)
if (!base || !reportFile) {
    console.error('Usage: a11y_speed.mjs <base-url> <report.md>')
    process.exit(2)
}

const SITE = 'https://docs.indiacompliance.app'
const PAGES = [
    '/',
    '/docs/getting-started/introduction',
    '/docs/gst-reports/gstr1',
    '/docs/ewaybill-and-einvoice/troubleshooting',
    '/docs/gst-reports/troubleshooting',
    '/docs/miscellaneous/transaction_validations',
    '/whats-new',
    '/blog/',
    '/blog/posts/gst-accounting-after-gstr3b',
]
// Throttling as Lighthouse sets it for each form factor, so the numbers mean the same as theirs.
const VIEWPORTS = {
    desktop: { context: { viewport: { width: 1350, height: 940 } }, network: { latency: 40, down: 10_240, up: 10_240 }, cpu: 1 },
    '390 px': {
        context: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
        network: { latency: 150, down: 1_638, up: 750 },
        cpu: 4,
    },
}
const SCHEMES = ['light', 'dark']
const IMPACTS = new Set(['serious', 'critical'])
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const LCP_MS = 2500
const CLS = 0.1

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })

async function open(viewport, colorScheme) {
    const context = await browser.newContext({ ...VIEWPORTS[viewport].context, colorScheme, reducedMotion: 'reduce' })
    const page = await context.newPage()
    return { context, page }
}

async function audit(path, viewport, colorScheme) {
    const { context, page } = await open(viewport, colorScheme)
    await page.goto(base + path, { waitUntil: 'networkidle' })
    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze()
    await context.close()
    return violations.filter((v) => IMPACTS.has(v.impact))
}

async function measure(path, viewport) {
    const { context, page } = await open(viewport, 'light')
    const cdp = await context.newCDPSession(page)
    const { network, cpu } = VIEWPORTS[viewport]
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: network.latency,
        downloadThroughput: (network.down * 1024) / 8,
        uploadThroughput: (network.up * 1024) / 8,
    })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu })
    let bytes = 0
    cdp.on('Network.loadingFinished', (event) => (bytes += event.encodedDataLength))
    await page.goto(base + path, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1000)
    const { lcp, cls } = await page.evaluate(
        () =>
            new Promise((resolve) => {
                const read = (type) => new Promise((done) => new PerformanceObserver((list, observer) => (observer.disconnect(), done(list.getEntries()))).observe({ type, buffered: true }))
                // An observer with nothing buffered never calls back, so each read gives up after a second.
                const within = (promise) => Promise.race([promise, new Promise((done) => setTimeout(() => done([]), 1000))])
                Promise.all([within(read('largest-contentful-paint')), within(read('layout-shift'))]).then(([paints, shifts]) => {
                    // CLS is the worst burst of shifts: gaps under 1 s, bursts up to 5 s, as web-vitals counts it.
                    let worst = 0
                    let burst = 0
                    let first = 0
                    let last = 0
                    for (const shift of shifts) {
                        if (shift.hadRecentInput) continue
                        if (burst && shift.startTime - last < 1000 && shift.startTime - first < 5000) {
                            burst += shift.value
                        } else {
                            burst = shift.value
                            first = shift.startTime
                        }
                        last = shift.startTime
                        worst = Math.max(worst, burst)
                    }
                    resolve({ lcp: paints.at(-1)?.startTime ?? null, cls: worst })
                })
            }),
    )
    await context.close()
    return { lcp, cls, bytes }
}

const violations = new Map()
const metrics = []
// A page that moved would otherwise be checked as the 404 page, and pass.
const missing = []
for (const path of PAGES) {
    const { status } = await fetch(base + path)
    if (status !== 200) {
        missing.push({ path, status })
        console.log(`${path}: HTTP ${status}, not checked`)
        continue
    }
    for (const viewport of Object.keys(VIEWPORTS)) {
        for (const scheme of SCHEMES) {
            for (const v of await audit(path, viewport, scheme)) {
                const key = `${v.id}\n${path}`
                const found = violations.get(key) ?? { ...v, path, variants: [], targets: new Set() }
                found.variants.push(`${viewport}, ${scheme}`)
                for (const node of v.nodes) found.targets.add(node.target.join(' '))
                violations.set(key, found)
            }
        }
        const m = { path, viewport, ...(await measure(path, viewport)) }
        metrics.push(m)
        console.log(`${path} (${viewport}): LCP ${m.lcp === null ? 'none' : Math.round(m.lcp) + ' ms'}, CLS ${m.cls.toFixed(3)}, ${Math.round(m.bytes / 1024)} KB`)
    }
}
await browser.close()

const slow = metrics.filter((m) => m.lcp > LCP_MS || m.cls > CLS)
console.log(`${violations.size} serious or critical axe findings; ${slow.length} page loads over the LCP or CLS limit.`)
for (const v of violations.values()) console.log(`${v.impact}: ${v.id} on ${v.path} (${v.variants.join('; ')})`)

if (!violations.size && !slow.length && !missing.length) {
    fs.writeFileSync(reportFile, '')
    process.exit(0)
}

const lines = ['The weekly check runs axe and measures each key page of a build of main, served on the runner. Fix each item, then tick it.', '']
if (missing.length) {
    lines.push('## Pages not found', '', 'Point `PAGES` in `scripts/a11y_speed.mjs` at where each page lives now:', '')
    for (const { path, status } of missing) lines.push(`- [ ] ${path} (HTTP ${status})`)
    lines.push('')
}
if (violations.size) {
    lines.push('## Accessibility', '', 'Serious and critical axe findings, by page:', '')
    for (const v of violations.values()) {
        const targets = [...v.targets]
        const shown = targets.slice(0, 3).map((t) => '`' + t.replaceAll('`', "'") + '`').join(', ')
        const more = targets.length > 3 ? ` and ${targets.length - 3} more` : ''
        lines.push(`- [ ] **${v.id}** (${v.impact}) on [${v.path}](${SITE}${v.path}), ${v.variants.join('; ')}: ${v.help}. ${shown}${more}. [How to fix](${v.helpUrl})`)
    }
    lines.push('')
}
const ms = (m) => (m.lcp === null ? 'none' : `${(m.lcp / 1000).toFixed(2)} s`)
const mark = (text, over) => (over ? `**${text}**` : text)
lines.push(
    '## Speed',
    '',
    `Throttled as Lighthouse does for desktop and mobile. Limits: LCP ${LCP_MS / 1000} s, CLS ${CLS}; bold is over.`,
    '',
    '| Page | Viewport | LCP | CLS | Transfer |',
    '| --- | --- | --- | --- | --- |',
)
for (const m of metrics) {
    lines.push(`| ${m.path} | ${m.viewport} | ${mark(ms(m), m.lcp > LCP_MS)} | ${mark(m.cls.toFixed(3), m.cls > CLS)} | ${Math.round(m.bytes / 1024)} KB |`)
}
const run = process.env.RUN_URL ? `From [this run](${process.env.RUN_URL}). ` : ''
lines.push('', `${run}The next weekly run updates this issue, and closes it when nothing needs fixing.`)
fs.writeFileSync(reportFile, lines.join('\n') + '\n')
