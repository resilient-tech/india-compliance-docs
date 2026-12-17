<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { useBlog } from '../../composables/useBlog'
import AuthorAvatar from './AuthorAvatar.vue'
import AuthorLinks from './AuthorLinks.vue'
import PostRow from './PostRow.vue'

const { author, postsBy } = useBlog()
const posts = computed(() => (author.value ? postsBy(author.value.slug) : []))
const heading = computed(() => {
  const [newest, oldest] = [posts.value[0]?.date.year, posts.value.at(-1)?.date.year]
  if (posts.value.length === 1) return '1 post'
  return `${posts.value.length} posts, ${oldest === newest ? newest : `${oldest} to ${newest}`}`
})
</script>

<template>
  <div v-if="author" class="blog-list-page-body">
    <nav class="blog-crumb" aria-label="Breadcrumb">
      <a :href="withBase('/blog/')">Blog</a>
    </nav>
    <header class="blog-author-header">
      <AuthorAvatar :author="author" :size="72" eager />
      <div class="blog-author-header-body">
        <h1>{{ author.name }}</h1>
        <p v-if="author.role" class="blog-author-role">{{ author.role }}</p>
        <p v-if="author.bio" class="blog-author-bio">{{ author.bio }}</p>
        <AuthorLinks :author="author" />
      </div>
    </header>

    <section class="blog-author-posts" aria-label="Posts">
      <h2 class="blog-year-heading">
        {{ heading }}
      </h2>
      <ol class="blog-rows blog-rows-flat">
        <PostRow v-for="post in posts" :key="post.slug" :post="post" full-date />
      </ol>
    </section>
  </div>
</template>
