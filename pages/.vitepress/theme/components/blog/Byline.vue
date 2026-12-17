<script setup lang="ts">
import { withBase } from 'vitepress'
import type { Post } from '../../composables/blog.data'
import { useBlog } from '../../composables/useBlog'
import AuthorAvatar from './AuthorAvatar.vue'

defineProps<{ post: Post, eager?: boolean }>()
const { blog } = useBlog()
</script>

<template>
  <p class="blog-byline">
    <span v-for="slug in post.authors" :key="slug" class="blog-byline-author">
      <a class="blog-byline-link" :href="withBase(blog.authors[slug].url)">
        <AuthorAvatar :author="blog.authors[slug]" :size="28" :eager="eager" />
        <span class="blog-byline-name">{{ blog.authors[slug].name }}</span>
      </a>
      <span v-if="blog.authors[slug].role" class="blog-byline-role">{{ blog.authors[slug].role }}</span>
    </span>
  </p>
</template>
