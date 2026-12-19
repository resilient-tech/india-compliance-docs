// DocSearch shows nothing before the first word and only a sentence when nothing matches.
// These lists give the reader a way on from both screens: the error pages first, as most readers search for a message.
// The 404 page lists the error pages too.
export const errorPages = [
  { text: 'GST errors on invoices', link: '/docs/miscellaneous/transaction_validations' },
  { text: 'e-Invoice and e-Waybill errors', link: '/docs/ewaybill-and-einvoice/troubleshooting' },
  { text: 'GST returns errors', link: '/docs/gst-reports/troubleshooting' },
]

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

export function searchScreens() {
  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof Element) || !node.classList.contains('DocSearch-Container')) continue
        const update = () => fill(node)
        new MutationObserver(update).observe(node, { childList: true, subtree: true })
        node.addEventListener('input', update)
        node.addEventListener('click', closeOnLink)
        update()
      }
    }
  }).observe(document.body, { childList: true })
}

// Opens the search with a query in the field, as if the reader had typed it.
export function openSearch(query = '') {
  document.querySelector<HTMLButtonElement>('.VPNavBarSearch .VPNavBarSearchButton')?.click()
  if (!query) return
  // DocSearch loads on the first open, so the field can take a moment to show.
  const until = Date.now() + 10000
  const type = () => {
    const input = document.querySelector<HTMLInputElement>('#docsearch-input')
    if (!input) {
      if (Date.now() < until) requestAnimationFrame(type)
      return
    }
    // DocSearch reads the field through its own value setter, so set it the way typing does.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, query)
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.select()
  }
  requestAnimationFrame(type)
}

// A link or a search hit to a heading marks it for 2 seconds, so the eye finds it among entries that look alike.
export function markLanded(frames = 30) {
  const id = decodeURIComponent(location.hash.slice(1))
  if (!id) return
  const target = document.getElementById(id)
  // A new page renders a moment after its route changes.
  if (!target) {
    if (frames) requestAnimationFrame(() => markLanded(frames - 1))
    return
  }
  if (!target.matches('.vp-doc :is(h2, h3, h4, h5, h6)')) return
  // Only the heading the reader is on now.
  document.querySelectorAll('.vp-doc .is-landed').forEach((landed) => landed.classList.remove('is-landed'))
  // The flash fades; an error entry keeps a rule beside it until the reader goes to another heading.
  document.querySelectorAll('.vp-doc .is-target').forEach((old) => old.classList.remove('is-target'))
  target.classList.add('is-target')
  // Read the layout, so the mark starts again when the reader lands on the same heading twice.
  void target.offsetWidth
  target.classList.add('is-landed')
  clearTimeout(Number(target.dataset.landedTimer))
  target.dataset.landedTimer = String(setTimeout(() => target.classList.remove('is-landed'), 2400))
}
