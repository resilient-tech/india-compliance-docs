<script setup lang="ts">
import { withBase } from 'vitepress'
import { useBlog } from '../../composables/useBlog'

defineProps<{ current?: string }>()
const { blog } = useBlog()
// Every topic a post carries, so each chip on a post has its filter here too.
const topics = Object.values(blog.topics).filter((topic) => topic.count > 0)
</script>

<template>
  <nav class="blog-filter" aria-label="Topics">
    <ul>
      <li>
        <a :href="withBase('/blog/')" :aria-current="current ? undefined : 'page'">All <span class="blog-filter-count">{{ blog.posts.length }}</span></a>
      </li>
      <li v-for="topic in topics" :key="topic.slug">
        <a :href="withBase(topic.url)" :aria-current="current === topic.slug ? 'page' : undefined">
          {{ topic.label }} <span class="blog-filter-count">{{ topic.count }}</span>
        </a>
      </li>
    </ul>
  </nav>
</template>
