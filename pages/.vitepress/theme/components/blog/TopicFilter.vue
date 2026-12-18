<script setup lang="ts">
import { onMounted, useTemplateRef, watch } from 'vue'
import { withBase } from 'vitepress'
import { useBlog } from '../../composables/useBlog'

const props = defineProps<{ current?: string }>()
const { blog } = useBlog()
// Every topic a post carries, so each chip on a post has its filter here too.
const topics = Object.values(blog.topics).filter((topic) => topic.count > 0)

// On a phone the topics are one row that scrolls sideways; the current one starts in the middle of it.
const list = useTemplateRef<HTMLUListElement>('list')
function showCurrent() {
  const row = list.value
  const chip = row?.querySelector('[aria-current]')
  if (!row || !chip || row.scrollWidth <= row.clientWidth) return
  const box = row.getBoundingClientRect()
  const at = chip.getBoundingClientRect()
  row.scrollLeft += at.left + at.width / 2 - (box.left + box.width / 2)
}
onMounted(showCurrent)
watch(() => props.current, showCurrent, { flush: 'post' })
</script>

<template>
  <nav class="blog-filter" aria-label="Topics">
    <ul ref="list">
      <li>
        <a :href="withBase('/blog/')" :aria-current="current ? undefined : 'page'">All <span class="blog-filter-count">{{ blog.posts.length }}</span></a>
      </li>
      <li v-for="topic in topics" :key="topic.slug">
        <a :href="withBase(topic.url)" :aria-current="current === topic.slug ? 'page' : undefined">
          {{ topic.label }} <span class="blog-filter-count">{{ topic.count }}</span>
        </a>
      </li>
    </ul>
  </nav>
</template>
