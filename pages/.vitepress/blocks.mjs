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
    md.core.ruler.push('png_size', pngSize)
    md.core.ruler.push('figure', figure)
}

// A picture's size holds its place while it loads, so a link to a heading below it lands on the heading.
// ponytail: PNG only, the format of the capture kit's stills. Add GIF and JPG if those pages need it.
function pngSize(state) {
    for (const image of state.tokens.flatMap((token) => token.children ?? [])) {
        const src = image.type === 'image' && image.attrGet('src')
        if (!src || !/^\.\.?\/.*\.png$/.test(src)) continue

        const file = path.resolve(path.dirname(state.env.path), src)
        if (!fs.existsSync(file)) continue

        const png = fs.readFileSync(file)
        image.attrSet('width', String(png.readUInt32BE(16)))
        image.attrSet('height', String(png.readUInt32BE(20)))
    }
}

// An image alone on its line with a "caption", or a .webm/.mp4, becomes a <figure>.
// The paragraph itself turns into the figure, because <figure> is not valid inside <p>.
function figure(state) {
    const tokens = state.tokens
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

        if (isVideo) {
            // #t=0.001 makes Safari show the first frame before play.
            const label = state.md.utils.escapeHtml(image.content)
            kids[0] = html(`<video src="${src}#t=0.001" aria-label="${label}" muted loop playsinline controls preload="metadata"></video>`)
        } else {
            image.attrs = image.attrs.filter(([name]) => name !== 'title')
        }
        if (caption) kids.push(html(`<figcaption>${state.md.utils.escapeHtml(caption)}</figcaption>`))
    }
}
