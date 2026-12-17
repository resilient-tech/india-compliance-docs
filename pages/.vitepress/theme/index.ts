import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme';
import { inBrowser, onContentUpdated, useRoute } from 'vitepress';
import mediumZoom from "medium-zoom";
import { h, nextTick, onMounted, watch } from 'vue';
import BlogAuthor from './components/blog/BlogAuthor.vue'
import BlogIndex from './components/blog/BlogIndex.vue'
import BlogPostFooter from './components/blog/BlogPostFooter.vue'
import BlogPostHeader from './components/blog/BlogPostHeader.vue'
import BlogTopic from './components/blog/BlogTopic.vue'
import CopyMarkdown from './components/CopyMarkdown.vue'
import Term from './components/Term.vue'
import VersionBanner from './components/VersionBanner.vue'
import { enhanceAppWithTabs } from 'vitepress-plugin-tabs/client'

import './index.css';
import './blocks.css';
import './blog.css';
import './vitepress2.css';
import './print.css';

// An old link keeps its #fragment; send it to the heading that holds the content now.
const reports = '/docs/gst-reports/miscellaneous_reports'
const gstr3b = '/docs/gst-reports/gstr3b'
const claimPeriod = '/docs/gst-reports/itc_claim_period'
const setup = '/docs/configuration/gst_setup'
const picks = '/docs/configuration/how_gst_is_applied'
const faqs = '/docs/ewaybill-and-einvoice/faqs'
const eInvoice = '/docs/ewaybill-and-einvoice/generating_e_invoice'
const eSettings = '/docs/ewaybill-and-einvoice/gst_settings'
const movedAnchors: Record<string, string> = {
  '/docs/gst-reports/gstr3b#gst-balance-report': `${reports}#gst-balance-report`,
  // The old GST Reports page held 3 reports; its redirect lands on GSTR-3B.
  '/docs/gst-reports/gstr3b#gstr-1-report': '/docs/gst-reports/gstr1',
  '/docs/gst-reports/gstr3b#gstr3b-report': '/docs/gst-reports/gstr3b#gstr-3b-report',
  // ITC claim period moved to its own page.
  [`${gstr3b}#itc-claim-period`]: claimPeriod,
  [`${gstr3b}#how-india-compliance-sets-itc-claim-period`]: `${claimPeriod}#how-india-compliance-sets-itc-claim-period`,
  [`${gstr3b}#document-creation`]: `${claimPeriod}#how-india-compliance-sets-itc-claim-period`,
  [`${gstr3b}#ims`]: `${claimPeriod}#how-india-compliance-sets-itc-claim-period`,
  [`${gstr3b}#validation-rules`]: `${claimPeriod}#how-india-compliance-sets-itc-claim-period`,
  [`${gstr3b}#example-scenario`]: `${claimPeriod}#quarterly-purchase-invoice-with-itc-deferred-to-next-month`,
  [`${gstr3b}#quarterly-purchase-invoice-with-itc-deferred-to-next-month`]: `${claimPeriod}#quarterly-purchase-invoice-with-itc-deferred-to-next-month`,
  [`${gstr3b}#rcm-in-gstr-3b`]: `${claimPeriod}#rcm-purchase-invoice-with-itc-claimed-in-a-different-month`,
  [`${gstr3b}#rcm-purchase-invoice-with-itc-claimed-in-a-different-month`]: `${claimPeriod}#rcm-purchase-invoice-with-itc-claimed-in-a-different-month`,
  [`${gstr3b}#behavior-in-reports`]: `${gstr3b}#where-each-figure-comes-from`,
  // Version 15 links to the registers by their Beta names.
  [`${reports}#gst-sales-register-beta-report`]: `${reports}#gst-sales-register-report`,
  [`${reports}#gst-purchase-register-beta-report`]: `${reports}#gst-purchase-register-report`,
  [`${reports}#export-json-data`]: `${reports}#gst-job-work-stock-movement-report`,
  // GSTR-1's old export and upload headings, now one filing flow.
  '/docs/gst-reports/gstr1#compare-export-and-file': '/docs/gst-reports/gstr1#file-gstr-1',
  '/docs/gst-reports/gstr1#upload-gstr-1-data': '/docs/gst-reports/gstr1#file-gstr-1',
  // GST setup keeps the steps; what India Compliance creates moved to its own page.
  [`${setup}#gst-accounts`]: `${picks}#gst-accounts`,
  [`${setup}#tax-templates`]: `${picks}#tax-templates`,
  [`${setup}#item-tax-templates`]: `${picks}#item-tax-templates`,
  // Headings of the page before its rewrite.
  [`${setup}#setting-up`]: `${setup}#print-format`,
  [`${setup}#update-company-and-masters`]: `${setup}#company-gstin-and-address`,
  // FAQs that moved to the page that owns the answer.
  [`${faqs}#e-invoice-and-e-waybill-both-are-applicable-to-us-how-do-these-settings-interact-with-each-other`]: `${eSettings}#additional-api-specific-settings`,
  [`${faqs}#what-should-we-do-if-the-validity-of-e-invoice-has-expired-and-still-we-would-like-to-cancel-it`]: `${eInvoice}#cancel-after-24-hours`,
  [`${faqs}#we-cancelled-the-e-invoice-on-the-portal-how-do-we-update-erpnext`]: `${eInvoice}#cancelled-on-the-portal`,
  [`${faqs}#can-we-generate-e-invoice-for-an-invoice-that-contains-only-nil-rated-or-exempted-items`]: `${eSettings}#nil-exempt-and-non-gst-items`,
}

