<script setup lang="ts">
import { withBase } from 'vitepress'
import type { Post } from '../../composables/posts.data'
import useAuthors from '../../composables/useAuthors'
import PostAuthor from './PostAuthor.vue'

const props = withDefaults(defineProps<{
  post: Post
  level?: 2 | 3
  showAuthor?: boolean
}>(), { level: 2, showAuthor: true })

const { findByName } = useAuthors()
const author = props.showAuthor ? findByName(props.post.author) : undefined
</script>

<template>
  <article class="blog-entry">
    <component :is="`h${level}`" class="blog-entry-title">
      <a :href="withBase(post.url)">{{ post.title }}</a>
    </component>
    <p class="blog-meta">
      <time :datetime="post.date.iso">{{ post.date.text }}</time>
      <span aria-hidden="true">·</span>
      <span>{{ post.category }}</span>
    </p>
    <p v-if="post.data.description" class="blog-entry-desc">
      {{ post.data.description }}
    </p>
    <PostAuthor v-if="author" :author="author" />
  </article>
</template>
