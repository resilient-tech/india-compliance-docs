// Check every outside link in a built site and write the broken ones as Markdown. Usage: check_outside_links.mjs <dist> <report.md>
// Exits 0 either way; the report is empty when every link works.
import fs from 'node:fs'
import http from 'node:http'
import https from 'node:https'
import path from 'node:path'

const [dist, reportFile] = process.argv.slice(2)
if (!dist || !reportFile) {
    console.error('Usage: check_outside_links.mjs <dist> <report.md>')
    process.exit(2)
}

const SITE = 'https://docs.indiacompliance.app'
// The edit link every page carries, and our own sites: Cloudflare turns away GitHub's runners, and check_website.py checks the website.
const SKIP = [/^https:\/\/((docs|www)\.)?indiacompliance\.app(\/|$)/, /^https:\/\/github\.com\/resilient-tech\/india-compliance-web\/edit\//]
// These sites refuse or drop requests from data centres, so a refusal or no answer from them is not a broken link.
const BLOCKS_BOTS = ['gst.gov.in', 'cbic.gov.in', 'cbic-gst.gov.in', 'gstcouncil.gov.in', 'incometaxindia.gov.in', 'egazette.gov.in', 'ewaybillgst.gov.in', 'nic.in']
const REFUSED = new Set([401, 403, 429])
const GONE = new Set([404, 410])
const TRIES = 3
const TIMEOUT_MS = 30_000
const WORKERS = 6
const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
    Accept: 'text/html,application/xhtml+xml,application/pdf,*/*;q=0.8',
    'Accept-Language': 'en-IN,en;q=0.9',
}

function htmlFiles(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const file = path.join(dir, entry.name)
        if (entry.isDirectory()) return htmlFiles(file)
        return entry.name.endsWith('.html') ? [file] : []
    })
}

function pageUrl(file) {
    const url = '/' + path.relative(dist, file).split(path.sep).join('/')
    return url.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')
}

function decode(href) {
    return href.replaceAll('&amp;', '&')
}

function blocksBots(url) {
    const host = new URL(url).hostname
    return BLOCKS_BOTS.some((site) => host === site || host.endsWith('.' + site))
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Node's fetch rejects a server that leaves out an intermediate certificate, as taxinformation.cbic.gov.in does, which
// browsers accept; this second try reads only the status code, so it skips the certificate check.
function statusOver(url, redirects = 5) {
    return new Promise((resolve) => {
        try {
            const client = url.startsWith('https:') ? https : http
            const req = client.get(url, { headers: HEADERS, rejectUnauthorized: false, timeout: TIMEOUT_MS }, (res) => {
                res.destroy()
                const next = res.headers.location
                if (res.statusCode >= 300 && res.statusCode < 400 && next && redirects > 0) resolve(statusOver(new URL(next, url).href, redirects - 1))
                else resolve({ status: res.statusCode })
            })
            req.on('timeout', () => req.destroy(new Error('timeout')))
            req.on('error', (error) => resolve({ error: error.code || error.message }))
        } catch (error) {
            resolve({ error: error.code || error.message })
        }
    })
}

async function fetchOnce(url) {
    try {
        const res = await fetch(url, { headers: HEADERS, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT_MS) })
        await res.body?.cancel()
        return { status: res.status }
    } catch (error) {
        const fallback = await statusOver(url)
        return fallback.status ? fallback : { error: error.cause?.code || fallback.error || error.name }
    }
}

async function check(url) {
    let result
    for (let attempt = 1; attempt <= TRIES; attempt++) {
        result = await fetchOnce(url)
        if (result.status && result.status < 400) return { ok: true }
        if (GONE.has(result.status)) break
        if (attempt < TRIES) await sleep(5000 * attempt)
    }
    const why = result.status ? `HTTP ${result.status}` : result.error
    if (blocksBots(url) && (!result.status || REFUSED.has(result.status))) return { ok: true, unverified: why }
    return { ok: false, why }
}

// URL -> pages that link to it
const links = new Map()
for (const file of htmlFiles(dist)) {
    const html = fs.readFileSync(file, 'utf8')
    for (const [, href] of html.matchAll(/<a\b[^>]*?\shref="(https?:\/\/[^"]+)"/g)) {
        const url = decode(href).replace(/#.*$/, '')
        if (SKIP.some((pattern) => pattern.test(url))) continue
        if (!links.has(url)) links.set(url, new Set())
        links.get(url).add(pageUrl(file))
    }
}

const queue = [...links.keys()]
const broken = []
const unverified = []
await Promise.all(
    Array.from({ length: WORKERS }, async () => {
        while (queue.length) {
            const url = queue.shift()
            const result = await check(url)
            if (!result.ok) broken.push({ url, why: result.why })
            else if (result.unverified) unverified.push({ url, why: result.unverified })
        }
    }),
)

console.log(`Checked ${links.size} outside links: ${broken.length} broken, ${unverified.length} not reachable from this runner.`)
for (const { url, why } of broken) console.log(`Broken: ${url} (${why})`)
for (const { url, why } of unverified) console.log(`Not reachable: ${url} (${why})`)

if (!broken.length) {
    fs.writeFileSync(reportFile, '')
    process.exit(0)
}

broken.sort((a, b) => a.url.localeCompare(b.url))
const lines = [
    `The weekly check found ${broken.length} outside ${broken.length === 1 ? 'link that no longer works' : 'links that no longer work'}. Fix or remove each one, then tick it.`,
    '',
]
for (const { url, why } of broken) {
    const pages = [...links.get(url)].sort().map((page) => `[${page}](${SITE}${page})`)
    lines.push(`- [ ] ${url} (${why}), on ${pages.join(', ')}`)
}
if (unverified.length) {
    lines.push('', `${unverified.length} links to government sites that turn away GitHub's runners were not checked; the run log lists them.`)
}
const run = process.env.RUN_URL ? `From [this run](${process.env.RUN_URL}). ` : ''
lines.push('', `${run}The next weekly run updates this issue, and closes it when every link works.`)
fs.writeFileSync(reportFile, lines.join('\n') + '\n')