// Clips play only while on screen, and stay still for readers who ask for less motion.
let clipsInView: IntersectionObserver | undefined
let motionOk: MediaQueryList | undefined

function playClipsInView() {
  // The lead clip waits for its play button.
  const clips = [...document.querySelectorAll<HTMLVideoElement>('.vp-doc video:not(.clip-lead > video)')]
  const motion = (motionOk ??= matchMedia('(prefers-reduced-motion: no-preference)'))
  // Stop watching the last page's clips, so they can be freed.
  clipsInView?.disconnect()
  clipsInView = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const clip = target as HTMLVideoElement
      isIntersecting && motion.matches ? clip.play().catch(() => {}) : clip.pause()
    }
  }, { threshold: 0.5 })
  clips.forEach((clip) => clipsInView!.observe(clip))
  motion.onchange = () => motion.matches || clips.forEach((clip) => clip.pause())
}

// The play button opens the lead clip in place and plays it; the tap is the request, so it plays with less motion too.
function openLeadClip(event: MouseEvent) {
  const button = (event.target as Element).closest?.('.clip-lead > .clip-play')
  if (!button) return
  const figure = button.parentElement!
  const clip = figure.querySelector('video')!
  figure.classList.add('is-open')
  clip.controls = true
  // A reader who asked for less motion sees the clip once, not on a loop.
  clip.loop = motionOk?.matches ?? true
  clip.focus({ preventScroll: true })
  clip.play().catch(() => {})
  // From now on it pauses off screen like the other clips; with less motion the observer would stop it at once.
  if (clip.loop) clipsInView?.observe(clip)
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
  new MutationObserver(() => {
    const open = document.body.classList.contains('DocSearch--active')
    if (open) {
      openedAt ||= location.href
      return
    }
    const moved = openedAt && openedAt !== location.href
    openedAt = ''
    const target = moved && location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (!target) return
    requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }))
    // VitePress then gives focus back to the search button; on a phone the button is at the top of the page, so the page goes there.
    // The hit keeps the focus, as a link to a heading does, and the page stays on it.
    const refocus = (event: FocusEvent) => {
      if (!(event.target as Element).closest?.('.VPNavBarSearch')) return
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

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'doc-before': () => h(VersionBanner),
    'doc-footer-before': () => h(CopyMarkdown),
  }),
  setup() {
    const route = useRoute()
    onMounted(() => {
      const to = movedAnchors[location.pathname + location.hash]
      if (to) location.replace(to)
    })
    onContentUpdated(playClipsInView)
    onMounted(() => document.addEventListener('click', openLeadClip))
    onMounted(() => {
      addEventListener('beforeprint', preparePrint)
      addEventListener('afterprint', () => afterPrint?.())
    })
    onMounted(keepSearchHit)
    watch(
      () => route.path,
      () => nextTick(() => {
        if (inBrowser)
          mediumZoom(".main img:not(.blog-avatar, .blog-lead-image)", { background: "var(--vp-c-bg)" })
      }),
      { immediate: true },
    )
  },
  
  enhanceApp({ app, router }) {
    // A link inside the site changes the page without a reload, so onMounted never sees it.
    router.onBeforeRouteChange = (href) => {
      const to = movedAnchors[href]
      if (!to) return
      router.go(to)
      return false
    }

    // The blog's markdown plugin puts these around a blog page by its path.
    app.component('BlogIndex', BlogIndex)
    app.component('BlogPostHeader', BlogPostHeader)
    app.component('BlogPostFooter', BlogPostFooter)
    app.component('BlogAuthor', BlogAuthor)
    app.component('BlogTopic', BlogTopic)
    app.component('Term', Term)
    enhanceAppWithTabs(app)
  },
} satisfies Theme
