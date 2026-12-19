import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts';
import { inBrowser, onContentUpdated, useRoute } from 'vitepress';
import mediumZoom from "medium-zoom";
import { defineAsyncComponent, h, nextTick, onMounted, watch } from 'vue';
import NotFound from './components/NotFound.vue'
import LocalNavSearch from './components/LocalNavSearch.vue'
import SidebarTop from './components/SidebarTop.vue'
import NavScreenPages from './components/NavScreenPages.vue'
import LayoutFooter from './components/LayoutFooter.vue'
import CopyMarkdown from './components/CopyMarkdown.vue'
import EmailPage from './components/EmailPage.vue'
import Mark from '../../../shared/components/Mark.vue'
import Term from './components/Term.vue'
import VersionBanner from './components/VersionBanner.vue'
import { enhanceAppWithTabs } from 'vitepress-plugin-tabs/client'
import { markLanded, searchScreens } from './search'

import '../../../shared/tokens.css';
import '../../../shared/fonts.css';
import './index.css';
import './blocks.css';
import './blog.css';
import './vitepress2.css';
import './home.css';
import './print.css';
import './search.css';

// An opened clip pauses off screen, so no part plays unseen; the reader plays it on from there.
let clipsInView: IntersectionObserver | undefined
let motionOk: MediaQueryList | undefined

// The play button opens a clip in place and plays it; the tap is the request, so it plays with less motion too.
function openClip(event: MouseEvent) {
  const button = (event.target as Element).closest?.('.clip > .clip-play')
  if (!button) return
  const figure = button.parentElement!
  const clip = figure.querySelector('video')!
  figure.classList.add('is-open')
  clip.controls = true
  if (!motionOk) {
    motionOk = matchMedia('(prefers-reduced-motion: no-preference)')
    // A reader who asks for less motion while a clip plays sees it to its end, not again.
    motionOk.onchange = () => motionOk!.matches || document.querySelectorAll<HTMLVideoElement>('.vp-doc .clip.is-open > video').forEach((open) => (open.loop = false))
  }
  // A reader who asked for less motion sees the clip once, not on a loop.
  clip.loop = motionOk.matches
  clip.focus({ preventScroll: true })
  // The thumbnail is a frame from later on; the recording plays from its start.
  const fromStart = () => { clip.currentTime = 0 }
  clip.readyState ? fromStart() : clip.addEventListener('loadeddata', fromStart, { once: true })
  clip.play().catch(() => {})
  clipsInView ??= new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) if (!isIntersecting) (target as HTMLVideoElement).pause()
  })
  clipsInView.observe(clip)
}

// A table wider than the column scrolls, and a keyboard scrolls it only from a Tab stop, which needs a name to say what it holds.
// VitePress makes every table a stop, which keeps wide tables reachable without JavaScript; here a table that fits loses it. A docs table scrolls itself and stays a table; a blog table scrolls in a wrapper, which becomes a region.
const scrollBoxes = '.vp-doc table:not(.blog-table > table), .vp-doc .blog-table'
let scrollWatch: ResizeObserver | undefined

function nameScrollBox(box: HTMLElement) {
  const wrapper = !(box instanceof HTMLTableElement)
  if (box.scrollWidth <= box.clientWidth + 1) {
    box.removeAttribute('tabindex')
    box.removeAttribute('aria-label')
    if (wrapper) box.removeAttribute('role')
    return
  }
  // The table's caption, or else the heading it sits under, without the heading's # link.
  let name = box.querySelector('caption')?.textContent?.trim() ?? ''
  if (!name) {
    const above = [...document.querySelectorAll('.vp-doc :is(h1, h2, h3, h4)')].filter((h) => h.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING).pop()
    const heading = above?.cloneNode(true) as HTMLElement | undefined
    heading?.querySelector('.header-anchor')?.remove()
    name = heading?.textContent?.trim() ?? ''
  }
  box.tabIndex = 0
  if (wrapper) box.setAttribute('role', 'region')
  box.setAttribute('aria-label', wrapper || !name ? `Table${name && `: ${name}`}` : name)
}

