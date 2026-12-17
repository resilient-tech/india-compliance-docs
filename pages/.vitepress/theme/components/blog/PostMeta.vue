<script setup lang="ts">
import type { Post } from '../../composables/blog.data'
import TopicChips from './TopicChips.vue'

withDefaults(defineProps<{ post: Post, hideTopic?: string }>(), { hideTopic: '' })
</script>

<!-- The reading time stays on one line with the newest date, so it never wraps alone; the topics follow. -->
<template>
  <div class="blog-meta">
    <span class="blog-meta-when">
      <time :datetime="post.date.iso">{{ post.date.text }}</time>
      <template v-if="!post.updated"> · {{ post.minutes }} min read</template>
    </span>
    <span v-if="post.updated" class="blog-meta-when">
      Updated <time :datetime="post.updated.iso">{{ post.updated.text }}</time> · {{ post.minutes }} min read
    </span>
    <TopicChips :topics="post.topics.filter((t) => t !== hideTopic)" />
  </div>
</template>
