<script setup lang="ts">
import Moment from '../components/moment/Moment.vue'
import ErpButton from '../components/moment/ErpButton.vue'
import ErpDialog from '../components/moment/ErpDialog.vue'
import ErpField from '../components/moment/ErpField.vue'
import ErpWindow from '../components/moment/ErpWindow.vue'
import type { Action, Step } from '../components/moment/types'

withDefaults(defineProps<{ id?: string; mode?: 'animated' | 'still'; crop?: boolean }>(), { id: 'e-invoice-on-submit', mode: 'animated' })

// Submit asks for the IRN with the transport details, and by road the vehicle number completes them, so the e-Waybill comes back too.
// Product names keep a non-breaking hyphen, so e‑Invoice never breaks across lines.
const steps: Step[] = [
  { text: 'Add the vehicle number', note: 'The e‑Waybill needs it for goods by road' },
  { text: 'Submit the invoice', note: 'India Compliance sends it to the e‑Invoice portal' },
  { text: 'The IRN and e‑Waybill land on the invoice', note: 'The e‑Waybill comes with the e‑Invoice' },
]

// Made up for the demo: 64 random hex characters, as long as a real IRN.
const irn = 'd08b1f0a908d9187567130829fd2b0e65137c7eb01fc3fb0fb005c95f96d09ad'

// ERPNext marks a changed draft Not Saved until it is saved, and asks before it submits.
const script: Action[] = [
  { do: 'step', n: 1 },
  { do: 'wait', ms: 700 },
  { do: 'cursor', to: 'vehicle' },
  { do: 'click', on: 'vehicle' },
  { do: 'ring', to: 'vehicle', snap: true },
  { do: 'type', into: 'vehicle', text: 'GJ05BX4821' },
  { do: 'swap', k: 'status' },
  { do: 'swap', k: 'actions' },
  { do: 'wait', ms: 900 },
  { do: 'step', n: 2 },
  { do: 'cursor', to: 'save' },
  { do: 'ring', to: 'save', snap: true },
  { do: 'click', on: 'save' },
  { do: 'swap', k: 'status' },
  { do: 'swap', k: 'actions' },
  // Save turns into Submit under the cursor, so the ring stays on the button there.
  { do: 'ring', to: 'submit', snap: true },
  { do: 'wait', ms: 600 },
  { do: 'cursor', to: 'submit' },
  { do: 'click', on: 'submit' },
  { do: 'dialog', open: true },
  { do: 'wait', ms: 500 },
  { do: 'cursor', to: 'yes' },
  { do: 'ring', to: 'yes', snap: true },
  { do: 'click', on: 'yes' },
  // The ring holds on Yes long enough to read as the cause before it travels.
  { do: 'wait', ms: 150 },
  { do: 'step', n: 3 },
  { do: 'dialog', open: false },
  { do: 'swap', k: 'status' },
  { do: 'swap', k: 'actions' },
  { do: 'reveal', k: 'irn' },
  { do: 'ring', to: 'irn' },
  { do: 'wait', ms: 500 },
  { do: 'reveal', k: 'ewb-no' },
  { do: 'wait', ms: 150 },
  { do: 'ring', to: 'ewb-no' },
  { do: 'wait', ms: 3200 },
]
</script>

<template>
  <Moment :id="id" :mode="mode" :crop="crop" :steps="steps" :script="script">
    <ErpWindow
      doctype="Sales Invoice"
      title="Rangoli Apparels Pvt Ltd"
      status-k="status"
      :status="[
        { text: 'Draft', tone: 'red' },
        { text: 'Not Saved', tone: 'yellow' },
        { text: 'Draft', tone: 'red' },
        { text: 'Unpaid', tone: 'yellow' },
      ]"
    >
      <template #actions>
        <span class="erp-swap" data-k="actions" data-crop>
          <ErpButton label="Submit" primary />
          <ErpButton label="Save" primary k="save" />
          <ErpButton label="Submit" primary k="submit" />
          <span class="erp-btns">
            <ErpButton label="e-Invoice" dropdown />
            <ErpButton label="e-Waybill" dropdown />
          </span>
        </span>
      </template>
      <ErpField label="Vehicle No" value="GJ05BX4821" k="vehicle" data-crop />
      <ErpField label="Mode of Transport" value="Road" kind="select" data-crop />
      <ErpField label="Grand Total" value="₹ 3,15,000.00" kind="readonly" data-crop />
      <ErpField label="IRN" :value="irn" kind="readonly" :span="2" identifier k="irn" data-crop />
      <ErpField label="e-Waybill No." value="231045218890" kind="readonly" k="ewb-no" data-crop />
    </ErpWindow>
    <ErpDialog title="Confirm">
      <p data-value>Permanently Submit SINV-26-00037?</p>
      <template #footer>
        <ErpButton label="No" />
        <ErpButton label="Yes" primary k="yes" />
      </template>
    </ErpDialog>
  </Moment>
</template>
