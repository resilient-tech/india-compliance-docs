#!/usr/bin/env node
// Fail when the docs search does not send a reader to the right place. It asks Algolia, as the search box does:
// - for every ### on the error pages, the code ("2150") and the message text must find that heading first;
// - for every page in the sidebar, its sidebar label and its title must find that page first;
// - for every ## on those pages, its text must find that heading first, unless another page has a ## with the same text.
// The index changes only when the crawler runs, so a heading added since then fails until the next crawl.
//
// Run: node scripts/check_search.mjs [site or built folder]   (default https://docs.indiacompliance.app)
// CI passes the built site, pages/.vitepress/dist, because the live site turns away GitHub's runners.
// To try settings on a copy of the index, set SEARCH_INDEX to the copy and SEARCH_API_KEY to a key that may search it.

import { errorPages, headings, readPage, splitCode, text } from './error_headings.mjs'

const site = (process.argv[2] ?? 'https://docs.indiacompliance.app').replace(/\/$/, '')

// The public search-only key from pages/.vitepress/config.mjs.
const algolia = {
    appId: 'RFULW5EJJD',
    apiKey: process.env.SEARCH_API_KEY || '1037e3c97bcd3fc44e18ce6ddcac5965',
    index: process.env.SEARCH_INDEX || 'indiacompliance',
}

async function topHit(query, lang) {
    const response = await fetch(`https://${algolia.appId}-dsn.algolia.net/1/indexes/${algolia.index}/query`, {
        method: 'POST',
        headers: { 'X-Algolia-Application-Id': algolia.appId, 'X-Algolia-API-Key': algolia.apiKey },
        // analytics: false keeps these checks out of the searches the weekly report counts.
        body: JSON.stringify({ query, hitsPerPage: 1, facetFilters: lang ? [`lang:${lang}`] : [], attributesToRetrieve: ['url'], attributesToHighlight: [], analytics: false }),
    })
    if (!response.ok) throw new Error(`Algolia: HTTP ${response.status} for "${query}"`)
    const url = (await response.json()).hits[0]?.url
    if (!url) return ''
    const { pathname, hash } = new URL(url)
    return pathname.replace(/\.html$/, '') + hash
}

const checks = []
for (const path of errorPages) {
    const { lang, found } = await headings(site, path)
    for (const heading of found) {
        // "2150: Duplicate IRN" is searched as "2150" and as "Duplicate IRN".
        const coded = splitCode(heading.title)
        if (coded) checks.push({ ...heading, lang, kind: 'code', query: coded.code })
        checks.push({ ...heading, lang, kind: 'message', query: coded ? coded.message : heading.title })
    }
}

// Every page in the sidebar is searched by its sidebar label and by its title; any heading on the page counts.
const sidebar = await readPage(site, '/docs/getting-started/introduction')
const links = [...sidebar.matchAll(/VPSidebarItem level-1[^>]*>[\s\S]*?<a class="VPLink link link" href="([^"#]+)"[^>]*>[\s\S]*?<bdi[^>]*>([^<]+)<\/bdi>/g)]
    .map(([, href, label]) => ({ path: href.replace(/\.html$/, ''), label: text(label) }))
if (!links.length) throw new Error('No sidebar links found in introduction.html; check the sidebar markup')
const sections = []
// A ## heading that cannot be the first hit, and why. The check fails on an entry whose heading is gone.
const elsewhere = {
    '/docs/gst-reports/miscellaneous_reports#sales': 'one word, and the Sales group and its pages rank first',
    '/docs/gst-reports/miscellaneous_reports#job-work': 'the page "Job work and ITC-04" owns the topic',
    '/docs/miscellaneous/transaction_validations#proper-gst-account': 'an error page ranks below "Check your GST accounts" on a docs page',
    '/docs/miscellaneous/transaction_validations#hsn-code': 'an error page ranks below "Add an HSN/SAC code to each item" on a docs page',
}
const words = (value) => value.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)
for (const { path, label } of links) {
    const html = await readPage(site, path)
    const lang = /<html[^>]*\slang="([^"]+)"/.exec(html)?.[1]
    const [, titleId, titleHtml] = /<h1\b[^>]*?\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h1>/.exec(html) ?? []
    const title = text(titleHtml ?? '')
    checks.push({ path, lang, kind: 'label', query: label, page: true })
    if (title && title !== label) checks.push({ path, lang, kind: 'title', query: title, page: true })
    for (const [, id, inner] of html.matchAll(/<h2\b[^>]*?\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)) sections.push({ path, lang, kind: 'section', id, query: text(inner), titleId, titleWords: new Set(words(`${title} ${label}`)) })
}
// "If something goes wrong" is on many pages, and only one of them can be the first hit.
const pagesWith = Map.groupBy(sections, (section) => section.query.toLowerCase())
const shared = [...pagesWith].filter(([, found]) => new Set(found.map((section) => section.path)).size > 1)
checks.push(...sections.filter((section) => !shared.some(([query]) => query === section.query.toLowerCase())))

