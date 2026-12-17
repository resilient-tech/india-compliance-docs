// Puts the blog's header, footer and lists around a page by its path, so no page types a wrapper.
const LAYOUTS = [
  [/^blog\/index\.md$/, '<BlogIndex />', ''],
  [/^blog\/posts\//, '<BlogPostHeader />', '<BlogPostFooter />'],
  [/^blog\/authors\//, '<BlogAuthor />', ''],
  [/^blog\/topics\//, '<BlogTopic />', ''],
]
const AMOUNT = /^[-−+(]?\s*₹?\s*\d[\d,]*(\.\d+)?\s*%?\)?$/

export function blogMarkdown(md) {
  md.core.ruler.push('blog_layout', (state) => {
    const page = state.env.relativePath ?? ''
    const layout = LAYOUTS.find(([pattern]) => pattern.test(page))
    if (!layout) return
    if (page.startsWith('blog/posts/')) {
      figures(state, md.utils.escapeHtml)
      tables(state)
    }
    state.tokens.unshift(block(state, layout[1]))
    if (layout[2]) state.tokens.push(block(state, layout[2]))
  })
}

function block(state, html) {
  const token = new state.Token('html_block', '', 0)
  token.content = `${html}\n`
  return token
}

// An image alone in its paragraph, with a title, becomes a figure with that title as its caption.
function figures(state, escape) {
  const { tokens } = state
  for (let i = 0; i + 2 < tokens.length; i++) {
    const [open, inline, close] = tokens.slice(i, i + 3)
    if (open.type !== 'paragraph_open' || inline.type !== 'inline' || close.type !== 'paragraph_close') continue
    const parts = inline.children.filter((child) => child.type !== 'softbreak' && !(child.type === 'text' && !child.content.trim()))
    const image = parts.length === 1 && parts[0].type === 'image' ? parts[0] : null
    const caption = image?.attrGet('title')
    if (!caption) continue
    image.attrs = image.attrs.filter(([name]) => name !== 'title')
    open.tag = close.tag = 'figure'
    const figcaption = new state.Token('html_inline', '', 0)
    figcaption.content = `<figcaption>${escape(caption)}</figcaption>`
    inline.children = [image, figcaption]
  }
}

// Tables scroll inside their own box on a phone, and a column of amounts lines up on the right.
function tables(state) {
  const { tokens } = state
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type !== 'table_open') continue
    const end = tokens.findIndex((token, j) => j > i && token.type === 'table_close')
    alignAmounts(tokens.slice(i, end))
    tokens.splice(end + 1, 0, block(state, '</div>'))
    tokens.splice(i, 0, block(state, '<div class="blog-table">'))
    i = end + 2
  }
}

function alignAmounts(tokens) {
  const columns = []
  let column = 0
  tokens.forEach((token, i) => {
    if (token.type === 'tr_open') column = 0
    if (token.type !== 'th_open' && token.type !== 'td_open') return
    ;(columns[column] ??= []).push({ cell: token, text: tokens[i + 1].content.trim() })
    column++
  })
  for (const cells of columns) {
    const body = cells.filter(({ cell, text }) => cell.type === 'td_open' && text)
    if (!body.length || !body.every(({ text }) => AMOUNT.test(text))) continue
    for (const { cell } of cells) if (!cell.attrGet('style')) cell.attrSet('style', 'text-align: right')
  }
}
