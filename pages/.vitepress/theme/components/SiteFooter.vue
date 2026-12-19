<script setup lang="ts">
import { useLayout } from 'vitepress/theme'
import HomeFooter from './HomeFooter.vue'

// A docs page ends at its edit link.
const { hasSidebar } = useLayout()
</script>

<template>
  <HomeFooter v-if="!hasSidebar" />
</template>
