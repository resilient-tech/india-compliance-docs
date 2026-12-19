<script setup lang="ts">
import Moment from '../components/moment/Moment.vue'
import ErpField from '../components/moment/ErpField.vue'
import ErpTable from '../components/moment/ErpTable.vue'
import ErpWindow from '../components/moment/ErpWindow.vue'
import type { Action, Step } from '../components/moment/types'

withDefaults(defineProps<{ id?: string; month: string; year: number }>(), { id: 'gstr1-still' })

// The GSTR-1 page shows its summary's values to 3 decimal places.
const steps: Step[] = [{ text: 'GSTR‑1 for the month is filed' }]
const script: Action[] = [{ do: 'ring', to: 'status' }]
const rows = [['B2B, SEZ, DE', '42', '18,40,000.000'], ['Exports', '3', '2,75,000.000']]
</script>

<template>
  <Moment :id="id" mode="still" crop :steps="steps" :script="script">
    <ErpWindow title="GSTR-1" :status="{ text: 'Filed', tone: 'green' }" status-k="status">
      <div class="erp-filters" data-crop>
        <ErpField label="Year" :value="String(year)" required link />
        <ErpField label="Month/Quarter" :value="month" kind="select" required link />
      </div>
      <ErpTable label="Summary of Filed GSTR-1" :columns="['Description', 'Total Docs', 'Taxable Value']" :rows="rows" :bold="[1, 2]" data-crop />
    </ErpWindow>
  </Moment>
</template>
