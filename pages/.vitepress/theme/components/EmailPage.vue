<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

// Beside the GitHub edit link, for the many readers who have no GitHub account.
const { page, theme, frontmatter } = useData()
const shown = computed(() => theme.value.editLink && frontmatter.value.editLink !== false)
// The mail names the page, so we know which one the reader means.
const href = computed(() => {
  const url = `https://docs.indiacompliance.app/${page.value.relativePath.replace(/(index)?\.md$/, '')}`
  return `mailto:hello@indiacompliance.app?subject=${encodeURIComponent(`Docs: ${page.value.title}`)}&body=${encodeURIComponent(`${url}\n\n`)}`
})
</script>

<template>
  <p v-if="shown" class="email-page">
    <a :href="href">Email us about this page</a>
  </p>
</template>

<style scoped>
/* 8px from the copy button above and the edit link below, so a thumb picks one of the three. */
.email-page {
  margin: 8px 0;
  font-size: 0.875rem;
  line-height: 2.2857;
}

.email-page a {
  display: inline-flex;
  align-items: center;
  font-weight: 500;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  transition: color 0.25s;
}

.email-page a:hover {
  color: var(--vp-c-brand-2);
}

.email-page a::before {
  content: "";
  width: 14px;
  height: 14px;
  margin-inline-end: 8px;
  background-color: currentcolor;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='2' y='4' width='20' height='16' rx='2'/%3E%3Cpath d='m22 7-10 6L2 7'/%3E%3C/svg%3E") center / contain no-repeat;
}
</style>
