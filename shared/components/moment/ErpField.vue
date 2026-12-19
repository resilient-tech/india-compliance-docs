<script setup lang="ts">
import { computed, inject } from 'vue'
import { ringTarget } from './types'
import './erp.css'

const props = withDefaults(
  defineProps<{
    label: string
    value?: string
    kind?: 'data' | 'readonly' | 'select' | 'check'
    required?: boolean
    wide?: boolean
    identifier?: boolean
    // A Link field: read only, ERPNext shows its value in bold ink.
    link?: boolean
    k?: string
  }>(),
  { value: '', kind: 'data' },
)
const ring = inject(ringTarget, undefined)
const ringed = computed(() => (props.k && ring?.value === props.k ? '' : undefined))
// An IRN keeps its first and last 12 characters; shorter identifiers, such as a GSTIN, always fit.
const short = computed(() => (props.identifier && props.value.length > 25 ? `${props.value.slice(0, 12)}…${props.value.slice(-12)}` : undefined))
</script>

<template>
  <div class="erp-field" :class="{ 'is-wide': wide }">
    <div v-if="kind === 'check'" class="erp-check" :data-k="k" :data-ring="ringed">
      <span class="erp-checkbox" :class="{ 'is-checked': value === '1' }">
        <svg v-if="value === '1'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
      </span>
      <span class="erp-check-label" data-value>{{ label }}</span>
    </div>
    <template v-else>
      <div class="erp-label">{{ label }}<span v-if="required" class="erp-req"> *</span></div>
      <div
        class="erp-control"
        :class="{ 'is-readonly': kind === 'readonly', 'is-link': kind === 'readonly' && link }"
        :data-k="k"
        :data-ring="ringed"
      >
        <span class="erp-value" data-value :data-identifier="identifier ? '' : undefined" :title="short && value">
          <template v-if="short"><span class="erp-id-full">{{ value }}</span><span class="erp-id-short">{{ short }}</span></template>
          <template v-else>{{ value }}</template>
        </span>
        <svg v-if="kind === 'select'" class="erp-select-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5" /><path d="m7 9 5-5 5 5" /></svg>
      </div>
    </template>
  </div>
</template>
