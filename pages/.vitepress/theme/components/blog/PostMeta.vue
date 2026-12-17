<script setup lang="ts">
import type { Post } from '../../composables/blog.data'
import TopicChips from './TopicChips.vue'

defineProps<{ post: Post }>()
</script>

<!-- Published date, then the topics, then the reading time; an update shows beside the date it changes. -->
<template>
  <div class="blog-meta">
    <time :datetime="post.date.iso">{{ post.date.text }}</time>
    <template v-if="post.updated">
      <span aria-hidden="true">·</span>
      <span>Updated <time :datetime="post.updated.iso">{{ post.updated.text }}</time></span>
    </template>
    <span aria-hidden="true">·</span>
    <TopicChips :topics="post.topics" />
    <span aria-hidden="true">·</span>
    <span>{{ post.minutes }} min read</span>
  </div>
</template>
