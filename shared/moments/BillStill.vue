<script setup lang="ts">
import Moment from '../components/moment/Moment.vue'
import ErpField from '../components/moment/ErpField.vue'
import ErpTable from '../components/moment/ErpTable.vue'
import ErpWindow from '../components/moment/ErpWindow.vue'
import type { Action, Step } from '../components/moment/types'

withDefaults(defineProps<{ id?: string }>(), { id: 'bill-still' })

// Frappe in Mumbai (27) bills Resilient Tech in Vadodara (24) ₹60,000 of professional fees: IGST at 18% is ITC, and TDS at 10% is on the fee before GST.
const steps: Step[] = [{ text: 'The IGST on the bill is ITC you can claim, and TDS is deducted' }]
const script: Action[] = [{ do: 'ring', to: 'taxes-1' }]
</script>

<template>
  <Moment :id="id" mode="still" crop :steps="steps" :script="script">
    <ErpWindow doctype="Purchase Invoice" title="Frappe Technologies Pvt Ltd" :status="{ text: 'Unpaid', tone: 'yellow' }">
      <ErpField label="Total (INR)" value="₹ 60,000.00" kind="readonly" data-crop />
      <ErpTable
        label="Purchase Taxes and Charges"
        k="taxes"
        :columns="['Account Head', 'Amount (INR)']"
        :rows="[['Input Tax IGST - RT', '₹ 10,800.00'], ['TDS Payable - RT', '₹ 6,000.00']]"
        data-crop
      />
    </ErpWindow>
  </Moment>
</template>
