<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { formatDate } from '../../dates.mjs'

// Replaces VitePress's line, which follows the browser's language; config.mjs swaps it in.
const { page, theme } = useData()
const date = computed(() => new Date(page.value.lastUpdated!))
</script>

<template>
  <p class="VPLastUpdated">
    <bdi>{{ theme.lastUpdated?.text || 'Last updated' }}:</bdi>
    <time :datetime="date.toISOString()">{{ formatDate(date, { timeZone: 'Asia/Kolkata' }) }}</time>
  </p>
</template>

<style scoped>
.VPLastUpdated {
  line-height: 1.7142857;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

@media (min-width: 40rem) {
  .VPLastUpdated {
    line-height: 2.2857143;
  }
}
</style>
