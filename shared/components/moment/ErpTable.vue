<script setup lang="ts">
import { computed, inject } from 'vue'
import { ringTarget, type Column } from './types'
import './erp.css'

// report draws a query report's grid, not a form's child table; numbers adds its row numbers, 'wide' only in a crop from 380px.
// Each row takes the table's name and its place, as a menu item does: the first row of taxes is taxes-1. bold lists group rows by place.
const props = defineProps<{
  columns: Column[]
  rows: string[][]
  label?: string
  k?: string
  bold?: number[]
  report?: boolean
  numbers?: boolean | 'wide'
  // The last row is the report's total: bold, unnumbered, under a heavier rule.
  total?: boolean
}>()
const ring = inject(ringTarget, undefined)
const ringed = (k?: string) => (k && ring?.value === k ? '' : undefined)
const rowK = (r: number) => (props.k ? `${props.k}-${r + 1}` : undefined)
const isTotal = (r: number) => props.total && r === props.rows.length - 1
const cols = computed(() => props.columns.map((column) => (typeof column === 'string' ? { label: column } : column)))
// ERPNext right-aligns a column of amounts, quantities and rates; an amount always fits, and text columns share the rest but never shrink below their text.
const numeric = computed(() => cols.value.map((_, i) => props.rows.every((row) => /^[-–]?\s*₹?\s*[\d,]+(\.\d+)?\s*%?$/.test(row[i]))))
// A crop under 380px drops the wide columns, so it gets its own set of tracks.
const tracks = (narrow: boolean) =>
  [
    ...(props.numbers && !(narrow && props.numbers === 'wide') ? ['minmax(34px, max-content)'] : []),
    ...cols.value.flatMap((column, i) => (narrow && column.wide ? [] : [numeric.value[i] ? 'minmax(max-content, 1fr)' : 'minmax(min-content, 2fr)'])),
  ].join(' ')
const style = computed(() => ({ '--erp-table-cols': tracks(false), '--erp-table-cols-narrow': tracks(true) }))
const numberCrop = computed(() => (props.numbers === 'wide' ? 'wide' : undefined))
const align = (i: number) => ({ 'is-num': numeric.value[i] && !cols.value[i].center, 'is-center': cols.value[i].center })
</script>

<template>
  <div class="erp-table-field" :class="{ 'is-report': report }" :data-part="k">
    <div v-if="label" class="erp-label">{{ label }}</div>
    <div class="erp-table" :data-k="k" :data-ring="ringed(k)" :style="style">
      <div class="erp-table-row erp-table-head">
        <span v-if="numbers" class="erp-table-cell is-number" :data-crop="numberCrop" />
        <span v-for="(column, i) in cols" :key="i" class="erp-table-cell" :class="align(i)" :data-crop="column.wide ? 'wide' : undefined"
          ><span>{{ column.label }}<span v-if="column.required" class="erp-req"> *</span></span></span
        >
      </div>
      <div
        v-for="(row, r) in rows"
        :key="r"
        class="erp-table-row"
        :class="{ 'is-bold': bold?.includes(r + 1) || isTotal(r), 'is-total': isTotal(r) }"
        :data-k="rowK(r)"
        :data-ring="ringed(rowK(r))"
      >
        <span v-if="numbers" class="erp-table-cell is-number" :data-crop="numberCrop">{{ isTotal(r) ? '' : r + 1 }}</span>
        <span
          v-for="(cell, i) in row"
          :key="i"
          class="erp-table-cell"
          :class="[align(i), { 'is-link': cols[i].link }]"
          :data-crop="cols[i].wide ? 'wide' : undefined"
          data-value
          >{{ cell }}</span
        >
      </div>
    </div>
  </div>
</template>
