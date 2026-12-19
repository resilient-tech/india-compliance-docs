<script setup lang="ts">
import './erp.css'

defineProps<{ doctype: string; title: string; status?: { text: string; tone: 'yellow' | 'green' | 'grey' } }>()
</script>

<template>
  <div class="erp-window">
    <div class="erp-head">
      <div class="erp-title">
        <span class="erp-doctype">{{ doctype }}</span><span class="erp-sep"> / </span><span class="erp-name" data-value>{{ title }}</span>
      </div>
      <span v-if="status" class="erp-pill" :data-tone="status.tone" data-value>{{ status.text }}</span>
      <div v-if="$slots.actions" class="erp-actions"><slot name="actions" /></div>
    </div>
    <slot name="tabs" />
    <div v-if="$slots.default" class="erp-body"><slot /></div>
  </div>
</template>
