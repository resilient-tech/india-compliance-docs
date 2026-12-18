// App terms such as e-Invoice and e-Waybill stay on one line, so a narrow table cell never splits them at the hyphen.
// The text keeps its plain hyphen, so search, find on the page and copy and paste still match what a reader types.
const TERM = /\b[eE]-(?:[Ii]nvoic\w*|[Ww]ay ?[Bb]ill\w*|[Cc]ommerce)/g

export function keepTerms(md) {
    md.core.ruler.push('keep_terms', (state) => {
        for (const inline of state.tokens) {
            if (inline.type !== 'inline' || !inline.children) continue
            inline.children = inline.children.flatMap((token) => (token.type === 'text' ? wrap(state, token) : [token]))
        }
    })
}

function wrap(state, token) {
    const parts = token.content.split(new RegExp(`(${TERM.source})`))
    if (parts.length === 1) return [token]
    return parts.flatMap((part, i) => {
        if (!part) return []
        if (i % 2 === 0) return [text(state, part, token)]
        return [html(state, '<span class="nobr">'), text(state, part, token), html(state, '</span>')]
    })
}

function text(state, content, from) {
    const token = new state.Token('text', '', 0)
    token.content = content
    token.level = from.level
    return token
}

function html(state, content) {
    const token = new state.Token('html_inline', '', 0)
    token.content = content
    return token
}
