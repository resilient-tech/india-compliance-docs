<script setup lang="ts">
import { useLayout } from 'vitepress/theme-without-fonts'
import HomeFooter from './HomeFooter.vue'

// A docs page ends at its edit link, and the home page places this footer in its own content.
const { isHome, hasSidebar } = useLayout()
</script>

<template>
  <HomeFooter v-if="!isHome && !hasSidebar" />
</template>
