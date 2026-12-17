<script setup lang="ts">
import { withBase } from 'vitepress'
import type { Post } from '../../composables/blog.data'
import TopicChips from './TopicChips.vue'

withDefaults(defineProps<{ post: Post, level?: 2 | 3, fullDate?: boolean }>(), { level: 3, fullDate: false })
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
      <TopicChips :topics="post.topics" />
    </div>
  </li>
</template>
