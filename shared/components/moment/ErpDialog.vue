<script setup lang="ts">
import './erp.css'

defineProps<{ title: string; k?: string }>()
</script>

<template>
  <div class="erp-dialog-layer" :data-k="k">
    <div class="erp-dialog">
      <div class="erp-dialog-head">
        <span>{{ title }}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
      </div>
      <div class="erp-dialog-body"><slot /></div>
      <div v-if="$slots.footer" class="erp-dialog-foot"><slot name="footer" /></div>
    </div>
  </div>
</template>
