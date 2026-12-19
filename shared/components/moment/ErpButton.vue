<script setup lang="ts">
import { computed, inject } from 'vue'
import { ringTarget } from './types'
import './erp.css'

const props = defineProps<{ label: string; primary?: boolean; dropdown?: boolean; k?: string }>()
const ring = inject(ringTarget, undefined)
const ringed = computed(() => (props.k && ring?.value === props.k ? '' : undefined))
</script>

<template>
  <span class="erp-btn" :class="{ 'is-primary': primary }" :data-k="k" :data-ring="ringed">
    <span>{{ label }}</span>
    <svg v-if="dropdown" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5" /><path d="m7 9 5-5 5 5" /></svg>
    <!-- A dropdown's menu goes here, so it opens under its button without a script. -->
    <slot />
  </span>
</template>
