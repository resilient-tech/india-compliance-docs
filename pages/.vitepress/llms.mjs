// A Markdown copy of each docs page, and llms.txt and llms-full.txt that list and join them (https://llmstxt.org).
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { SITE } from './blog/data.mjs'

// Pictures and clips keep their source name on GitHub; the site's copies get a new name each time they change.
const FILES = 'https://raw.githubusercontent.com/resilient-tech/india-compliance-web/main/pages'
const SUMMARY = 'India Compliance is a free app that adds Indian GST and TDS to ERPNext. '
    + 'It adds GST to invoices, generates e-Invoices and e-Waybills, prepares GST returns and matches purchases with GSTR-2B.'
const LABELS = { tip: 'Tip', info: 'Info', warning: 'Warning', danger: 'Danger', check: 'Check', example: 'Example' }

// A docs page, the home page among them, has a copy unless it is for writers or Vue code makes it, as on Versions: then its Markdown says little.
export function hasCopy(siteConfig, page, skip) {
    return (page.startsWith('docs/') || page === 'index.md') && !skip.includes(page)
        && !/^<script\b/m.test(fs.readFileSync(path.join(siteConfig.srcDir, page), 'utf8'))
}

// The docs pages with a copy, in sidebar order, then any page that the sidebar leaves out.
function docsPages(siteConfig, skip) {
    const sidebar = siteConfig.site.themeConfig.sidebar['/docs/']
    const files = siteConfig.pages.filter((page) => hasCopy(siteConfig, page, skip))
    const sections = sidebar.map(({ text, items }) => ({
        text,
        pages: items.map(({ link }) => (link === '/' ? 'index.md' : `${link.slice(1)}.md`)).filter((page) => files.includes(page)),
    }))
    const listed = sections.flatMap((section) => section.pages)
    const rest = files.filter((page) => !listed.includes(page))
    if (rest.length) sections.push({ text: 'Optional', pages: rest })
    return sections
}

// Writes each page's copy next to its HTML, so docs/x.md is the Markdown of docs/x.
export function writeLlms(siteConfig, skip) {
    const sections = docsPages(siteConfig, skip)
    const pages = sections.flatMap((section) => section.pages)
    for (const page of pages) {
        const file = path.join(siteConfig.outDir, page)
        fs.mkdirSync(path.dirname(file), { recursive: true })
        fs.writeFileSync(file, pageMarkdown(siteConfig, page))
    }
    fs.writeFileSync(path.join(siteConfig.outDir, 'llms.txt'), llmsIndex(siteConfig, sections))
    fs.writeFileSync(path.join(siteConfig.outDir, 'llms-full.txt'), llmsFull(siteConfig, pages))
}

// The dev server makes the same files on request. A page copy answers only a request for Markdown,
// because the dev server loads the page itself from the same path.
export function serveLlms(siteConfig, skip, req, res, next) {
    const url = req.url.split('?')[0]
    const page = decodeURIComponent(url.slice(1))
    let body
    if (url === '/llms.txt') body = llmsIndex(siteConfig, docsPages(siteConfig, skip))
    else if (url === '/llms-full.txt') body = llmsFull(siteConfig, docsPages(siteConfig, skip).flatMap((section) => section.pages))
    else if (req.headers.accept?.includes('text/markdown') && siteConfig.pages.includes(page) && hasCopy(siteConfig, page, skip)) {
        body = pageMarkdown(siteConfig, page)
    }
    if (body === undefined) return next()
    res.setHeader('Content-Type', `text/${url.endsWith('.md') ? 'markdown' : 'plain'}; charset=utf-8`)
    res.end(body)
}

function llmsIndex(siteConfig, sections) {
    const entry = (page) => {
        const { title, description } = pageInfo(siteConfig, page)
        return `- [${title}](${SITE}/${page})${description ? `: ${description}` : ''}`
    }
    return [
        '# India Compliance',
        `> ${SUMMARY}`,
        `These are the user docs, for accountants who use ERPNext. Each link is the Markdown of a page. `
        + `All the pages together are in [llms-full.txt](${SITE}/llms-full.txt).`,
        ...sections.map(({ text, pages }) => `## ${text}\n\n${pages.map(entry).join('\n')}`),
    ].join('\n\n') + '\n'
}

