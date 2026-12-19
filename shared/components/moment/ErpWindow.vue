<script setup lang="ts">
import { computed, inject } from 'vue'
import { ringTarget } from './types'
import './erp.css'

type Status = { text: string; tone: 'yellow' | 'green' | 'grey' | 'red' }

// A list of statuses is one pill that swaps through them, named statusK for the script; the last is the end state.
// A page or a report, such as GSTR-1, shows its title with no doctype before it.
// stacked keeps a crop's doctype on its own line, for a title and pill too long to share one line at the crop's width.
const props = defineProps<{ doctype?: string; title: string; status?: Status | Status[]; statusK?: string; stacked?: boolean }>()
const statuses = computed(() => (props.status ? [props.status].flat() : []))
const ring = inject(ringTarget, undefined)
const ringed = computed(() => (props.statusK && ring?.value === props.statusK ? '' : undefined))
</script>

<template>
  <div class="erp-window" :class="{ 'is-stacked': stacked }">
    <div class="erp-head">
      <div class="erp-title">
        <template v-if="doctype"><span class="erp-doctype">{{ doctype }}</span><span class="erp-sep"> / </span></template><span class="erp-name" data-value>{{ title }}</span>
      </div>
      <span v-if="statuses.length > 1" class="erp-swap" :data-k="statusK">
        <span v-for="(each, i) in statuses" :key="i" class="erp-pill" :data-tone="each.tone" data-value>{{ each.text }}</span>
      </span>
      <span v-else-if="statuses.length" class="erp-pill" :data-tone="statuses[0].tone" :data-k="statusK" :data-ring="ringed" data-value>{{ statuses[0].text }}</span>
      <div v-if="$slots.actions" class="erp-actions"><slot name="actions" /></div>
    </div>
    <slot name="tabs" />
    <div v-if="$slots.default" class="erp-body"><slot /></div>
  </div>
</template>
