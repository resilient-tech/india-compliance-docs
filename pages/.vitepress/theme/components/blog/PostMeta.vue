<script setup lang="ts">
import type { Post } from '../../composables/blog.data'
import TopicChips from './TopicChips.vue'

withDefaults(defineProps<{ post: Post, hideTopic?: string }>(), { hideTopic: '' })
</script>

<!-- The dates and reading time stay on one line, so the reading time never wraps alone; the topics follow. -->
<template>
  <div class="blog-meta">
    <span class="blog-meta-when">
      <time :datetime="post.date.iso">{{ post.date.text }}</time>
      <template v-if="post.updated"> · Updated <time :datetime="post.updated.iso">{{ post.updated.text }}</time></template>
      · {{ post.minutes }} min read
    </span>
    <TopicChips :topics="post.topics.filter((t) => t !== hideTopic)" />
  </div>
</template>
