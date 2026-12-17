<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { useBlog } from '../../composables/useBlog'
import Byline from './Byline.vue'
import PostMeta from './PostMeta.vue'
import PostRow from './PostRow.vue'
import TopicFilter from './TopicFilter.vue'

const { page } = useData()
const { blog } = useBlog()
const lead = blog.posts[0]

// The router scrolls to #posts without moving focus, so the next Tab would land back on the topics.
function skipToPosts(event: Event) {
  event.preventDefault()
  document.getElementById('posts')?.focus()
}
const years = [...new Set(blog.posts.map((post) => post.date.year))].map((year) => ({
  year,
  posts: blog.posts.filter((post) => post.date.year === year && post !== lead),
}))
</script>

<template>
  <div class="blog-list-page-body">
    <header class="blog-header blog-index-header">
      <h1>Blog</h1>
      <p class="blog-lede">{{ page.description }}</p>
      <a class="blog-subscribe" href="/blog/feed.xml">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <circle cx="5" cy="19" r="1.5" fill="currentColor" />
        </svg>
        RSS feed
      </a>
    </header>

    <a class="blog-skip" href="#posts" @click="skipToPosts">Skip to posts</a>
    <TopicFilter />

    <div id="posts" class="blog-years" tabindex="-1">
      <section v-for="(group, i) in years" :key="group.year" class="blog-year" :aria-label="`Posts from ${group.year}`">
        <h2 class="blog-year-heading">{{ group.year }}</h2>
        <!-- The newest post leads its year. The meta line comes first in the code too, so tab order follows what you see. -->
        <article v-if="i === 0 && lead" class="blog-lead">
          <div class="blog-lead-text">
            <PostMeta :post="lead" />
            <h3 class="blog-lead-title">
              <a :href="withBase(lead.url)">{{ lead.title }}</a>
            </h3>
            <p class="blog-lead-desc">{{ lead.description }}</p>
            <Byline :post="lead" />
          </div>
          <img class="blog-lead-image" :src="withBase(lead.image.src)" alt="" width="1200" height="630" decoding="async">
        </article>
        <ol v-if="group.posts.length" class="blog-rows">
          <PostRow v-for="post in group.posts" :key="post.slug" :post="post" />
        </ol>
      </section>
    </div>
  </div>
</template>
