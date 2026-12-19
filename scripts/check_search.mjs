#!/usr/bin/env node
// Fail when the docs search does not send an error's code or message to its own entry.
// For every ### on the error pages of the live site, it asks Algolia, as the search box does,
// for the code ("2150") and for the message text, and checks that the first hit is that heading.
// The index changes only when the crawler runs, so a heading added since then fails until the next crawl.
//
// Run: node scripts/check_search.mjs [site or built folder]   (default https://docs.indiacompliance.app)
// CI passes the built site, pages/.vitepress/dist, because the live site turns away GitHub's runners.

import { existsSync, readFileSync } from 'node:fs'

const site = (process.argv[2] ?? 'https://docs.indiacompliance.app').replace(/\/$/, '')
const built = existsSync(site)
const pages = [
    '/docs/ewaybill-and-einvoice/troubleshooting',
    '/docs/gst-reports/troubleshooting',
    '/docs/miscellaneous/transaction_validations',
]

// The public search-only key from pages/.vitepress/config.mjs.
const algolia = { appId: 'RFULW5EJJD', apiKey: '1037e3c97bcd3fc44e18ce6ddcac5965', index: 'indiacompliance' }

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

function text(html) {
    return html
        .replace(/<a class="header-anchor"[\s\S]*?<\/a>/g, '')
        .replace(/<[^>]+>/g, '')
        .replace(/&(#x?[0-9a-f]+|\w+);/gi, (whole, name) => {
            if (name[0] !== '#') return entities[name.toLowerCase()] ?? whole
            return String.fromCodePoint(name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1)))
        })
        .replace(/[​­]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
}

async function headings(path) {
    let html
    if (built) html = readFileSync(`${site}${path}.html`, 'utf8')
    else {
        const response = await fetch(site + path)
        if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
        html = await response.text()
    }
    // The search filters by the page language, as VitePress does.
    const lang = /<html[^>]*\slang="([^"]+)"/.exec(html)?.[1]
    const found = [...html.matchAll(/<h3\b[^>]*?\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h3>/g)].map(([, id, inner]) => ({ path, id, title: text(inner) }))
    // A page that moved, or markup the pattern no longer reads, would otherwise pass with nothing checked.
    if (!found.length) throw new Error(`${path}: no ### headings found; check the page address and its markup`)
    return { lang, found }
}

async function topHit(query, lang) {
    const response = await fetch(`https://${algolia.appId}-dsn.algolia.net/1/indexes/${algolia.index}/query`, {
        method: 'POST',
        headers: { 'X-Algolia-Application-Id': algolia.appId, 'X-Algolia-API-Key': algolia.apiKey },
        body: JSON.stringify({ query, hitsPerPage: 1, facetFilters: lang ? [`lang:${lang}`] : [], attributesToRetrieve: ['url'], attributesToHighlight: [] }),
    })
    if (!response.ok) throw new Error(`Algolia: HTTP ${response.status} for "${query}"`)
    const url = (await response.json()).hits[0]?.url
    if (!url) return ''
    const { pathname, hash } = new URL(url)
    return pathname.replace(/\.html$/, '') + hash
}

const checks = []
for (const path of pages) {
    const { lang, found } = await headings(path)
    for (const heading of found) {
        // "2150: Duplicate IRN" is searched as "2150" and as "Duplicate IRN".
        const coded = /^(\d{3,5}):\s*(.+)$/.exec(heading.title)
        if (coded) checks.push({ ...heading, lang, kind: 'code', query: coded[1] })
        checks.push({ ...heading, lang, kind: 'message', query: coded ? coded[2] : heading.title })
    }
}

// A few at a time, well inside the search key's rate limit.
for (let i = 0; i < checks.length; i += 6) {
    await Promise.all(checks.slice(i, i + 6).map(async (check) => {
        check.hit = await topHit(check.query, check.lang)
        check.ok = check.hit === `${check.path}#${check.id}`
    }))
}

const cut = (value, width) => (value.length > width ? value.slice(0, width - 1) + '…' : value).padEnd(width)
const page = (path) => path.split('/').slice(-2).join('/')
const show = (hit) => (hit ? (hit.startsWith('/docs/') ? page(hit.split('#')[0]) + '#' + hit.split('#')[1] : hit) : '(no hit)')
console.log(`${cut('Result', 6)}  ${cut('Page', 44)}  ${cut('By', 7)}  ${cut('Query', 44)}  Top hit`)
for (const check of checks) {
    console.log(`${cut(check.ok ? 'ok' : 'FAIL', 6)}  ${cut(page(check.path), 44)}  ${cut(check.kind, 7)}  ${cut(check.query, 44)}  ${check.ok ? '' : show(check.hit)}`)
}

const failed = checks.filter((check) => !check.ok)
console.log(`\n${checks.length - failed.length} of ${checks.length} searches land on their own heading.`)

// Search shows each hit under its sidebar group, read at crawl time; a renamed group stays stale until the next crawl.
const sidebar = built ? readFileSync(`${site}/docs/getting-started/introduction.html`, 'utf8') : await (await fetch(`${site}/docs/getting-started/introduction`)).text()
const groups = new Set([...sidebar.matchAll(/<h2 class="text"[^>]*><bdi[^>]*>([^<]+)</g)].map(([, name]) => text(name)).concat('Blog'))
const indexed = new Set()
for (let p = 0; ; p++) {
    const response = await fetch(`https://${algolia.appId}-dsn.algolia.net/1/indexes/${algolia.index}/query`, {
        method: 'POST',
        headers: { 'X-Algolia-Application-Id': algolia.appId, 'X-Algolia-API-Key': algolia.apiKey },
        body: JSON.stringify({ query: '', hitsPerPage: 500, page: p, attributesToRetrieve: ['hierarchy.lvl0'], attributesToHighlight: [] }),
    })
    const { hits, nbPages } = await response.json()
    hits.forEach((hit) => indexed.add(hit.hierarchy?.lvl0))
    if (p + 1 >= nbPages) break
}
const stale = [...indexed].filter((name) => !groups.has(name))
console.log(stale.length ? `Search shows groups the sidebar no longer has: ${stale.join(', ')}.` : 'Search groups match the sidebar.')

if (failed.length || stale.length) {
    if (failed.length) console.log('A failing heading is missing from the index or ranks below another record. Recrawl first, then look at the heading text.')
    process.exit(1)
}
