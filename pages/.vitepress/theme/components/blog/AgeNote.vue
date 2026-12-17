<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import type { Post } from '../../composables/blog.data'

const props = defineProps<{ post: Post }>()

// Checked in the reader's browser, so a post turns old without a new build; the server renders nothing.
const now = ref(0)
onMounted(() => (now.value = Date.now()))

const since = computed(() => props.post.updated ?? props.post.date)
const isOld = computed(() => {
  const limit = new Date(since.value.iso)
  limit.setUTCFullYear(limit.getUTCFullYear() + 1)
  return now.value > +limit
})
</script>

<template>
  <p v-if="isOld" class="blog-age">
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.75" />
      <path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    <span>
      {{ post.updated ? 'Updated' : 'Published' }} {{ since.text }}.
      <template v-if="post.currentDocs">
        Check <a :href="withBase(post.currentDocs.link)">{{ post.currentDocs.section || post.currentDocs.title }}</a> before you rely on it.
      </template>
      <template v-else>Check the current docs before you rely on it.</template>
    </span>
  </p>
</template>
