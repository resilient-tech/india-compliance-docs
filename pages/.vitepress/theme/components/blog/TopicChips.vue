<script setup lang="ts">
import { withBase } from 'vitepress'
import { useBlog } from '../../composables/useBlog'

defineProps<{ topics: string[] }>()
const { blog } = useBlog()
</script>

<template>
  <ul v-if="topics.length" class="blog-chips">
    <li v-for="slug in topics" :key="slug">
      <a class="blog-chip" :href="withBase(blog.topics[slug].url)">{{ blog.topics[slug].label }}</a>
    </li>
  </ul>
</template>
