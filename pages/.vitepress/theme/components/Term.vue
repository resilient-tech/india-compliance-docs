<script setup lang="ts">
import { computed, ref, useId, useSlots } from 'vue'
import glossary from '../glossary.json'

// <Term>ITC</Term> looks up "itc"; pass k when the visible text differs from the key.
const props = defineProps<{ k?: string }>()
const slots = useSlots()
const id = useId()
const card = ref<HTMLElement>()
const open = ref(false)

const key = computed(() => (props.k ?? String(slots.default?.()[0]?.children ?? '')).trim().toLowerCase())
const entry = computed(() => (glossary as Record<string, { name: string; means: string }>)[key.value])

// The popover sits in the top layer, so place it by hand, in page coordinates so it scrolls with the text.
let term: DOMRect

function place(event: MouseEvent) {
  term = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const width = Math.min(320, innerWidth - 32)
  card.value!.style.top = `${term.bottom + scrollY + 6}px`
  card.value!.style.left = `${Math.max(16, Math.min(term.left, innerWidth - width - 16)) + scrollX}px`
}

function opened(event: Event) {
  open.value = (event as ToggleEvent).newState === 'open'
  // Its height is known only once it shows: sit above the term when it would run off the screen.
  if (open.value && term.bottom + 6 + card.value!.offsetHeight > innerHeight)
    card.value!.style.top = `${term.top + scrollY - card.value!.offsetHeight - 6}px`
}
</script>

<template>
  <template v-if="entry">
    <button type="button" class="term" :popovertarget="id" :aria-expanded="open" @click="place"><slot /></button>
    <span :id="id" ref="card" popover class="term-card" @toggle="opened">
      <strong>{{ entry.name }}</strong>
      {{ entry.means }}
      <a :href="`/docs/glossary#${key}`">Glossary</a>
    </span>
  </template>
  <slot v-else />
</template>
