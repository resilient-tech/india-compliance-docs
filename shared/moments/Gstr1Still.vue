<script setup lang="ts">
import Moment from '../components/moment/Moment.vue'
import ErpField from '../components/moment/ErpField.vue'
import ErpTable from '../components/moment/ErpTable.vue'
import ErpWindow from '../components/moment/ErpWindow.vue'
import type { Action, Column, Step } from '../components/moment/types'

withDefaults(defineProps<{ id?: string; month: string; year: number }>(), { id: 'gstr1-still' })

// The GSTR-1 page centres its document counts and shows values to 3 decimal places; the counts are a wide column, as all three do not fit a 327px crop.
const steps: Step[] = [{ text: 'GSTR‑1 for the month is filed' }]
const script: Action[] = [{ do: 'ring', to: 'status' }]
const columns: Column[] = ['Description', { label: 'Total Docs', center: true, wide: true }, 'Taxable Value']
const rows = [['B2B, SEZ, DE', '42', '18,40,000.000'], ['Exports', '3', '2,75,000.000']]
</script>

<template>
  <Moment :id="id" mode="still" crop :steps="steps" :script="script">
    <ErpWindow title="GSTR-1" :status="{ text: 'Filed', tone: 'green' }" status-k="status">
      <div class="erp-filters" data-crop>
        <ErpField label="Year" :value="String(year)" required link />
        <ErpField label="Month/Quarter" :value="month" kind="select" required link />
      </div>
      <ErpTable label="Summary of Filed GSTR-1" report :columns="columns" :rows="rows" :bold="[1, 2]" data-crop />
    </ErpWindow>
  </Moment>
</template>
