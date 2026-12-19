import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import container from 'markdown-it-container'
import { tabsMarkdownPlugin } from 'vitepress-plugin-tabs'

// The blocks a writer types in Markdown. pages/docs/blocks.md shows each one.
export function blocks(md) {
    md.use(tabsMarkdownPlugin)
    md.use(container, 'steps')
    md.use(container, 'cards')
    md.use(container, 'check', {
        render(tokens, i) {
            if (tokens[i].nesting !== 1) return '</div>\n'
            const title = tokens[i].info.trim().slice('check'.length).trim() || 'Check'
            return `<div class="check custom-block"><p class="custom-block-title">${md.utils.escapeHtml(title)}</p>\n`
        },
    })
    // A worked case set apart from the steps. The label names it for a screen reader and stays out of the outline.
    md.use(container, 'example', {
        render(tokens, i, options, env) {
            if (tokens[i].nesting !== 1) return '</div>\n'
            const label = tokens[i].info.trim().slice('example'.length).trim()
            const id = `example-label-${(env.exampleCount = (env.exampleCount ?? 0) + 1)}`
            const name = label ? `<span class="example-kind">Example:</span> ${md.utils.escapeHtml(label)}` : '<span class="example-kind">Example</span>'
            return `<div class="example" role="group" aria-labelledby="${id}"><p class="example-label" id="${id}"><span>${name}</span></p>\n`
        },
    })
    md.core.ruler.push('image_size', imageSize)
    md.core.ruler.push('figure', figure)
    md.core.ruler.push('phone_crop', phoneCrop)
    md.core.ruler.push('table_cards', tableCards)
    md.core.ruler.push('error_entries', errorEntries)
}

// A picture's size holds its place while it loads, so a link to a heading below it lands on the heading.
// WebP for the capture kit's stills, PNG for one not converted yet, JPG for the blog's screenshots.
function imageSize(state) {
    for (const image of state.tokens.flatMap((token) => token.children ?? [])) {
        const src = image.type === 'image' && image.attrGet('src')
        if (!src || !/^\.\.?\/.*\.(webp|png|jpe?g)$/i.test(src)) continue

        const file = path.resolve(path.dirname(state.env.path), src)
        if (!fs.existsSync(file)) continue

        const size = imageSizeOf(file)
        if (!size) continue
        image.attrSet('width', String(size.width))
        image.attrSet('height', String(size.height))
        // Screenshots are taken at 2x, so a cropped one never shows larger than the screen it came from.
        if (state.env.relativePath?.startsWith('docs/')) image.attrSet('style', `max-width: min(100%, ${Math.round(size.width / 2)}px)`)
    }
}

// The pages folder, which phone-crops.json keys its stills from.
const PAGES = fileURLToPath(new URL('..', import.meta.url))
let crops

