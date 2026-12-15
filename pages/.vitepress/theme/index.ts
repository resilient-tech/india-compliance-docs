import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme';
import { inBrowser, useRoute } from 'vitepress';
import mediumZoom from "medium-zoom";
import { nextTick, onMounted, watch } from 'vue';
import type { App } from 'vue';
import { anu } from 'anu-vue';
import Posts from './components/blog/Posts.vue';
import Post from './components/blog/Post.vue';
import PostDetail from './components/blog/PostDetail.vue';
import PostIcon from './components/blog/PostIcon.vue';
import PostAuthor from './components/blog/PostAuthor.vue';
import AuthorDetail from './components/blog/AuthorDetail.vue';
import Step from './components/Step.vue'
import Steps from './components/Steps.vue'

import './index.css';
import 'uno.css';

// An old link keeps its #fragment; send it to the heading that holds the content now.
const reports = '/docs/gst-reports/miscellaneous_reports'
const movedAnchors: Record<string, string> = {
  '/docs/gst-reports/gstr3b#gst-balance-report': `${reports}#gst-balance-report`,
  // The old GST Reports page held 3 reports; its redirect lands on GSTR-3B.
  '/docs/gst-reports/gstr3b#gstr-1-report': '/docs/gst-reports/gstr1',
  '/docs/gst-reports/gstr3b#gstr3b-report': '/docs/gst-reports/gstr3b#gstr-3b-report',
  // Version 16 links to the reports by their new names; the headings still say Beta.
  [`${reports}#gst-sales-register-report`]: `${reports}#gst-sales-register-beta-report`,
  [`${reports}#gst-purchase-register-report`]: `${reports}#gst-purchase-register-beta-report`,
}

export default {
  ...DefaultTheme,
  setup() {
    const route = useRoute()
    onMounted(() => {
      const to = movedAnchors[location.pathname + location.hash]
      if (to) location.replace(to)
    })
    watch(
      () => route.path,
      () => nextTick(() => {
        if (inBrowser)
          mediumZoom(".main img", { background: "var(--vp-c-bg)" })
      }),
      { immediate: true },
    )
  },
  
  enhanceApp({ app }: { app: App }) {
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
  },
} satisfies Theme
