<script setup lang="ts">
import { useData } from 'vitepress'

// Shows the `unreleased` note above a page's title; `changes` go only to the Versions page, so the page text says them in place.
const { frontmatter, theme } = useData()
</script>

<template>
  <p v-if="frontmatter.unreleased" class="version-banner">
    Not released yet. Planned for version {{ theme.versions.join(' and version ') }}.
    <a href="/docs/versions">Versions</a>
  </p>
</template>