// A few at a time, well inside the search key's rate limit.
for (let i = 0; i < checks.length; i += 6) {
    await Promise.all(checks.slice(i, i + 6).map(async (check) => {
        check.hit = await topHit(check.query, check.lang)
        check.ok = check.page ? check.hit.split('#')[0] === check.path : check.hit === `${check.path}#${check.id}`
        if (check.ok || check.kind !== 'section') return
        // "Generate an e-Invoice" under the title "Generate and cancel an e-Invoice": the page's own title ranks first, on the same page.
        check.underTitle = check.hit === `${check.path}#${check.titleId}` && words(check.query).every((word) => check.titleWords.has(word))
        check.byDesign = check.hit && elsewhere[`${check.path}#${check.id}`]
        check.ok = check.underTitle || Boolean(check.byDesign)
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
const errors = checks.filter((check) => !check.page && check.kind !== 'section')
const pages = checks.filter((check) => check.page)
const own = checks.filter((check) => check.kind === 'section')
console.log(`\n${errors.filter((check) => check.ok).length} of ${errors.length} error searches land on their own heading.`)
console.log(`${pages.filter((check) => check.ok).length} of ${pages.length} page searches land on their own page.`)
const underTitle = own.filter((check) => check.underTitle)
const byDesign = own.filter((check) => check.byDesign)
console.log(`${own.filter((check) => check.ok && !check.underTitle && !check.byDesign).length} of ${own.length} section searches land on their own ## heading.`)
if (underTitle.length) console.log(`${underTitle.length} land on the title of their own page, which has the same words: ${underTitle.map((check) => `"${check.query}"`).join(', ')}.`)
for (const check of byDesign) console.log(`"${check.query}" goes to another page: ${check.byDesign}.`)
const gone = Object.keys(elsewhere).filter((key) => !sections.some((section) => `${section.path}#${section.id}` === key))
if (gone.length) console.log(`No ## heading has these anchors any more; remove them from \`elsewhere\`: ${gone.join(', ')}.`)
console.log(`Not checked, as more than one page has them: ${shared.map(([, found]) => `"${found[0].query}" (${new Set(found.map((section) => section.path)).size} pages)`).join(', ')}.`)

// Search shows each hit under its sidebar group, read at crawl time; a renamed group stays stale until the next crawl.
const groups = new Set([...sidebar.matchAll(/<h2 class="text"[^>]*><bdi[^>]*>([^<]+)</g)].map(([, name]) => text(name)).concat('Blog'))
const indexed = new Set()
for (let p = 0; ; p++) {
    const response = await fetch(`https://${algolia.appId}-dsn.algolia.net/1/indexes/${algolia.index}/query`, {
        method: 'POST',
        headers: { 'X-Algolia-Application-Id': algolia.appId, 'X-Algolia-API-Key': algolia.apiKey },
        body: JSON.stringify({ query: '', hitsPerPage: 500, page: p, attributesToRetrieve: ['hierarchy.lvl0'], attributesToHighlight: [], analytics: false }),
    })
    const { hits, nbPages } = await response.json()
    hits.forEach((hit) => indexed.add(hit.hierarchy?.lvl0))
    if (p + 1 >= nbPages) break
}
const stale = [...indexed].filter((name) => !groups.has(name))
console.log(stale.length ? `Search shows groups the sidebar no longer has: ${stale.join(', ')}.` : 'Search groups match the sidebar.')

if (failed.length || stale.length || gone.length) {
    if (failed.length) console.log('A failing heading or page is missing from the index or ranks below another record. Recrawl first, then look at the text and at search/settings.json.')
    process.exit(1)
}
