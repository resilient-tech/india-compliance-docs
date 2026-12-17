<script setup lang="ts">
import { withBase } from 'vitepress'
import type { Author } from '../../composables/authors.data'

withDefaults(defineProps<{
  author: Author
  size?: number
}>(), { size: 24 })
</script>

<template>
  <a class="blog-author" :href="withBase(author.url)">
    <!-- Empty alt: the name right after it already says who this is. -->
    <img
      class="blog-avatar"
      :src="author.data.avatar"
      alt=""
      :width="size"
      :height="size"
      loading="lazy"
      decoding="async"
    >
    <span>{{ author.name }}</span>
  </a>
</template>