function llmsFull(siteConfig, pages) {
    return [`# India Compliance\n\n> ${SUMMARY}`, ...pages.map((page) => pageMarkdown(siteConfig, page).trim())].join('\n\n---\n\n') + '\n'
}

function pageInfo(siteConfig, page) {
    const { data, content } = matter(fs.readFileSync(path.join(siteConfig.srcDir, page), 'utf8'))
    const title = /^# (.+)$/m.exec(content)?.[1].replace(/\s*\{[#.][^}]*\}$/, '') ?? page
    return { title, description: data.description, data, content }
}

// The page as a reader would read it: blocks become plain Markdown, and every link works outside the site.
export function pageMarkdown(siteConfig, page) {
    const { title, data, content } = pageInfo(siteConfig, page)
    const versions = siteConfig.site.themeConfig.versions
    // The same notes that the page shows above its title.
    const notes = [
        data.unreleased && `Not released yet. Planned for version ${versions.join(' and version ')}.`,
        ...(data.changes ?? []).map(({ v, text }) => `**Version ${v}:** ${text}`),
    ].filter(Boolean)
    const head = [`# ${title}`, `URL: ${SITE}/${page.replace(/(^index)?\.md$/, '')}`, ...notes]

    const out = []
    const open = []
    let fence = ''
    let step = 0
    for (const line of content.replace(/<!--[\s\S]*?-->/g, '').split('\n')) {
        const marks = /^\s*(`{3,}|~{3,})/.exec(line)
        if (fence) {
            if (marks && marks[1].startsWith(fence) && line.trim() === marks[1]) fence = ''
            out.push(line)
            continue
        }
        if (marks) {
            fence = marks[1]
            out.push(line)
            continue
        }
        const indent = /^\s*/.exec(line)[0]
        const opener = /^\s*:{3,}\s*(\w+)\s*(.*)$/.exec(line)
        if (opener) {
            const [, name, rest] = opener
            open.push(name)
            if (name === 'steps') step = 0
            const label = LABELS[name]
            const text = name === 'tabs' ? '' : label && rest ? `${label}: ${rest}` : label ?? rest
            if (text) out.push(inline(`${indent}**${text}**`, page))
            continue
        }
        if (/^\s*:{3,}\s*$/.test(line)) {
            open.pop()
            continue
        }
        // The head has the title, and a component's own tags mean nothing outside the site.
        if (/^# /.test(line) || /^<\/?[A-Z]\w*>$/.test(line.trim())) continue
        const tab = open.at(-1) === 'tabs' && /^\s*== (.+)$/.exec(line)
        if (tab) {
            out.push(`${indent}**${tab[1]}**`)
            continue
        }
        let text = line.replace(/^(#{2,6} .*?)\s*\{[#.][^}]*\}\s*$/, '$1')
        // Steps show their numbers on the site from CSS, so the copy writes them.
        if (open.at(-1) === 'steps' && /^### /.test(text)) text = text.replace(/^### /, `### ${++step}. `)
        out.push(inline(text, page))
    }
    return `${head.join('\n\n')}\n\n${out.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`
}

function inline(text, page) {
    return text
        .replace(/<Term\b[^>]*>(.*?)<\/Term>/g, '$1')
        .replace(/<Badge\b[^>]*\btext="([^"]*)"[^>]*\/>/g, '($1)')
        .replace(/<\/?small>/g, '')
        .replace(/(\]\()([^)\s]+)/g, (_, start, href) => start + absolute(href, page))
        .replace(/(\ssrc=")([^"]+)/g, (_, start, href) => start + absolute(href, page))
}

function absolute(href, page) {
    if (/^[a-z][a-z+.-]*:|^\/\//i.test(href)) return href
    const [file, hash] = href.split('#')
    const target = file ? path.posix.resolve(path.posix.dirname(`/${page}`), file) : `/${page}`
    // A picture or a clip beside the page; a file in public/ starts with / and is on the site.
    if (!file.startsWith('/') && /\.(?!md$)\w+$/.test(file)) return FILES + target
    return SITE + target.replace(/(\/index)?\.(md|html)$/, '') + (hash ? `#${hash}` : '')
}
