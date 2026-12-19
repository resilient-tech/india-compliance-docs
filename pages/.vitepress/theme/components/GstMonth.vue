<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { indiaToday, nextDue } from '../composables/gstMonth'

// The page writes the dates and links in Markdown; this marks the next return due and says when.
const root = ref<HTMLElement>()
const due = ref('')

onMounted(() => {
  const next = nextDue(indiaToday())
  const link = root.value?.querySelector<HTMLAnchorElement>(`li a[href^="/docs/gst-reports/${next.stop}"]`)
  if (!link) return
  link.closest('li')!.classList.add('is-due')
  due.value = `${link.textContent}: ${next.text}`
})
</script>

<template>
  <div ref="root" class="gst-month">
    <!-- The date is today's in India, so it fills in after the page loads; the line keeps its height meanwhile. -->
    <p class="gst-month-due">{{ due }}</p>
    <slot />
  </div>
</template>
