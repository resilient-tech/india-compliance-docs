<script setup lang="ts">
import { computed, inject } from 'vue'
import { ringTarget } from './types'
import './erp.css'

const props = defineProps<{ columns: string[]; rows: string[][]; label?: string; k?: string }>()
const ring = inject(ringTarget, undefined)
const ringed = computed(() => (props.k && ring?.value === props.k ? '' : undefined))
// ERPNext right-aligns a column of amounts, quantities and rates; an amount always fits, and text columns share the rest but never shrink below their text.
const numeric = computed(() => props.columns.map((_, i) => props.rows.every((row) => /^[-–]?\s*₹?\s*[\d,]+(\.\d+)?\s*%?$/.test(row[i]))))
const template = computed(() => numeric.value.map((num) => (num ? 'minmax(max-content, 1fr)' : 'minmax(min-content, 2fr)')).join(' '))
</script>

<template>
  <div class="erp-table-field" :data-part="k">
    <div v-if="label" class="erp-label">{{ label }}</div>
    <div class="erp-table" :data-k="k" :data-ring="ringed" :style="{ '--erp-table-cols': template }">
      <div class="erp-table-row erp-table-head">
        <span v-for="(column, i) in columns" :key="i" class="erp-table-cell" :class="{ 'is-num': numeric[i] }">{{ column }}</span>
      </div>
      <div v-for="(row, r) in rows" :key="r" class="erp-table-row">
        <span v-for="(cell, i) in row" :key="i" class="erp-table-cell" :class="{ 'is-num': numeric[i] }" data-value>{{ cell }}</span>
      </div>
    </div>
  </div>
</template>
