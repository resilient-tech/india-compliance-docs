<script setup lang="ts">
import type { Author } from '../../composables/blog.data'

withDefaults(defineProps<{ author: Author, iconOnly?: boolean }>(), { iconOnly: false })

// 24 by 24 outlines with one stroke; Lucide no longer ships the GitHub, LinkedIn and X logos, so those stay as they were.
const icons: Record<string, string> = {
  github: 'M9 19c-5 1.5-5-2.5-7-3m14 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3.1-.4 6.4-1.5 6.4-7A5.4 5.4 0 0 0 20 4.8 5.1 5.1 0 0 0 19.9 1S18.7.7 16 2.5a13.4 13.4 0 0 0-7 0C6.3.7 5.1 1 5.1 1A5.1 5.1 0 0 0 5 4.8a5.4 5.4 0 0 0-1.5 3.8c0 5.4 3.3 6.6 6.4 7A3.4 3.4 0 0 0 9 18.1V22',
  linkedin: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  x: 'M4 4l11.7 16H20L8.3 4zM4 20l6.8-6.8m2.4-2.4L20 4',
  // Lucide globe.
  website: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20',
}
</script>

<template>
  <ul v-if="author.links.length" class="blog-author-links" :class="{ 'blog-author-links-icons': iconOnly }">
    <li v-for="link in author.links" :key="link.kind">
      <a :href="link.url" target="_blank" rel="noopener" :aria-label="`${author.name} on ${link.label}`">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path :d="icons[link.kind]" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <span v-if="!iconOnly">{{ link.label }}</span>
      </a>
    </li>
  </ul>
</template>
