<script setup lang="ts">
import { computed } from 'vue'
import Moment from '../components/moment/Moment.vue'
import ErpField from '../components/moment/ErpField.vue'
import ErpTable from '../components/moment/ErpTable.vue'
import ErpWindow from '../components/moment/ErpWindow.vue'
import type { Action, Column, Step } from '../components/moment/types'

const props = withDefaults(defineProps<{ id?: string; month: number; year: number }>(), { id: 'gstr2b-still' })

// Both Frappe bills are in GSTR-2B and one supplier has not filed; the tool lists only statuses with bills, and imports never reach it.
const steps: Step[] = [{ text: 'Your purchases are matched with the invoices in GSTR‑2B' }]
const script: Action[] = [{ do: 'ring', to: 'match-1' }]
const columns: Column[] = ['Match Status', { label: 'Count Purchase Docs', center: true }]
const rows = [['Exact Match', '2'], ['Only in Books', '1']]
const dates = computed(() => {
  const mm = String(props.month).padStart(2, '0')
  const last = new Date(Date.UTC(props.year, props.month, 0)).getUTCDate()
  return { from: `01-${mm}-${props.year}`, to: `${last}-${mm}-${props.year}` }
})
</script>

<template>
  <Moment :id="id" mode="still" crop :steps="steps" :script="script">
    <ErpWindow title="Purchase Reconciliation Tool">
      <div class="erp-filters" data-crop>
        <ErpField label="From Date" :value="dates.from" />
        <ErpField label="To Date" :value="dates.to" />
      </div>
      <ErpTable k="match" report numbers="wide" :columns="columns" :rows="rows" data-crop />
    </ErpWindow>
  </Moment>
</template>
