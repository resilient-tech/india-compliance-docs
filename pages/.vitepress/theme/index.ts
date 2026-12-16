import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme';
import { inBrowser, onContentUpdated, useRoute } from 'vitepress';
import mediumZoom from "medium-zoom";
import { h, nextTick, onMounted, watch } from 'vue';
import { anu } from 'anu-vue';
import Posts from './components/blog/Posts.vue';
import Post from './components/blog/Post.vue';
import PostDetail from './components/blog/PostDetail.vue';
import PostIcon from './components/blog/PostIcon.vue';
import PostAuthor from './components/blog/PostAuthor.vue';
import AuthorDetail from './components/blog/AuthorDetail.vue';
import Step from './components/Step.vue'
import Steps from './components/Steps.vue'
import Term from './components/Term.vue'
import VersionBanner from './components/VersionBanner.vue'
import { enhanceAppWithTabs } from 'vitepress-plugin-tabs/client'

import './index.css';
import './blocks.css';
import 'uno.css';

// An old link keeps its #fragment; send it to the heading that holds the content now.
const reports = '/docs/gst-reports/miscellaneous_reports'
const gstr3b = '/docs/gst-reports/gstr3b'
const claimPeriod = '/docs/gst-reports/itc_claim_period'
const setup = '/docs/configuration/gst_setup'
const picks = '/docs/configuration/how_gst_is_applied'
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
}

// Clips play only while on screen, and stay still for readers who ask for less motion.
let clipsInView: IntersectionObserver | undefined
let motionOk: MediaQueryList | undefined

function playClipsInView() {
  const clips = [...document.querySelectorAll<HTMLVideoElement>('.vp-doc video')]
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

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, { 'doc-before': () => h(VersionBanner) }),
  setup() {
    const route = useRoute()
    onMounted(() => {
      const to = movedAnchors[location.pathname + location.hash]
      if (to) location.replace(to)
    })
    onContentUpdated(playClipsInView)
    watch(
      () => route.path,
      () => nextTick(() => {
        if (inBrowser)
          mediumZoom(".main img", { background: "var(--vp-c-bg)" })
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

    app.use(anu, {
      registerComponents: true,
    })
    
    app.component('Posts', Posts)
    app.component('Post', Post)
    app.component('PostDetail', PostDetail)
    app.component('PostIcon', PostIcon)
    app.component('PostAuthor', PostAuthor)
    app.component('AuthorDetail', AuthorDetail)
    app.component('Step', Step)
    app.component('Steps', Steps)
    app.component('Term', Term)
    enhanceAppWithTabs(app)
  },
} satisfies Theme
