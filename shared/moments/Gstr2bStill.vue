<script setup lang="ts">
import Moment from '../components/moment/Moment.vue'
import ErpField from '../components/moment/ErpField.vue'
import ErpTable from '../components/moment/ErpTable.vue'
import ErpWindow from '../components/moment/ErpWindow.vue'
import type { Action, Step } from '../components/moment/types'

withDefaults(defineProps<{ id?: string }>(), { id: 'gstr2b-still' })

// The count of supplier invoices in GSTR-2B for each match status; Last Month keeps the screen true in any month.
const steps: Step[] = [{ text: 'Your purchases are matched with the invoices in GSTR‑2B' }]
const script: Action[] = [{ do: 'ring', to: 'match-1' }]
const rows = [['Exact Match', '38'], ['Suggested Match', '3'], ['Mismatch', '1'], ['Only in 2A/2B', '1'], ['Only in Books', '0']]
</script>

<template>
  <Moment :id="id" mode="still" crop :steps="steps" :script="script">
    <ErpWindow title="Purchase Reconciliation Tool">
      <div class="erp-filters" data-crop>
        <ErpField label="Period" value="Last Month" kind="select" required link />
        <ErpField label="GST Return" value="GSTR 2B" kind="select" />
      </div>
      <ErpTable k="match" :columns="['Match Status', 'Count 2A/2B Docs']" :rows="rows" data-crop />
    </ErpWindow>
  </Moment>
</template>
