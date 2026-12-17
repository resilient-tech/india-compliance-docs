<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import usePosts from '../../composables/usePosts'
import useAuthors from '../../composables/useAuthors'
import PostAuthor from './PostAuthor.vue'

const { currentPost: post, olderPost, newerPost } = usePosts()
const { findByName } = useAuthors()
const author = computed(() => post.value && findByName(post.value.author))
</script>

<template>
  <article class="blog-post">
    <header v-if="post" class="blog-header">
      <h1>{{ post.title }}</h1>
      <p class="blog-meta">
        <span>{{ post.category }}</span>
        <span aria-hidden="true">·</span>
        <time :datetime="post.date.iso">{{ post.date.text }}</time>
        <span aria-hidden="true">·</span>
        <span>{{ post.minutes }} min read</span>
      </p>
      <p v-if="post.data.description" class="blog-lede">
        {{ post.data.description }}
      </p>
      <PostAuthor v-if="author" :author="author" :size="32" />
    </header>

    <slot />

    <footer class="blog-post-footer">
      <nav v-if="olderPost || newerPost" class="blog-pager" aria-label="More posts">
        <a v-if="olderPost" class="blog-pager-link older" :href="withBase(olderPost.url)">
          <span class="desc">Older post</span>
          <span class="title">{{ olderPost.title }}</span>
        </a>
        <a v-if="newerPost" class="blog-pager-link newer" :href="withBase(newerPost.url)">
          <span class="desc">Newer post</span>
          <span class="title">{{ newerPost.title }}</span>
        </a>
      </nav>
      <a class="blog-back" :href="withBase('/blog/')">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path d="M19 12H5m6 6-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        All posts
      </a>
    </footer>
  </article>
</template>
