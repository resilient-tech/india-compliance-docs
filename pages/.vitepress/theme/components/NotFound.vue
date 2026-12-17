<script setup lang="ts">
import { useData } from 'vitepress'
import SearchDocs from './SearchDocs.vue'

const { theme } = useData()

// A reader who lands here often came from an old link to an error.
const pages = [
  { text: 'Introduction', link: '/docs/getting-started/introduction' },
  { text: 'GST errors on invoices', link: '/docs/miscellaneous/transaction_validations' },
  { text: 'e-Invoice and e-Waybill errors', link: '/docs/ewaybill-and-einvoice/troubleshooting' },
  { text: 'GST returns errors', link: '/docs/gst-reports/troubleshooting' },
]
</script>

<template>
  <div class="not-found">
    <h1 class="not-found-title">{{ theme.notFound?.title }}</h1>
    <p class="not-found-text">{{ theme.notFound?.quote }}</p>
    <SearchDocs />
    <ul class="not-found-pages">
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
  font-weight: 700;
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

.not-found-pages {
  margin: 32px 0 0;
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
