<script setup lang="ts">
import { computed } from 'vue'
import Moment from '../components/moment/Moment.vue'
import ErpField from '../components/moment/ErpField.vue'
import ErpTable from '../components/moment/ErpTable.vue'
import ErpWindow from '../components/moment/ErpWindow.vue'
import type { Action, Step } from '../components/moment/types'

const props = withDefaults(defineProps<{ id?: string; month: string; year: number }>(), { id: 'gstr3b-still' })

// IGST at 18% on Frappe's ₹60,000 of professional fees (TDS at 10%) and ₹25,000 of hosting, both matched, and ₹45,000 of imported services.
const steps: Step[] = [{ text: 'The ITC of each bill in table 4 of GSTR‑3B, and the total' }]
const script: Action[] = [{ do: 'ring', to: 'itc-4' }]
// Bills are named PINV-.YY.-, so the year in their names follows the month shown.
const rows = computed(() => {
  const yy = String(props.year).slice(-2)
  return [[`PINV-${yy}-00094`, '₹ 10,800.00'], [`PINV-${yy}-00097`, '₹ 4,500.00'], [`PINV-${yy}-00102`, '₹ 8,100.00'], ['Total', '₹ 23,400.00']]
})
</script>

<template>
  <Moment :id="id" mode="still" crop :steps="steps" :script="script">
    <ErpWindow title="GSTR-3B Details">
      <!-- The month is the one the due tag beside the stop names, so the Year filter stays out of the crop. -->
      <div class="erp-filters" data-crop>
        <ErpField :value="month" kind="select" />
        <ErpField value="4. Eligible ITC" kind="select" />
      </div>
      <ErpTable k="itc" report numbers total :columns="['Voucher No', 'Integrated Tax']" :rows="rows" data-crop />
    </ErpWindow>
  </Moment>
</template>
