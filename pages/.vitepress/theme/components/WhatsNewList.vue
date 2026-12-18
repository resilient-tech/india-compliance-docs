<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import entries from '../../whats-new.mjs'

const props = defineProps<{ limit?: number }>()

const kinds: Record<string, string> = { law: 'GST rule', portal: 'Government portal', app: 'India Compliance' }
const counts = Object.fromEntries(Object.keys(kinds).map((kind) => [kind, entries.filter((entry) => entry.kind === kind).length]))

const format = (iso: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' })

// The filter lives in the address, as ?type=law, so a filtered list can be shared.
const kind = ref('')
onMounted(() => {
  const type = new URLSearchParams(location.search).get('type') ?? ''
  if (type in kinds) kind.value = type
})

// A chip on an entry filters too; the entry stays where it was on the screen.
async function show(type: string, event?: Event) {
  const entry = (event?.currentTarget as HTMLElement | undefined)?.closest('li')
  const before = entry?.getBoundingClientRect().top
  kind.value = type
  const url = new URL(location.href)
  if (type) url.searchParams.set('type', type)
  else url.searchParams.delete('type')
  history.replaceState(history.state, '', url)
  await nextTick()
  if (entry && before !== undefined) window.scrollBy(0, entry.getBoundingClientRect().top - before)
}

// The home page shows the latest few in one list; the full page has one list a month.
const groups = computed(() => {
  if (props.limit) return [{ month: '', entries: entries.slice(0, props.limit) }]
  const byMonth: { month: string; entries: typeof entries }[] = []
  for (const entry of entries.filter((entry) => !kind.value || entry.kind === kind.value)) {
    const month = format(entry.date, { month: 'long', year: 'numeric' })
    if (byMonth.at(-1)?.month !== month) byMonth.push({ month, entries: [] })
    byMonth.at(-1)!.entries.push(entry)
  }
  return byMonth
})
const shown = computed(() => groups.value.reduce((sum, group) => sum + group.entries.length, 0))
</script>

<template>
  <div v-if="!limit" class="blog-filter whats-new-filter" role="group" aria-label="Type of change">
    <ul>
      <li>
        <button type="button" :aria-pressed="!kind" @click="show('')">All <span class="blog-filter-count">{{ entries.length }}</span></button>
      </li>
      <li v-for="(label, type) in kinds" :key="type">
        <button type="button" :aria-pressed="kind === type" @click="show(type)">
          {{ label }} <span class="blog-filter-count">{{ counts[type] }}</span>
        </button>
      </li>
    </ul>
    <p class="visually-hidden" role="status">{{ kind ? `${shown} changes: ${kinds[kind]}` : '' }}</p>
  </div>

  <template v-for="group in groups" :key="group.month">
    <h2 v-if="group.month" :id="group.month.toLowerCase().replace(' ', '-')" class="whats-new-month">{{ group.month }}</h2>
    <ol class="whats-new" :class="{ 'is-short': limit }">
      <li v-for="entry in group.entries" :key="entry.date + entry.title" class="whats-new-entry">
        <p class="whats-new-meta">
          <time :datetime="entry.date">{{ limit ? format(entry.date) : format(entry.date, { day: 'numeric', month: 'short' }) }}</time>
          <span v-if="limit" class="whats-new-kind" :class="`is-${entry.kind}`">{{ kinds[entry.kind] }}</span>
          <button
            v-else
            type="button"
            class="whats-new-kind"
            :class="`is-${entry.kind}`"
            :aria-label="`${kinds[entry.kind]}: show only these`"
            @click="show(entry.kind, $event)"
          >{{ kinds[entry.kind] }}</button>
        </p>
        <h3 class="whats-new-title">
          <a v-if="entry.link" :href="entry.link">{{ entry.title }}</a>
          <template v-else>{{ entry.title }}</template>
        </h3>
        <p class="whats-new-summary">
          <strong v-if="entry.from" class="whats-new-from">From {{ format(entry.from) }}.</strong>
          {{ entry.summary }}
        </p>
        <p v-if="!limit" class="whats-new-release">
          <span>Version {{ entry.release }}</span>
          <template v-if="entry.source"><span class="whats-new-dot" aria-hidden="true">·</span><span>Source: {{ entry.source }}</span></template>
        </p>
      </li>
    </ol>
  </template>
</template>
