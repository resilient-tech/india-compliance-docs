<script setup lang="ts">
import { useData } from 'vitepress'
import usePosts from '../../composables/usePosts'
import PostEntry from './PostEntry.vue'

const { frontmatter } = useData()
const { allPosts: posts } = usePosts()
</script>

<template>
  <div class="blog-index">
    <header class="blog-header">
      <h1>Blog</h1>
      <p v-if="frontmatter.description" class="blog-lede">
        {{ frontmatter.description }}
      </p>
    </header>

    <div v-if="posts.length" class="blog-list">
      <PostEntry v-for="post in posts" :key="post.url" :post="post" />
    </div>
    <p v-else class="blog-empty">
      No posts yet.
    </p>
  </div>
</template>
