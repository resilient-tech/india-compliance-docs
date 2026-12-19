<script setup lang="ts">
import Moment from '../components/moment/Moment.vue'
import ErpField from '../components/moment/ErpField.vue'
import ErpTable from '../components/moment/ErpTable.vue'
import ErpWindow from '../components/moment/ErpWindow.vue'
import type { Action, Column, Step } from '../components/moment/types'

withDefaults(defineProps<{ id?: string }>(), { id: 'sale-still' })

// Aarav Textiles in Surat (24) sells fabric at 5% to Rangoli Apparels in Bengaluru (29), so the sale is interstate and carries IGST.
const steps: Step[] = [{ text: 'Submit the invoice, and the IRN and e‑Waybill land on it' }]

// Made up for the demo: 64 random hex characters, as long as a real IRN.
const irn = 'd08b1f0a908d9187567130829fd2b0e65137c7eb01fc3fb0fb005c95f96d09ad'
const script: Action[] = [{ do: 'ring', to: 'ewb-no' }]
const columns: Column[] = [{ label: 'Account Head', link: true, required: true }, 'Amount (INR)']
</script>

<template>
  <Moment :id="id" mode="still" crop :steps="steps" :script="script">
    <ErpWindow doctype="Sales Invoice" title="Rangoli Apparels Pvt Ltd" :status="{ text: 'Unpaid', tone: 'yellow' }">
      <ErpField label="IRN" :value="irn" kind="readonly" identifier data-crop />
      <ErpField label="e-Waybill No." value="231045218890" kind="readonly" k="ewb-no" data-crop />
      <ErpField label="Total (INR)" value="₹ 3,00,000.00" kind="readonly" data-crop />
      <ErpTable label="Sales Taxes and Charges" :columns="columns" :rows="[['Output Tax IGST - ATPL', '₹ 15,000.00']]" data-crop />
    </ErpWindow>
  </Moment>
</template>
