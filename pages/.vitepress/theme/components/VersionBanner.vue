<script setup lang="ts">
import { useData } from 'vitepress'

// Shows above the title of a page whose frontmatter has `unreleased: true`.
const { frontmatter, theme } = useData()
</script>

<template>
  <p v-if="frontmatter.unreleased" class="version-banner">
    Not released yet. Planned for version {{ theme.versions.join(' and version ') }}.
    <a href="/docs/versions">Versions</a>
  </p>
</template>
