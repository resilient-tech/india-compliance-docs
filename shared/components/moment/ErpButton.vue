<script setup lang="ts">
import { inject } from 'vue'
import { ringTarget } from './types'
import './erp.css'

defineProps<{ label: string; primary?: boolean; dropdown?: boolean; k?: string }>()
const ring = inject(ringTarget, undefined)
</script>

<template>
  <span class="erp-btn" :class="{ 'is-primary': primary }" :data-k="k" :data-ring="k && ring?.value === k ? '' : undefined">
    <span>{{ label }}</span>
    <svg v-if="dropdown" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5" /><path d="m7 9 5-5 5 5" /></svg>
  </span>
</template>
