import { errorPages } from './search'

const monthlyPages = [
  { text: 'GSTR-1', link: '/docs/gst-reports/gstr1' },
  { text: 'GSTR-3B', link: '/docs/gst-reports/gstr3b' },
  { text: 'Reconcile purchases', link: '/docs/purchase-reconciliation/reconciling_purchase' },
]

function links(pages: { text: string; link: string }[], kind: 'error' | 'page') {
  const list = document.createElement('ul')
  list.className = 'ic-search-links'
  for (const page of pages) {
    const item = document.createElement('li')
    const link = document.createElement('a')
    link.href = page.link
    link.className = `ic-search-link is-${kind}`
    link.textContent = page.text
    item.append(link)
    list.append(item)
  }
  return list
}

function paragraph(className: string, text: string) {
  const p = document.createElement('p')
  p.className = className
  p.textContent = text
  return p
}

function startScreen() {
  const start = document.createElement('div')
  start.className = 'ic-search-start'
  const errorsTitle = paragraph('ic-search-title', 'Fix an error')
  errorsTitle.id = 'ic-search-errors'
  const monthlyTitle = paragraph('ic-search-title', 'Monthly tasks')
  monthlyTitle.id = 'ic-search-monthly'
  const errors = links(errorPages, 'error')
  errors.setAttribute('aria-labelledby', errorsTitle.id)
  const monthly = links(monthlyPages, 'page')
  monthly.setAttribute('aria-labelledby', monthlyTitle.id)
  start.append(paragraph('ic-search-hint', 'Paste an error message to find its fix.'), errorsTitle, errors, monthlyTitle, monthly)
  return start
}

// Most readers are accountants with no GitHub account, so email comes first.
function askUs() {
  const help = paragraph('ic-search-help', 'If no page has the answer, email us at ')
  const email = Object.assign(document.createElement('a'), { className: 'ic-search-email', textContent: 'hello@indiacompliance.app' })
  const github = Object.assign(document.createElement('a'), {
    href: 'https://github.com/resilient-tech/india-compliance-web/issues/new',
    target: '_blank',
    rel: 'noopener noreferrer',
    textContent: 'tell us on GitHub',
  })
  help.append(email, ' or ', github)
  return help
}

function emptyScreen() {
  const empty = document.createElement('div')
  empty.className = 'ic-search-empty'
  empty.append(paragraph('ic-search-empty-text', 'If you have an error message, find it on one of these pages:'), links(errorPages, 'error'), askUs())
  return empty
}

// The lists go in beside DocSearch's own elements, never in place of them, so its updates leave them alone.
function fill(container: Element) {
  const modal = container.querySelector('.DocSearch-Modal')
  if (!modal) return
  const header = modal.querySelector(':scope > .DocSearch-SearchBar')
  let start = modal.querySelector<HTMLElement>(':scope > .ic-search-start')
  if (!start && header) {
    start = startScreen()
    header.after(start)
  }
  // DocSearch clears the field with no input event, so the field is read on every change.
  const query = modal.querySelector<HTMLInputElement>('#docsearch-input')?.value ?? ''
  if (start) start.hidden = query !== '' || !!modal.querySelector(':scope > .DocSearch-Dropdown')

  const noResults = modal.querySelector('.DocSearch-NoResults')
  if (noResults && !noResults.querySelector(':scope > .ic-search-empty')) noResults.append(emptyScreen())
  // The mail starts with what the reader searched for, so we know what they could not find.
  const email = noResults?.querySelector<HTMLAnchorElement>('.ic-search-email')
  if (email) email.href = `mailto:hello@indiacompliance.app?subject=${encodeURIComponent(`Docs search: ${query}`)}`
}

// The router opens a link before this runs; the search then closes over the new page.
function closeOnLink(event: Event) {
  if (!(event.target as Element).closest?.('.ic-search-link')) return
  document.querySelector<HTMLButtonElement>('.DocSearch-Modal .DocSearch-Close')?.click()
}

// Fills the screens of one DocSearch container, and keeps them current while it lives.
export function watchContainer(node: Element) {
  const update = () => fill(node)
  new MutationObserver(update).observe(node, { childList: true, subtree: true })
  node.addEventListener('input', update)
  node.addEventListener('click', closeOnLink)
  update()
}
