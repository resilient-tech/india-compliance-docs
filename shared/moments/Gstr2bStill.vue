<script setup lang="ts">
import { computed } from 'vue'
import Moment from '../components/moment/Moment.vue'
import ErpField from '../components/moment/ErpField.vue'
import ErpTable from '../components/moment/ErpTable.vue'
import ErpWindow from '../components/moment/ErpWindow.vue'
import type { Action, Column, Step } from '../components/moment/types'

// lastMonth: the month shown is last month, whose GSTR-2B is out, so the Period reads Last Month; otherwise the tool takes a Custom period.
const props = withDefaults(defineProps<{ id?: string; month: number; year: number; lastMonth?: boolean }>(), { id: 'gstr2b-still', lastMonth: true })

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
      <!-- A Custom period shows its dates instead of Period; From, To and GST Return need a 382px crop to share one line, so To Date is a wide part. -->
      <div class="erp-filters" data-crop>
        <ErpField v-if="lastMonth" label="Period" value="Last Month" kind="select" required link />
        <template v-else>
          <ErpField label="From Date" :value="dates.from" />
          <ErpField label="To Date" :value="dates.to" data-crop="wide" />
        </template>
        <ErpField label="GST Return" value="GSTR 2B" kind="select" />
      </div>
      <ErpTable k="match" report numbers="wide" :columns="columns" :rows="rows" data-crop />
    </ErpWindow>
  </Moment>
</template>
