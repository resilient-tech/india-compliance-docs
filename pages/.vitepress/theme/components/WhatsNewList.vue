<script setup lang="ts">
import { computed } from 'vue'
import entries from '../../whats-new.mjs'

const props = defineProps<{ limit?: number }>()

const kinds: Record<string, string> = { law: 'GST rule', portal: 'Government portal', app: 'India Compliance' }

const format = (iso: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' })

// The home page shows the latest few in one list; the full page has one list a month.
const groups = computed(() => {
  if (props.limit) return [{ month: '', entries: entries.slice(0, props.limit) }]
  const byMonth: { month: string; entries: typeof entries }[] = []
  for (const entry of entries) {
    const month = format(entry.date, { month: 'long', year: 'numeric' })
    if (byMonth.at(-1)?.month !== month) byMonth.push({ month, entries: [] })
    byMonth.at(-1)!.entries.push(entry)
  }
  return byMonth
})
</script>

<template>
  <template v-for="group in groups" :key="group.month">
    <h2 v-if="group.month" :id="group.month.toLowerCase().replace(' ', '-')" class="whats-new-month">{{ group.month }}</h2>
    <ol class="whats-new" :class="{ 'is-short': limit }">
      <li v-for="entry in group.entries" :key="entry.date + entry.title" class="whats-new-entry">
        <p class="whats-new-meta">
          <time :datetime="entry.date">{{ limit ? format(entry.date) : format(entry.date, { day: 'numeric', month: 'short' }) }}</time>
          <span class="whats-new-kind" :class="`is-${entry.kind}`">{{ kinds[entry.kind] }}</span>
        </p>
        <h3 class="whats-new-title">
          <a v-if="entry.link" :href="entry.link">{{ entry.title }}</a>
          <template v-else>{{ entry.title }}</template>
        </h3>
        <p class="whats-new-summary">
          <strong v-if="entry.from" class="whats-new-from">From {{ format(entry.from) }}.</strong>
          {{ entry.summary }}
        </p>
        <p v-if="!limit && entry.source" class="whats-new-release">Source: {{ entry.source }}</p>
        <p v-if="!limit" class="whats-new-release">Version {{ entry.release }}</p>
      </li>
    </ol>
  </template>
</template>
