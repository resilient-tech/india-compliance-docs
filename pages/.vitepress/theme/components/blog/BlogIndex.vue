<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { useBlog } from '../../composables/useBlog'
import Byline from './Byline.vue'
import PostMeta from './PostMeta.vue'
import PostRow from './PostRow.vue'
import TopicFilter from './TopicFilter.vue'

const { page } = useData()
const { blog } = useBlog()
const [lead, ...rest] = blog.posts
const years = [...new Set(rest.map((post) => post.date.year))].map((year) => ({
  year,
  posts: rest.filter((post) => post.date.year === year),
}))
</script>

<template>
  <div class="blog-list-page-body">
    <header class="blog-header blog-index-header">
      <h1>Blog</h1>
      <p class="blog-lede">{{ page.description }}</p>
      <a class="blog-subscribe" href="/blog/feed.xml" aria-label="Subscribe to the blog feed">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <circle cx="5" cy="19" r="1.5" fill="currentColor" />
        </svg>
        Subscribe
      </a>
    </header>

    <TopicFilter />

    <article v-if="lead" class="blog-lead">
      <h2 class="blog-lead-title">
        <a :href="withBase(lead.url)">{{ lead.title }}</a>
      </h2>
      <PostMeta :post="lead" />
      <p class="blog-lead-desc">{{ lead.description }}</p>
      <Byline :post="lead" />
    </article>

    <section v-for="group in years" :key="group.year" class="blog-year" :aria-label="`Posts from ${group.year}`">
      <h2 class="blog-year-heading">{{ group.year }}</h2>
      <ol class="blog-rows">
        <PostRow v-for="post in group.posts" :key="post.slug" :post="post" />
      </ol>
    </section>
  </div>
</template>