// A box changes width with the screen, or from nothing when its answer opens; its rows widen when the fonts load.
function watchScrollBoxes() {
  scrollWatch ??= new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const box = target.closest<HTMLElement>(scrollBoxes)
      if (box) nameScrollBox(box)
    }
  })
  scrollWatch.disconnect()
  // A blog table scrolls in its wrapper, so the table itself is never the stop.
  document.querySelectorAll('.vp-doc .blog-table > table[tabindex]').forEach((table) => table.removeAttribute('tabindex'))
  const boxes = [...document.querySelectorAll<HTMLElement>(scrollBoxes)]
  for (const box of boxes) {
    scrollWatch.observe(box)
    const rows = box.querySelector('tbody')
    if (rows) scrollWatch.observe(rows)
  }
  document.fonts.ready.then(() => boxes.forEach(nameScrollBox))
}

// Paper is white, so a page in the dark theme prints in the light one, and every answer prints open.
// A browser can send beforeprint twice before afterprint, so only the first one changes the page.
let afterPrint: (() => void) | undefined

function preparePrint() {
  if (afterPrint) return
  // A picture below the screen waits to load until it is near, so on paper it would be an empty box.
  document.querySelectorAll<HTMLImageElement>('.vp-doc img[loading="lazy"]').forEach((img) => (img.loading = 'eager'))
  const root = document.documentElement
  const dark = root.classList.contains('dark')
  const closed = [...document.querySelectorAll<HTMLDetailsElement>('.vp-doc details:not([open])')]
  root.classList.remove('dark')
  closed.forEach((answer) => (answer.open = true))
  afterPrint = () => {
    root.classList.toggle('dark', dark)
    closed.forEach((answer) => (answer.open = false))
    afterPrint = undefined
  }
}

// DocSearch scrolls back to where it opened when it closes, so a hit on the same page lands at the old place; go to the hit again.
function keepSearchHit() {
  let openedAt = ''
  let chosen = ''
  // A hit to the address the reader is already on changes no URL, so neither the router nor hashchange sees it.
  const choose = (event: Event) => {
    const hit = event.type === 'click'
      ? (event.target as Element).closest?.('.DocSearch-Hit a')
      : (event as KeyboardEvent).key === 'Enter' && document.querySelector('.DocSearch-Hit[aria-selected="true"] a')
    if (hit instanceof HTMLAnchorElement) chosen = new URL(hit.href, location.href).href
  }
  addEventListener('click', choose, true)
  addEventListener('keydown', choose, true)
  new MutationObserver(() => {
    const open = document.body.classList.contains('DocSearch--active')
    if (open) {
      openedAt ||= location.href
      chosen = ''
      return
    }
    const again = chosen && chosen === location.href
    const moved = (openedAt && openedAt !== location.href) || again
    openedAt = ''
    chosen = ''
    const target = moved && location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (!target) return
    if (again) markLanded()
    requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }))
    // VitePress then gives focus back to the button that opened the search; on a phone the nav bar's is at the top of the page, so the page goes there.
    // The hit keeps the focus, as a link to a heading does, and the page stays on it.
    const refocus = (event: FocusEvent) => {
      if (!(event.target as Element).closest?.('.VPNavBarSearch, .VPLocalNav, .search-button')) return
      stop()
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1')
        target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true })
      }
      target.focus({ preventScroll: true })
      target.scrollIntoView({ block: 'start' })
    }
    const stop = () => removeEventListener('focusin', refocus, true)
    addEventListener('focusin', refocus, true)
    setTimeout(stop, 1000)
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] })
}

