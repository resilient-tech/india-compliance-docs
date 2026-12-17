<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { useBlog } from '../../composables/useBlog'
import PostRow from './PostRow.vue'
import TopicFilter from './TopicFilter.vue'

const { topic, postsOn } = useBlog()
const posts = computed(() => (topic.value ? postsOn(topic.value.slug) : []))
</script>

<template>
  <div v-if="topic" class="blog-list-page-body">
    <header class="blog-header">
      <nav class="blog-crumb" aria-label="Breadcrumb">
        <a :href="withBase('/blog/')">Blog</a>
      </nav>
      <h1>{{ topic.label }}</h1>
      <p class="blog-lede">{{ topic.description }}</p>
    </header>

    <TopicFilter :current="topic.slug" />

    <ol class="blog-rows blog-rows-flat">
      <PostRow v-for="post in posts" :key="post.slug" :post="post" :level="2" full-date />
    </ol>
  </div>
</template>
