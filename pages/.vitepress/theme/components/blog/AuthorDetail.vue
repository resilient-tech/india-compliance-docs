<script setup lang="ts">
import { computed } from 'vue'
import useAuthors from '../../composables/useAuthors'
import usePosts from '../../composables/usePosts'
import PostEntry from './PostEntry.vue'

const { currentAuthor: author } = useAuthors()
const { byAuthor } = usePosts()
const posts = computed(() => author.value ? byAuthor(author.value.name) : [])
</script>

<template>
  <div class="blog-author-page">
    <header v-if="author" class="blog-header blog-author-header">
      <img
        class="blog-avatar"
        :src="author.data.avatar"
        :alt="`Photo of ${author.name}`"
        width="64"
        height="64"
        loading="lazy"
        decoding="async"
      >
      <h1>{{ author.name }}</h1>
    </header>

    <div class="blog-author-bio">
      <slot />
    </div>

    <section v-if="author" aria-labelledby="posts-by-author">
      <h2 id="posts-by-author">
        Posts by {{ author.name }}
      </h2>
      <div v-if="posts.length" class="blog-list">
        <PostEntry v-for="post in posts" :key="post.url" :post="post" :level="3" :show-author="false" />
      </div>
      <p v-else class="blog-empty">
        No posts yet.
      </p>
    </section>
  </div>
</template>
