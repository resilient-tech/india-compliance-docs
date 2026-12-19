<script setup lang="ts">
import Moment from '../components/moment/Moment.vue'
import ErpField from '../components/moment/ErpField.vue'
import ErpTable from '../components/moment/ErpTable.vue'
import ErpWindow from '../components/moment/ErpWindow.vue'
import type { Action, Step } from '../components/moment/types'

withDefaults(defineProps<{ id?: string; month: string; year: number }>(), { id: 'gstr3b-still' })

// The bills in table 4 of GSTR-3B: ₹60,000 and ₹25,000 from Frappe in Mumbai, and ₹45,000 of services from abroad, each with IGST at 18%.
const steps: Step[] = [{ text: 'The ITC of each bill in table 4 of GSTR‑3B, and the total' }]
const script: Action[] = [{ do: 'ring', to: 'itc-4' }]
const rows = [['PINV-26-00094', '₹ 10,800.00'], ['PINV-26-00097', '₹ 4,500.00'], ['PINV-26-00102', '₹ 8,100.00'], ['Total', '₹ 23,400.00']]
</script>

<template>
  <Moment :id="id" mode="still" crop :steps="steps" :script="script">
    <ErpWindow title="GSTR-3B Details">
      <div class="erp-filters" data-crop>
        <ErpField :value="String(year)" kind="select" />
        <ErpField :value="month" kind="select" />
        <ErpField value="4. Eligible ITC" kind="select" />
      </div>
      <ErpTable k="itc" :columns="['Voucher No', 'Integrated Tax']" :rows="rows" :bold="[4]" data-crop />
    </ErpWindow>
  </Moment>
</template>
