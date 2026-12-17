import fs from 'node:fs'
import path from 'node:path'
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
    md.core.ruler.push('image_size', imageSize)
    md.core.ruler.push('figure', figure)
}

// A picture's size holds its place while it loads, so a link to a heading below it lands on the heading.
// PNG for the capture kit's stills, JPG for the blog's screenshots.
function imageSize(state) {
    for (const image of state.tokens.flatMap((token) => token.children ?? [])) {
        const src = image.type === 'image' && image.attrGet('src')
        if (!src || !/^\.\.?\/.*\.(png|jpe?g)$/i.test(src)) continue

        const file = path.resolve(path.dirname(state.env.path), src)
        if (!fs.existsSync(file)) continue

        const size = /\.png$/i.test(src) ? pngSize(fs.readFileSync(file)) : jpegSize(fs.readFileSync(file))
        if (!size) continue
        image.attrSet('width', String(size.width))
        image.attrSet('height', String(size.height))
    }
}

function pngSize(png) {
    return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) }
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
        if (isVideo) {
            // #t=0.001 makes Safari show the first frame before play.
            const label = state.md.utils.escapeHtml(image.content)
            kids[0] = html(isLead
                ? `<video src="${src}#t=0.001" aria-label="${label}" muted loop playsinline preload="metadata"></video>`
                + `<button type="button" class="clip-play"${caption ? ' aria-describedby="lead-clip-caption"' : ''}>Play the recording</button>`
                : `<video src="${src}#t=0.001" aria-label="${label}" muted loop playsinline controls preload="metadata"></video>`)
        } else {
            image.attrs = image.attrs.filter(([name]) => name !== 'title')
        }
        if (isLead) tokens[i - 1].attrSet('class', 'clip-lead')
        if (isVideo) lead = false
        const captionId = isLead ? ' id="lead-clip-caption"' : ''
        if (caption) kids.push(html(`<figcaption${captionId}>${state.md.utils.escapeHtml(caption)}</figcaption>`))
    }
}