// A full screenshot is too small to read on a phone, so a name.phone.webp beside it shows there instead.
// The img keeps the full screenshot, which desktop and print show.
// A phone still cut from the full one carries where it sits, so a tap opens the full one there, and a badge says so.
// Any other phone still is the page drawn narrow, near its real size, so a tap leaves it.
// A name.dark.webp beside it is the same screen in the desk's dark theme: it follows as a second picture, with its own
// name.dark.phone.webp, and the theme shows the one that matches the page. The dark crop has the light one's place.
// A sibling still in PNG counts too, so a branch whose stills scripts/to_webp.mjs has not converted yet still builds.
function phoneCrop(state) {
    for (const token of state.tokens) {
        const kids = token.children ?? []
        for (let i = kids.length - 1; i >= 0; i--) {
            const src = kids[i].type === 'image' && kids[i].attrGet('src')
            if (!src || !/^\.\.?\/.*\.(webp|png)$/i.test(src) || /\.dark\.(webp|png)$/i.test(src)) continue

            const file = (name) => path.resolve(path.dirname(state.env.path), name)
            // The sibling of a still with this suffix in either format, WebP first; undefined when there is none.
            const sibling = (still, suffix) => ['webp', 'png'].map((ext) => still.replace(STILL, `${suffix}.${ext}`)).find((name) => fs.existsSync(file(name)))
            const darkSrc = sibling(src, '.dark')
            const phone = sibling(src, '.phone')
            if (!phone && !darkSrc) continue

            crops ??= JSON.parse(fs.readFileSync(path.join(PAGES, '.vitepress/phone-crops.json'), 'utf8'))
            const key = path.relative(PAGES, file(src)).split(path.sep).join('/')
            const cut = phone ? crops[key.replace(STILL, '.webp')] ?? crops[key.replace(STILL, '.png')] : undefined
            const html = (content) => Object.assign(new state.Token('html_inline', '', 0), { content })
            const picture = (image, still, theme) => {
                const crop = sibling(still, '.phone')
                const classes = [theme, crop && cut && `phone-crop badge-${cut.badge}`].filter(Boolean).join(' ')
                const open = `<picture${classes ? ` class="${classes}"` : ''}>`
                if (!crop) return [html(open), image, html('</picture>')]
                const size = imageSizeOf(file(crop))
                if (cut) image.attrSet('data-crop', [cut.x, cut.y, cut.w, cut.h].join(','))
                else image.attrSet('data-phone-view', '')
                return [html(`${open}<source media="(max-width: 639px)" srcset="${crop}" width="${size.width}" height="${size.height}">`), image, html('</picture>')]
            }
            if (!darkSrc) {
                kids.splice(i, 1, ...picture(kids[i], src))
                continue
            }
            const image = Object.assign(Object.create(Object.getPrototypeOf(kids[i])), kids[i], { attrs: kids[i].attrs.map(([k, v]) => [k, v]) })
            image.attrSet('src', darkSrc)
            kids.splice(i, 1, ...picture(kids[i], src, 'shot-light'), ...picture(image, darkSrc, 'shot-dark'))
        }
    }
}

// A still of the capture kit, by its extension.
const STILL = /\.(webp|png)$/i

function imageSizeOf(file) {
    const data = fs.readFileSync(file)
    if (/\.webp$/i.test(file)) return webpSize(data)
    return /\.png$/i.test(file) ? pngSize(data) : jpegSize(data)
}

function pngSize(png) {
    return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) }
}

// A WebP holds its size in its first chunk: VP8X for one with a colour profile, VP8L when lossless, VP8 when lossy.
function webpSize(webp) {
    const chunk = webp.toString('latin1', 12, 16)
    if (chunk === 'VP8X') return { width: 1 + webp.readUIntLE(24, 3), height: 1 + webp.readUIntLE(27, 3) }
    if (chunk === 'VP8L') {
        const bits = webp.readUInt32LE(21)
        return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) }
    }
    if (chunk === 'VP8 ') return { width: webp.readUInt16LE(26) & 0x3fff, height: webp.readUInt16LE(28) & 0x3fff }
}

// The size is in the first start-of-frame marker; every other segment says how long it is.
function jpegSize(jpg) {
    for (let i = 2; i + 9 < jpg.length && jpg[i] === 0xff; i += 2 + jpg.readUInt16BE(i + 2)) {
        const marker = jpg[i + 1]
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
            return { width: jpg.readUInt16BE(i + 7), height: jpg.readUInt16BE(i + 5) }
        }
    }
}