// The sidebar opens at its top, so on a page low in the list, such as an error page, it scrolls to show the current link.
function showSidebarLink(animate: boolean, frames = 30) {
  // VitePress opens the group of the current page a moment after the page shows; until then the link has no place.
  if (frames && document.querySelector('.VPSidebar .VPSidebarItem.collapsed.has-active')) {
    requestAnimationFrame(() => showSidebarLink(animate, frames - 1))
    return
  }
  const bar = document.querySelector<HTMLElement>('.VPSidebar')
  const link = bar?.querySelector<HTMLElement>('.VPSidebarItem.is-link.is-active > .item')
  if (!bar || !link || bar.scrollHeight <= bar.clientHeight) return
  const box = bar.getBoundingClientRect()
  // The curtain under the nav bar, or the phone's Search and Close row, covers the top of the list.
  const covers = [...bar.querySelectorAll('.curtain, .sidebar-top')].map((cover) => cover.getBoundingClientRect().bottom)
  const top = Math.max(box.top, ...covers)
  const at = link.getBoundingClientRect()
  if (at.top >= top + 8 && at.bottom <= box.bottom - 8) return
  // A third of the way down, so the group heading above the link shows too.
  const aim = Math.min(bar.scrollTop + at.top - top - (box.bottom - top) / 3, bar.scrollHeight - bar.clientHeight)
  // Then up to the nearest whole item or group heading, so the list does not start with the cut-off end of one.
  const starts = [...bar.querySelectorAll<HTMLElement>('.VPSidebarItem > .item')]
    .filter((item) => item.offsetParent)
    .map((item) => bar.scrollTop + item.getBoundingClientRect().top - top)
    .filter((start) => start <= aim)
  bar.scrollTo({
    top: Math.max(0, ...starts),
    behavior: animate && matchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'auto',
  })
}

// On a phone medium-zoom enlarges a screenshot only to the screen width, which it already has.
// A tap there shows it at the size it was captured, to pan with a finger; a tap, Escape or Back closes it.
// A phone still cut from a full one opens the full one, at the part the reader tapped; a phone still of the page drawn narrow is near its real size already, so a tap leaves it.
const zoomable = '.main img:not(.blog-avatar, .blog-lead-image)'
let shotViewer: HTMLDialogElement | undefined
// While the screenshot's own history entry is the current one.
let shotEntry = false
let leavingShot = false
let pageState: unknown
let pageHref = ''
// A reader who has dragged one screenshot knows the rest pan too.
let hasPanned = false
// Where the viewer put the screenshot, so a scroll from anywhere else is the reader's drag.
let placedAt = ''

// A side with more of the screenshot past it fades out at the edge.
function showEdges(pan: HTMLElement) {
  const fade = (more: boolean) => (more ? '32px' : '0px')
  pan.style.setProperty('--fade-left', fade(pan.scrollLeft > 1))
  pan.style.setProperty('--fade-right', fade(pan.scrollLeft + pan.clientWidth < pan.scrollWidth - 1))
  pan.style.setProperty('--fade-top', fade(pan.scrollTop > 1))
  pan.style.setProperty('--fade-bottom', fade(pan.scrollTop + pan.clientHeight < pan.scrollHeight - 1))
}

function onPan(event: Event) {
  const pan = event.currentTarget as HTMLElement
  showEdges(pan)
  if (hasPanned || `${pan.scrollLeft},${pan.scrollTop}` === placedAt) return
  hasPanned = true
  shotViewer!.querySelector('.shot-viewer-hint')!.classList.add('is-done')
}

// A second tap before Back lands would leave the page too.
function leaveShot() {
  if (!shotEntry || leavingShot) return
  leavingShot = true
  history.back()
}

