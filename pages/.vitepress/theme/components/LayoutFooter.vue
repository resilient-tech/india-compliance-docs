<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useLayout } from 'vitepress/theme-without-fonts'

// A sidebar page never shows the footer, so its code loads only where the footer shows.
const HomeFooter = defineAsyncComponent(() => import('./HomeFooter.vue'))

// A docs page ends at its edit link, and the home page places this footer in its own content.
const { isHome, hasSidebar } = useLayout()
</script>

<template>
  <HomeFooter v-if="!isHome && !hasSidebar" />
</template>