// An image alone on its line with a "caption", or a .webm/.mp4, becomes a <figure>.
// The paragraph itself turns into the figure, because <figure> is not valid inside <p>.
function figure(state) {
    const tokens = state.tokens
    // The first clip of a page leads it when it sits outside steps and lists; it starts as one row so step 1 stays on the first screen.
    let lead = state.env.relativePath?.startsWith('docs/')
    for (let i = 1; i < tokens.length - 1; i++) {
        // A clip under a later heading shows its own task, so it stays in view.
        if (tokens[i].type === 'heading_open' && tokens[i].tag === 'h2') lead = false
        const kids = tokens[i].children
        if (tokens[i - 1].type !== 'paragraph_open' || kids?.length !== 1 || kids[0].type !== 'image') continue

        const image = kids[0]
        const src = image.attrGet('src')
        const caption = image.attrGet('title')
        const isVideo = /\.(webm|mp4)$/.test(src)
        if (!caption && !isVideo) continue

        tokens[i - 1].tag = tokens[i + 1].tag = 'figure'
        // A tight list hides its paragraph tags; the figure has to show.
        tokens[i - 1].hidden = tokens[i + 1].hidden = false
        const html = (content) => Object.assign(new state.Token('html_inline', '', 0), { content })

        const isLead = isVideo && lead && tokens[i - 1].level === 0
        const captionId = isVideo && caption ? `clip-caption-${(state.env.clipCount = (state.env.clipCount ?? 0) + 1)}` : ''
        if (isVideo) {
            const label = state.md.utils.escapeHtml(image.content)
            // A clip opens on an empty form, so its thumbnail is a frame a third of the way in, with the form filled.
            const seconds = clipSeconds(state, src)
            // The length shows on the thumbnail, as a video site shows it; the brackets are for a screen reader.
            const length = seconds ? ` <span class="clip-length"><span class="clip-length-sr">(</span>${Math.floor(Math.round(seconds) / 60)}:${String(Math.round(seconds) % 60).padStart(2, '0')}<span class="clip-length-sr">)</span></span>` : ''
            const poster = seconds ? (seconds / 3).toFixed(1) : '0.001'
            // A clip with a poster file loads nothing before play; one without shows the frame of its #t= source instead.
            const posterFile = clipPoster(state, src)
            // Every clip waits for its play button, so it never starts while the reader is still on the text above it.
            kids[0] = html(`<video aria-label="${label}" muted loop playsinline ${posterFile ? `preload="none" poster="${posterFile}"` : 'preload="metadata"'}>${clipSources(state, src, posterFile ? null : poster)}</video>`
                + `<button type="button" class="clip-play"${captionId ? ` aria-describedby="${captionId}"` : ''}><span class="clip-play-label">Play the recording</span>${length}</button>`)
            tokens[i - 1].attrSet('class', isLead ? 'clip clip-lead' : 'clip')
            lead = false
        } else {
            image.attrs = image.attrs.filter(([name]) => name !== 'title')
        }
        if (caption) kids.push(html(`<figcaption${captionId ? ` id="${captionId}"` : ''}>${state.md.utils.escapeHtml(caption)}</figcaption>`))
    }
}

