<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { useBlog } from '../../composables/useBlog'
import AuthorAvatar from './AuthorAvatar.vue'
import AuthorLinks from './AuthorLinks.vue'
import PostRow from './PostRow.vue'

const { blog, post, findPost } = useBlog()
const related = computed(() => post.value?.related.map(findPost) ?? [])
const latest = computed(() => post.value?.latest.map(findPost) ?? [])
const relatedHeading = computed(() => {
  // Topic labels can hold "and", so two of them would read badly in one heading.
  const topics = post.value?.relatedTopics ?? []
  return topics.length === 1 ? `More on ${blog.topics[topics[0]].label}` : 'Related posts'
})
const authors = computed(() => post.value?.authors.map((slug) => blog.authors[slug]) ?? [])
const postsLink = (count: number) => (count === 1 ? '' : `All ${count} posts`)
</script>

<template>
  <footer v-if="post" class="blog-post-footer">
    <section v-if="post.relatedDocs.length" class="blog-docs" aria-label="Do this in India Compliance">
      <h2>Do this in India Compliance</h2>
      <ul>
        <li v-for="doc in post.relatedDocs" :key="doc.link">
          <a :href="withBase(doc.link)">
            <span class="blog-docs-title">{{ doc.section || doc.title }}</span>
            <span v-if="doc.section" class="blog-docs-page">{{ doc.title }}</span>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
        </li>
      </ul>
    </section>

    <section v-if="related.length" class="blog-related" :aria-label="relatedHeading">
      <h2>{{ relatedHeading }}</h2>
      <ol class="blog-rows">
        <PostRow v-for="other in related" :key="other.slug" :post="other" full-date />
      </ol>
    </section>

    <section v-if="latest.length" class="blog-related" aria-label="Latest">
      <h2>Latest</h2>
      <ol class="blog-rows">
        <PostRow v-for="other in latest" :key="other.slug" :post="other" full-date />
      </ol>
    </section>

    <template v-for="author in authors" :key="author.slug">
      <!-- With a role or bio there is something to say about the author; without, one line is enough. -->
      <section v-if="author.role || author.bio" class="blog-author-card" :aria-label="`About ${author.name}`">
        <AuthorAvatar :author="author" :size="48" />
        <div class="blog-author-card-body">
          <p class="blog-author-card-name">{{ author.name }}</p>
          <p v-if="author.role" class="blog-author-role">{{ author.role }}</p>
          <p v-if="author.bio" class="blog-author-bio">{{ author.bio }}</p>
          <div class="blog-author-card-links">
            <a class="blog-author-card-posts" :href="withBase(author.url)">
              {{ author.count === 1 ? `About ${author.name}` : `All ${author.count} posts by ${author.name}` }}
            </a>
            <AuthorLinks :author="author" />
          </div>
        </div>
      </section>
      <div v-else class="blog-written-by">
        <AuthorAvatar :author="author" :size="32" />
        <span>
          Written by
          <a v-if="author.count === 1" :href="withBase(author.url)">{{ author.name }}</a>
          <template v-else>{{ author.name }}</template>
        </span>
        <a v-if="postsLink(author.count)" :href="withBase(author.url)">{{ postsLink(author.count) }}</a>
        <AuthorLinks :author="author" icon-only />
      </div>
    </template>

    <a class="blog-back" :href="withBase('/blog/')">
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path d="M19 12H5m6 6-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      All posts
    </a>
  </footer>
</template>
