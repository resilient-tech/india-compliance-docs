<script setup lang="ts">
import { computed, inject } from 'vue'
import { openParts, ringTarget } from './types'
import './erp.css'

// The layer is the scrim; k and the ring go on the box that floats on it.
const props = defineProps<{ title: string; k?: string }>()
const ring = inject(ringTarget, undefined)
const open = inject(openParts, undefined)
const ringed = computed(() => (props.k && ring?.value === props.k ? '' : undefined))
const isOpen = computed(() => open?.value.dialog)
</script>

<template>
  <div class="erp-dialog-layer" :data-open="isOpen ? '' : undefined">
    <div class="erp-dialog" :data-k="k" :data-ring="ringed">
      <div class="erp-dialog-head">
        <span>{{ title }}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
      </div>
      <div class="erp-dialog-body"><slot /></div>
      <div v-if="$slots.footer" class="erp-dialog-foot"><slot name="footer" /></div>
    </div>
  </div>
</template>
