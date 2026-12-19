<script setup lang="ts">
import { computed } from 'vue'
import Moment from '../components/moment/Moment.vue'
import ErpField from '../components/moment/ErpField.vue'
import ErpTable from '../components/moment/ErpTable.vue'
import ErpWindow from '../components/moment/ErpWindow.vue'
import type { Action, Step } from '../components/moment/types'

const props = withDefaults(defineProps<{ id?: string; financialYear: string }>(), { id: 'gstr9-still' })

// The year's sales by type, for tables 4 and 5 of GSTR-9; above ₹2 crore of turnover, so the return is due.
const steps: Step[] = [{ text: 'The GST Sales Register gives the sales for tables 4 and 5 of GSTR‑9' }]
const script: Action[] = [{ do: 'ring', to: 'sales-1' }]
const rows = [['B2B, SEZ, DE', '₹ 2,18,40,000.00'], ['Exports', '₹ 31,50,000.00'], ['Total', '₹ 2,49,90,000.00']]
// 2025-26 runs from 1 April 2025 to 31 March 2026.
const dates = computed(() => {
  const start = Number(props.financialYear.slice(0, 4))
  return `01-04-${start} to 31-03-${start + 1}`
})
</script>

<template>
  <Moment :id="id" mode="still" crop :steps="steps" :script="script">
    <ErpWindow title="GST Sales Register">
      <!-- The date range and Overview share one line only from 360px, so a narrower crop keeps the dates alone. -->
      <div class="erp-filters" data-crop>
        <ErpField :value="dates" link />
        <ErpField value="Overview" kind="select" data-crop="wide" />
      </div>
      <ErpTable k="sales" report numbers total :columns="['Description', 'Taxable Value']" :rows="rows" :bold="[1, 2]" data-crop />
    </ErpWindow>
  </Moment>
</template>
