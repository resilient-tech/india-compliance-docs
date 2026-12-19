// The ### headings of the error pages, read from a built site or the live one.
// check_search.mjs searches for each of them; build_synonyms.mjs turns the coded ones into synonyms.

import { existsSync, readFileSync } from 'node:fs'

export const errorPages = [
    '/docs/ewaybill-and-einvoice/troubleshooting',
    '/docs/gst-reports/troubleshooting',
    '/docs/miscellaneous/transaction_validations',
]

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

export function text(html) {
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

// "2150: Duplicate IRN" gives { code: '2150', message: 'Duplicate IRN' }; a heading without a code gives null.
export function splitCode(title) {
    const coded = /^(\d{3,5}):\s*(.+)$/.exec(title)
    return coded ? { code: coded[1], message: coded[2] } : null
}

// site is a built folder (pages/.vitepress/dist) or a site address.
export async function readPage(site, path) {
    site = site.replace(/\/$/, '')
    if (existsSync(site)) return readFileSync(`${site}${path === '/' ? '/index' : path}.html`, 'utf8')
    const response = await fetch(site + path)
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
    return response.text()
}

export async function headings(site, path) {
    const html = await readPage(site, path)
    // The search filters by the page language, as VitePress does.
    const lang = /<html[^>]*\slang="([^"]+)"/.exec(html)?.[1]
    const found = [...html.matchAll(/<h3\b[^>]*?\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h3>/g)].map(([, id, inner]) => ({ path, id, title: text(inner) }))
    // A page that moved, or markup the pattern no longer reads, would otherwise pass with nothing checked.
    if (!found.length) throw new Error(`${path}: no ### headings found; check the page address and its markup`)
    return { lang, found }
}
