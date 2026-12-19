<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import SearchDocs from './SearchDocs.vue'
import { errorPages } from '../search'

const { theme } = useData()

// The words of the broken link go in the search, so "/docs/gst-reports/gstr_1_filing" searches for "gstr 1 filing".
// The page is built once for every missing path, so the words come from the address in the browser.
const query = ref('')
onMounted(() => {
  const segment = location.pathname.split('/').filter(Boolean).pop() ?? ''
  let words = segment
  try {
    words = decodeURIComponent(segment)
  } catch {
    // A broken escape such as "%E0" stays as it was typed.
  }
  words = words.replace(/\.html?$/i, '').replace(/[-_+.\s]+/g, ' ').trim().slice(0, 60)
  query.value = /[a-z]{2}/i.test(words) ? words : ''
})

// An old link often pointed at a page that has moved; these are the places most readers want.
const pages = [
  { text: 'Introduction', link: '/docs/getting-started/introduction' },
  { text: 'GST setup', link: '/docs/configuration/gst_setup' },
  { text: 'GSTR-1', link: '/docs/gst-reports/gstr1' },
  { text: "What's new", link: '/whats-new' },
]
</script>

<template>
  <div class="not-found">
    <h1 class="not-found-title">{{ theme.notFound?.title }}</h1>
    <p class="not-found-text">{{ theme.notFound?.quote }}</p>
    <SearchDocs :query="query" />
    <!-- A reader with an old link to an error often comes from a forum post, so the fixes come first. -->
    <p id="not-found-errors" class="not-found-group">Fix an error</p>
    <ul class="not-found-pages" aria-labelledby="not-found-errors">
      <li v-for="page in errorPages" :key="page.link">
        <a :href="page.link">{{ page.text }}</a>
      </li>
    </ul>
    <p id="not-found-start" class="not-found-group">Start here</p>
    <ul class="not-found-pages" aria-labelledby="not-found-start">
      <li v-for="page in pages" :key="page.link">
        <a :href="page.link">{{ page.text }}</a>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.not-found {
  max-width: 40rem;
  margin: 0 auto;
  padding: 48px 24px 96px;
}

@media (min-width: 768px) {
  .not-found {
    padding: 96px 32px 128px;
  }
}

.not-found-title {
  color: var(--vp-c-text-1);
  font-size: 28px;
  font-weight: 600;
  line-height: 36px;
  letter-spacing: -0.01em;
  text-wrap: balance;
}

@media (min-width: 768px) {
  .not-found-title {
    font-size: 36px;
    line-height: 44px;
  }
}

.not-found-text {
  margin: 12px 0 24px;
  color: var(--vp-c-text-2);
  font-size: 17px;
  line-height: 28px;
}

.not-found-group {
  margin: 32px 0 8px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
}

.not-found-pages {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--vp-c-divider);
}

.not-found-pages li {
  border-bottom: 1px solid var(--vp-c-divider);
}

.not-found-pages a {
  display: block;
  padding: 12px 0;
  color: var(--vp-c-brand-1);
  font-size: 17px;
  font-weight: 500;
  line-height: 24px;
  text-decoration: none;
}

.not-found-pages a:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}
</style>
