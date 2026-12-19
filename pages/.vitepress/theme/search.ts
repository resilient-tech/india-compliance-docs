// DocSearch shows nothing before the first word and only a sentence when nothing matches.
// These lists give the reader a way on from both screens: the error pages first, as most readers search for a message.
// The 404 page lists the error pages too.
export const errorPages = [
  { text: 'GST errors on invoices', link: '/docs/miscellaneous/transaction_validations' },
  { text: 'e-Invoice and e-Waybill errors', link: '/docs/ewaybill-and-einvoice/troubleshooting' },
  { text: 'GST returns errors', link: '/docs/gst-reports/troubleshooting' },
]

// The screens load with the first DocSearch container, so a page that never opens search never fetches them.
export function searchScreens() {
  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof Element) || !node.classList.contains('DocSearch-Container')) continue
        import('./search-screens').then((screens) => screens.watchContainer(node))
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