function openShot(event: MouseEvent) {
  const shot = event.target as HTMLImageElement
  if (innerWidth >= 640 || !shot.matches?.(zoomable)) return
  // Before medium-zoom, which listens on the image itself.
  event.stopPropagation()
  if (shot.hasAttribute('data-phone-view')) return
  const crop = shot.dataset.crop?.split(',').map((n) => Number(n) / 2)
  if (!crop && !shot.naturalWidth) return
  event.preventDefault()
  if (!shotViewer) {
    shotViewer = document.createElement('dialog')
    shotViewer.className = 'shot-viewer'
    shotViewer.innerHTML = '<button type="button" class="shot-viewer-close">Close</button><div class="shot-viewer-pan" tabindex="-1" autofocus></div><p class="shot-viewer-hint">Drag to see the whole screen</p>'
    // A drag pans and sends no click, so any click is a request to close.
    shotViewer.addEventListener('click', leaveShot)
    shotViewer.addEventListener('cancel', (e) => {
      e.preventDefault()
      leaveShot()
    })
    // Android Back, or a repeated Escape, can close the dialog with no cancel to stop; its history entry goes too.
    shotViewer.addEventListener('close', leaveShot)
    shotViewer.querySelector('.shot-viewer-pan')!.addEventListener('scroll', onPan, { passive: true })
    document.body.append(shotViewer)
  }
  const pan = shotViewer.querySelector<HTMLElement>('.shot-viewer-pan')!
  // A new img each time, so the last screenshot never shows while this one loads.
  const big = new Image()
  pan.replaceChildren(big)
  big.alt = shot.alt
  // The capture kit records at 2 pixels to the point, so half the file width is the screen at its real size.
  if (crop) {
    const [x, y, w, h] = crop
    big.src = shot.src
    big.style.width = `${Number(shot.getAttribute('width')) / 2}px`
    big.style.height = `${Number(shot.getAttribute('height')) / 2}px`
    // The crop on screen is loaded already, so the part the reader tapped shows while the rest loads.
    big.style.background = `url("${shot.currentSrc}") ${x}px ${y}px / ${w}px ${h}px no-repeat`
  } else {
    big.src = shot.currentSrc || shot.src
    big.style.width = `${Math.min(shot.naturalWidth, Math.max(shot.clientWidth * 2, shot.naturalWidth / 2))}px`
  }
  shotViewer.setAttribute('aria-label', shot.alt || 'Screenshot')
  shotViewer.showModal()
  // The crop sits in the middle of the screen under the Close button, or from its top left when it is bigger than that.
  const start = (at: number, size: number, screen: number) => (size < screen ? at + size / 2 - screen / 2 : at)
  const below = parseFloat(getComputedStyle(pan).paddingTop)
  pan.scrollTo(crop ? start(crop[0], crop[2], pan.clientWidth) : 0, crop ? start(crop[1], crop[3], pan.clientHeight - below) : 0)
  placedAt = `${pan.scrollLeft},${pan.scrollTop}`
  showEdges(pan)
  const pans = pan.scrollWidth > pan.clientWidth || pan.scrollHeight > pan.clientHeight
  shotViewer.querySelector('.shot-viewer-hint')!.classList.toggle('is-done', hasPanned || !pans)
  // An entry of its own, so the Back gesture closes the screenshot and not the page.
  // The router skips an entry with no state, on Back and on a later Forward; with one it would reload the page at the top.
  pageState = history.state
  pageHref = location.href
  history.replaceState(null, '')
  history.pushState(null, '')
  shotEntry = true
  leavingShot = false
}

// Any move off the screenshot's entry is a Back from it, as the entry is the newest.
function closeShot() {
  if (!shotEntry) return
  shotEntry = false
  leavingShot = false
  if (shotViewer?.open) shotViewer.close()
  // The page's entry gets its state back, with where the reader is now, for a later Back or Forward to it.
  if (location.href === pageHref) history.replaceState({ ...(pageState as object), scrollPosition: scrollY }, '')
}

// The step player is its own chunk: it loads on a page with an animated moment and starts again when the page changes.
let moments: Element[] = []
let stopMoments: (() => void) | undefined

function playMoments() {
  const found = [...document.querySelectorAll('[data-moment][data-mode="animated"]')]
  // Content updates fire more than once per page; the same moments keep playing.
  if (found.length === moments.length && found.every((moment, i) => moment === moments[i])) return
  stopMoments?.()
  stopMoments = undefined
  moments = found
  if (!found.length) return
  // A chunk gone after a deploy leaves each moment on its end state, which the markup already shows.
  import('../../../shared/components/moment/player.js')
    .then(({ startMoments }) => {
      if (moments === found) stopMoments = startMoments()
    })
    .catch(() => {})
}

