<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { useBlog } from '../../composables/useBlog'
import AuthorAvatar from './AuthorAvatar.vue'
import AuthorLinks from './AuthorLinks.vue'
import PostRow from './PostRow.vue'

const { blog, post, findPost } = useBlog()
const related = computed(() => post.value?.related.map(findPost) ?? [])
const relatedHeading = computed(() => {
  const labels = post.value?.relatedTopics.map((slug) => blog.topics[slug].label) ?? []
  return labels.length ? `More on ${labels.join(' and ')}` : 'More posts'
})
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

    <section
      v-for="slug in post.authors"
      :key="slug"
      class="blog-author-card"
      :aria-label="`About ${blog.authors[slug].name}`"
    >
      <AuthorAvatar :author="blog.authors[slug]" :size="48" />
      <div class="blog-author-card-body">
        <p class="blog-author-card-name">{{ blog.authors[slug].name }}</p>
        <p v-if="blog.authors[slug].role" class="blog-author-role">{{ blog.authors[slug].role }}</p>
        <p v-if="blog.authors[slug].bio" class="blog-author-bio">{{ blog.authors[slug].bio }}</p>
        <div class="blog-author-card-links">
          <a class="blog-author-card-posts" :href="withBase(blog.authors[slug].url)">
            {{ blog.authors[slug].count === 1 ? 'Their post' : `All ${blog.authors[slug].count} posts` }} by {{ blog.authors[slug].name }}
          </a>
          <AuthorLinks :author="blog.authors[slug]" />
        </div>
      </div>
    </section>

    <a class="blog-back" :href="withBase('/blog/')">
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path d="M19 12H5m6 6-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      All posts
    </a>
  </footer>
</template>
