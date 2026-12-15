<script setup lang="ts">
import { useData } from 'vitepress'

// Shows a page's own version notes above its title, from `unreleased` and `changes` in its frontmatter.
const { frontmatter, theme } = useData()
</script>

<template>
  <p v-if="frontmatter.unreleased" class="version-banner">
    Not released yet. Planned for version {{ theme.versions.join(' and version ') }}.
    <a href="/docs/versions">Versions</a>
  </p>
  <p v-for="change in frontmatter.changes" :key="change.text" class="version-note">
    <strong>Version {{ change.v }}:</strong> {{ change.text }}
  </p>
</template>