// The capture kit writes an MP4 beside each WebM for phones that cannot play WebM; the browser plays the first source it can.
// #t=0.001 makes Safari show the first frame before play.
function clipSources(state, src, at = '0.001') {
    const mp4 = src.replace(/\.webm$/, '.mp4')
    const hasMp4 = mp4 !== src && fs.existsSync(path.resolve(path.dirname(state.env.path), mp4))
    return [src, ...(hasMp4 ? [mp4] : [])]
        .map((file) => `<source src="${file}${at ? `#t=${at}` : ''}" type="video/${file.endsWith('.mp4') ? 'mp4' : 'webm'}">`)
        .join('')
}

// yarn posters writes this still beside each WebM.
function clipPoster(state, src) {
    const poster = src.replace(/\.webm$/, '.poster.webp')
    return poster !== src && fs.existsSync(path.resolve(path.dirname(state.env.path), poster)) ? poster : null
}

function clipSeconds(state, src) {
    const file = path.resolve(path.dirname(state.env.path), src)
    return /\.webm$/i.test(src) ? webmSeconds(file) : null
}

// The length of a WebM clip in seconds, from the Duration in its Segment Info; null when the file has none.
export function webmSeconds(file) {
    if (!fs.existsSync(file)) return null
    const webm = fs.readFileSync(file)
    // An EBML size: its leading zero bits say how many bytes follow the first.
    const size = (at) => {
        let bytes = 1
        while (bytes < 8 && !(webm[at] & (0x80 >> (bytes - 1)))) bytes++
        let value = webm[at] & (0xff >> bytes)
        for (let k = 1; k < bytes; k++) value = value * 256 + webm[at + k]
        return { bytes, value }
    }
    const infoId = Buffer.from([0x15, 0x49, 0xa9, 0x66])
    // The Seek Head names the Info ID too, so try each match until one holds a Duration.
    for (let info = webm.indexOf(infoId); info >= 0; info = webm.indexOf(infoId, info + 1)) {
        const head = size(info + 4)
        const end = info + 4 + head.bytes + head.value
        let scale = 1e6
        let duration = null
        try {
            for (let at = info + 4 + head.bytes; at < end && at < webm.length;) {
                const idBytes = webm[at] >= 0x80 ? 1 : webm[at] >= 0x40 ? 2 : webm[at] >= 0x20 ? 3 : 4
                const id = webm.readUIntBE(at, idBytes)
                const body = size(at + idBytes)
                const data = at + idBytes + body.bytes
                if (id === 0x2ad7b1) scale = webm.readUIntBE(data, body.value)
                if (id === 0x4489) duration = body.value === 4 ? webm.readFloatBE(data) : webm.readDoubleBE(data)
                at = data + body.value
            }
        } catch {
            // A match inside other data reads past the file; the next match is tried.
            continue
        }
        if (duration) return (duration * scale) / 1e9
    }
    return null
}

// A cell that is only an amount: ₹1,800, IGST ₹4,500, -₹20,000, 18%, 250 m.
const amount = /^[-−]?(?:(?:IGST|CGST|SGST|cess)\s+[-−]?)?₹|^[-−]?[\d,.]+\s?%?$|^[\d,.]+ [a-z]{1,2}$/i
const figures = /₹|%|\d[,.]\d/

// Each amount in a cell stays on one line: "IGST ₹14,400", "(£500 at ₹120)". The cell breaks only between amounts.
function keepAmountsWhole(inline) {
    for (const child of inline.children ?? []) {
        if (child.type === 'text') child.content = child.content.split(/(?<=[,+]) | (?=\()/).map((part) => part.replace(/ /g, '\u00a0')).join(' ')
    }
}

// On a phone a table becomes one card per row when it has 4 columns, or 3 with a cell over 40 characters.
// A table where most columns are amounts keeps its columns, so the reader can compare down them.
// Each cell takes its label from its header; the roles keep it a table for a screen reader once CSS stacks it.
function tableCards(state) {
    const tokens = state.tokens
    const text = (inline) => (inline.children ?? []).filter((t) => t.type === 'text' || t.type === 'code_inline').map((t) => t.content).join('').trim()
    for (let start = 0; start < tokens.length; start++) {
        if (tokens[start].type !== 'table_open') continue
        const end = tokens.findIndex((t, i) => i > start && t.type === 'table_close')
        const table = tokens.slice(start, end + 1)
        const heads = table.flatMap((t, i) => (t.type === 'th_open' ? [text(table[i + 1])] : []))
        const rows = []
        table.forEach((t, i) => {
            if (t.type === 'tr_open' && table[i + 1].type === 'td_open') rows.push([])
            if (t.type !== 'td_open') return
            rows.at(-1).push(text(table[i + 1]))
            // Figures line up only in an amount; in text, Inter's tabular hyphen spreads "e-Invoice" and "GSTR-1".
            if (amount.test(rows.at(-1).at(-1))) {
                t.attrJoin('class', 'num')
                keepAmountsWhole(table[i + 1])
            }
        })
        const amountColumns = heads.flatMap((_, c) => (rows.filter((row) => amount.test(row[c] ?? '')).length * 2 >= rows.length ? [c] : []))
        // A column of amounts is set right, header included, so the figures line up down it.
        // A column of bare numbers such as 13 is left as it is: those are table numbers in a return, not amounts.
        const figureColumns = amountColumns.filter((c) => rows.some((row) => figures.test(row[c] ?? '')))
        let cell = 0
        for (const t of table) {
            if (t.type === 'tr_open') cell = 0
            if (t.type !== 'th_open' && t.type !== 'td_open') continue
            if (figureColumns.includes(cell++)) t.attrJoin('class', 'end')
        }
        const long = rows.some((row) => row.some((cell) => cell.length > 40))
        const stack = amountColumns.length * 2 <= heads.length && (heads.length >= 4 || (heads.length === 3 && long))
        if (!stack) continue

        tokens[start].attrJoin('class', 'stack')
        tokens[start].attrSet('role', 'table')
        let column = 0
        for (const t of table) {
            if (t.type === 'thead_open' || t.type === 'tbody_open') t.attrSet('role', 'rowgroup')
            if (t.type === 'tr_open') {
                t.attrSet('role', 'row')
                column = 0
            }
            if (t.type === 'th_open') t.attrSet('role', 'columnheader')
            if (t.type === 'td_open') {
                t.attrSet('role', 'cell')
                t.attrSet('data-label', heads[column++])
            }
        }
    }
}

// An error reads the same on every page: the message, then its Why and Fix, set as one .error-entry.
// On a page with `pageClass: error-list`, each ### message and what follows it become one <section>.
// On any other page, each ::: details under "If something goes wrong" is one, with the message as its title.
// A ### with `.symptom` names a problem the reader sees, not a message, so its section drops the message style.
function errorEntries(state) {
    const errorList = String(state.env.frontmatter?.pageClass ?? '').split(' ').includes('error-list')
    const html = (content) => Object.assign(new state.Token('html_block', '', 0), { content })
    const out = []
    let open = false
    // The heading level of an "If something goes wrong" section, and the level of the accordion open in it.
    let wrongSection = 0
    let entryLevel = -1
    state.tokens.forEach((token, i) => {
        if (token.type === 'heading_open' && token.level === 0) {
            const depth = Number(token.tag.slice(1))
            if (wrongSection && depth <= wrongSection) wrongSection = 0
            if (/^If something goes wrong$/i.test(state.tokens[i + 1].content.trim())) wrongSection = depth
        }
        if (errorList && token.type === 'heading_open' && token.level === 0) {
            if (open) out.push(html('</section>\n'))
            open = token.tag === 'h3'
            const symptom = token.attrGet('class')?.split(' ').includes('symptom')
            if (open) out.push(html(`<section class="error-entry${symptom ? ' symptom' : ''}">\n`))
            if (open && !symptom) codeChip(state, state.tokens[i + 1])
        }
        if (!errorList && wrongSection && token.type === 'container_details_open') {
            token.attrJoin('class', 'error-entry')
            // VitePress renders the rest of the info as the summary, so the message gets its own element there.
            const message = token.info.trim().slice('details'.length).trim()
            if (message) token.info = `details <span class="error-message">${message}</span>`
            entryLevel = token.level + 1
        }
        if (token.type === 'container_details_close') entryLevel = -1
        // Only a paragraph that opens with Why: or Fix: has a label; other bold words stay in their sentence.
        const kids = (state.tokens[i + 1]?.children ?? []).filter((kid) => kid.type !== 'text' || kid.content)
        const inEntry = (open && token.level === 0) || token.level === entryLevel
        if (inEntry && token.type === 'paragraph_open' && kids[0]?.type === 'strong_open' && /^(Why|Fix):$/.test(kids[1]?.content ?? '')) {
            token.attrJoin('class', 'error-label')
        }
        out.push(token)
    })
    if (open) out.push(html('</section>\n'))
    state.tokens = out
}

// A portal code such as "2150: Duplicate IRN" shows the code as a chip. The colon stays in the text, hidden,
// so a copied heading and the search record still read "2150: Duplicate IRN". The anchor id is already set.
function codeChip(state, inline) {
    const first = inline.children?.[0]
    const match = first?.type === 'text' && /^(\d{3,5}):\s/.exec(first.content)
    if (!match) return
    const chip = Object.assign(new state.Token('html_inline', '', 0), {
        content: `<span class="error-code">${match[1]}<span class="error-code-colon">:</span></span> `,
    })
    first.content = first.content.slice(match[0].length)
    inline.children.unshift(chip)
}
