<script setup lang="ts">
import { computed, inject } from 'vue'
import { ringTarget } from './types'
import './erp.css'

// Each row takes the table's name and its place, as a menu item does: the first row of taxes is taxes-1. bold lists rows by place, for a report's group and total rows.
const props = defineProps<{ columns: string[]; rows: string[][]; label?: string; k?: string; bold?: number[] }>()
const ring = inject(ringTarget, undefined)
const ringed = (k?: string) => (k && ring?.value === k ? '' : undefined)
const rowK = (r: number) => (props.k ? `${props.k}-${r + 1}` : undefined)
// ERPNext right-aligns a column of amounts, quantities and rates; an amount always fits, and text columns share the rest.
const numeric = computed(() => props.columns.map((_, i) => props.rows.every((row) => /^[-–]?\s*₹?\s*[\d,]+(\.\d+)?\s*%?$/.test(row[i]))))
const template = computed(() => numeric.value.map((num) => (num ? 'minmax(max-content, 1fr)' : 'minmax(0, 2fr)')).join(' '))
</script>

<template>
  <div class="erp-table-field" :data-part="k">
    <div v-if="label" class="erp-label">{{ label }}</div>
    <div class="erp-table" :data-k="k" :data-ring="ringed(k)" :style="{ '--erp-table-cols': template }">
      <div class="erp-table-row erp-table-head">
        <span v-for="(column, i) in columns" :key="i" class="erp-table-cell" :class="{ 'is-num': numeric[i] }">{{ column }}</span>
      </div>
      <div v-for="(row, r) in rows" :key="r" class="erp-table-row" :class="{ 'is-bold': bold?.includes(r + 1) }" :data-k="rowK(r)" :data-ring="ringed(rowK(r))">
        <span v-for="(cell, i) in row" :key="i" class="erp-table-cell" :class="{ 'is-num': numeric[i] }" data-value>{{ cell }}</span>
      </div>
    </div>
  </div>
</template>
