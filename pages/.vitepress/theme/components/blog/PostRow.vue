<script setup lang="ts">
import { withBase } from 'vitepress'
import type { Post } from '../../composables/blog.data'
import { useBlog } from '../../composables/useBlog'
import TopicChips from './TopicChips.vue'

withDefaults(defineProps<{ post: Post, level?: 2 | 3, fullDate?: boolean, hideTopic?: string }>(), {
  level: 3,
  fullDate: false,
  hideTopic: '',
})
const { blog } = useBlog()
</script>

<!-- The title link covers the whole row; the topic links sit above it. -->
<template>
  <li class="blog-row" :class="{ 'blog-row-full': fullDate }">
    <time class="blog-row-date" :datetime="post.date.iso">{{ fullDate ? post.date.text : post.date.day }}</time>
    <div class="blog-row-body">
      <component :is="`h${level}`" class="blog-row-title">
        <a :href="withBase(post.url)">{{ post.title }}</a>
      </component>
      <p class="blog-row-desc">{{ post.description }}</p>
      <div class="blog-row-meta">
        <span>{{ post.authors.map((slug) => blog.authors[slug].name).join(', ') }}</span>
        <TopicChips :topics="post.topics.filter((t) => t !== hideTopic)" />
      </div>
    </div>
  </li>
</template>