// The tables of moved anchors load when an address has a #fragment; no other address can be in them.
async function movedAnchor(href: string) {
  if (!href.includes('#')) return undefined
  return (await import('./anchors')).movedAnchors[href]
}

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'doc-before': () => h(VersionBanner),
    'doc-footer-before': () => [h(CopyMarkdown), h(EmailPage)],
    'not-found': () => h(NotFound),
    'layout-bottom': () => h(LayoutFooter),
    // Inside the title link, so the stamp takes the name's colour, on hover too.
    'nav-bar-title-before': () => h(Mark, { size: 15, class: 'nav-mark' }),
    'layout-top': () => h(LocalNavSearch),
    'sidebar-nav-before': () => h(SidebarTop),
    'nav-screen-content-after': () => h(NavScreenPages),
  }),
  setup() {
    const route = useRoute()
    // index.css opens the current page's sidebar group until this point, when VitePress opens it.
    onMounted(() => document.documentElement.classList.add('app-ready'))
    onMounted(() => {
      if (!location.hash) return
      const start = location.href
      // The chunk can arrive late; a reader who has moved on must not be sent back.
      movedAnchor(location.pathname + location.hash).then((to) => to && location.href === start && location.replace(to))
    })
    // Stop watching the last page's clips, so they can be freed.
    onContentUpdated(() => clipsInView?.disconnect())
    onContentUpdated(() => inBrowser && playMoments())
    onContentUpdated(watchScrollBoxes)
    onMounted(() => document.addEventListener('click', openClip))
    onMounted(() => {
      addEventListener('beforeprint', preparePrint)
      addEventListener('afterprint', () => afterPrint?.())
    })
    onMounted(keepSearchHit)
    onMounted(searchScreens)
    onMounted(() => {
      markLanded()
      // A hash typed in the address bar changes the page without the router; an old one goes to its new heading first.
      addEventListener('hashchange', async () => {
        const start = location.href
        const to = await movedAnchor(location.pathname + location.hash)
        // A reader who moved on while the chunk loaded stays where they are.
        if (to && location.href !== start) return
        if (to) location.replace(to)
        else markLanded()
      })
    })
    onMounted(() => {
      addEventListener('click', openShot, { capture: true })
      addEventListener('popstate', closeShot)
    })
    onMounted(() => nextTick(() => requestAnimationFrame(() => showSidebarLink(false))))
    watch(
      () => route.path,
      () => nextTick(() => requestAnimationFrame(() => showSidebarLink(true))),
    )
    watch(
      () => route.path,
      () => nextTick(() => {
        if (inBrowser)
          mediumZoom(zoomable, { background: "var(--vp-c-bg)" })
      }),
      { immediate: true },
    )
  },
  
  enhanceApp({ app, router }) {
    // After every navigation, also one to the same address, which changes no route value: the reader can pick the same hit again.
    router.onAfterRouteChange = () => {
      if (inBrowser) nextTick(() => requestAnimationFrame(() => markLanded()))
    }

    // A link inside the site changes the page without a reload, so onMounted never sees it.
    router.onBeforeRouteChange = async (href) => {
      const to = await movedAnchor(href)
      // The first load must render the page the server sent, or hydration wipes it; onMounted then reloads at the new address.
      if (!to || !router.route.component) return
      router.go(to)
      return false
    }

    // The blog's markdown plugin puts these around a blog page by its path.
    // Each page type loads its own components, so a docs page carries none of the blog's or the home page's.
    app.component('BlogIndex', defineAsyncComponent(() => import('./components/blog/BlogIndex.vue')))
    app.component('BlogPostHeader', defineAsyncComponent(() => import('./components/blog/BlogPostHeader.vue')))
    app.component('BlogPostFooter', defineAsyncComponent(() => import('./components/blog/BlogPostFooter.vue')))
    app.component('BlogAuthor', defineAsyncComponent(() => import('./components/blog/BlogAuthor.vue')))
    app.component('BlogTopic', defineAsyncComponent(() => import('./components/blog/BlogTopic.vue')))
    app.component('Term', Term)
    app.component('SearchDocs', defineAsyncComponent(() => import('./components/SearchDocs.vue')))
    app.component('HomeTimeline', defineAsyncComponent(() => import('./components/HomeTimeline.vue')))
    app.component('HomeFooter', defineAsyncComponent(() => import('./components/HomeFooter.vue')))
    app.component('WhatsNewList', defineAsyncComponent(() => import('./components/WhatsNewList.vue')))
    enhanceAppWithTabs(app)
  },
} satisfies Theme
