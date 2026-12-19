<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import SiteFooter from '../../../shared/components/SiteFooter.vue'
import { FOOTER } from '../links.mjs'
import NotFound from './NotFound.vue'
import SiteHeader from './SiteHeader.vue'

const { page, frontmatter } = useData()
const layout = computed(() => (page.value.isNotFound ? 'not-found' : frontmatter.value.layout || 'page'))
// YAML reads 2023-06-18 as a date; a page's data may carry it as a string.
const updated = computed(() => frontmatter.value.updated && new Date(frontmatter.value.updated))
const day = (date: Date) => date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
</script>

<template>
  <a class="skip-link" href="#main">Skip to content</a>
  <SiteHeader />
  <main id="main" :class="`layout-${layout}`">
    <NotFound v-if="layout === 'not-found'" />
    <article v-else-if="layout === 'legal'" class="legal wrap">
      <header class="legal-head">
        <h1>{{ frontmatter.title }}</h1>
        <p v-if="updated">Last updated <time :datetime="updated.toISOString().slice(0, 10)">{{ day(updated) }}</time></p>
      </header>
      <Content />
    </article>
    <Content v-else />
  </main>
  <SiteFooter :groups="FOOTER" />
</template>
