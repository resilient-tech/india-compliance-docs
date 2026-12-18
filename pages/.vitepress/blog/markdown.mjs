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
    // VitePress 2 renders a container's title as inline markdown with the page's env; wrap the page only.
    if (state.inlineMode) return
    const page = state.env.relativePath ?? ''
    const layout = LAYOUTS.find(([pattern]) => pattern.test(page))
    if (!layout) return
    // Figures and image sizes come from blocks.mjs, as on docs pages.
    if (page.startsWith('blog/posts/')) tables(state)
    state.tokens.unshift(block(state, layout[1]))
    if (layout[2]) state.tokens.push(block(state, layout[2]))
  })
}

function block(state, html) {
  const token = new state.Token('html_block', '', 0)
  token.content = `${html}\n`
  return token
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
    // blocks.mjs marks most amounts already; this catches the blog's own forms, such as (₹1,800).
    for (const { cell } of body) if (!/\bnum\b/.test(cell.attrGet('class') ?? '')) cell.attrJoin('class', 'num')
  }
}
