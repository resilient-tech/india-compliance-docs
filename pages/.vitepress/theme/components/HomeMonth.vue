<script setup lang="ts">
import { onMounted, ref } from 'vue'

// Standard dates for a monthly filer; extensions come from the government and are not shown.
const stops = [
  {
    id: 'daily',
    day: 'Daily',
    what: 'Raise invoices with GST, and generate the e-Invoice and the e-Waybill',
    links: [
      { text: 'Sales', link: '/docs/configuration/sales_transaction' },
      { text: 'e-Invoice', link: '/docs/ewaybill-and-einvoice/generating_e_invoice' },
      { text: 'e-Waybill', link: '/docs/ewaybill-and-einvoice/generating_e_waybill' },
    ],
  },
  {
    id: 'gstr1',
    day: '11',
    what: 'File GSTR-1 for the last month',
    links: [{ text: 'GSTR-1', link: '/docs/gst-reports/gstr1' }],
  },
  {
    id: 'gstr2b',
    day: '14',
    what: 'GSTR-2B is ready. Reconcile purchases and act on invoices in IMS',
    links: [
      { text: 'Reconcile purchases', link: '/docs/purchase-reconciliation/reconciling_purchase' },
      { text: 'IMS', link: '/docs/gst-reports/gst_ims' },
    ],
  },
  {
    id: 'gstr3b',
    day: '20',
    what: 'File GSTR-3B for the last month',
    links: [{ text: 'GSTR-3B', link: '/docs/gst-reports/gstr3b' }],
  },
]

const nextId = ref('')
const nextText = ref('')

// The date in India, so a reader abroad or near midnight sees the right return.
onMounted(() => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'numeric', year: 'numeric' })
      .formatToParts(new Date())
      .map((p) => [p.type, Number(p.value)]),
  )
  const monthName = (year: number, month: number) =>
    new Date(Date.UTC(year, month - 1, 1)).toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' })
  const { day, month, year } = parts
  const last = month === 1 ? [year - 1, 12] : [year, month - 1]
  if (day <= 11) {
    nextId.value = 'gstr1'
    nextText.value = `GSTR-1 for ${monthName(last[0], last[1])}, by 11 ${monthName(year, month)}`
  } else if (day <= 20) {
    nextId.value = 'gstr3b'
    nextText.value = `GSTR-3B for ${monthName(last[0], last[1])}, by 20 ${monthName(year, month)}`
  } else {
    const next = month === 12 ? [year + 1, 1] : [year, month + 1]
    nextId.value = 'gstr1'
    nextText.value = `GSTR-1 for ${monthName(year, month)}, by 11 ${monthName(next[0], next[1])}`
  }
})
</script>

<template>
  <section class="gst-month" aria-labelledby="gst-month-title">
    <h2 id="gst-month-title" class="gst-month-title">Your GST month</h2>
    <p class="gst-month-note">The dates for a monthly filer. A QRMP filer has other dates.</p>
    <ol class="gst-month-stops">
      <li v-for="stop in stops" :key="stop.id" class="gst-month-stop" :class="{ 'is-next': stop.id === nextId }">
        <span class="gst-month-day" :class="{ 'is-word': stop.day === 'Daily' }">{{ stop.day }}</span>
        <span class="gst-month-body">
          <span class="gst-month-what">{{ stop.what }}</span>
          <span class="gst-month-links">
            <a v-for="link in stop.links" :key="link.link" :href="link.link">{{ link.text }}</a>
          </span>
        </span>
      </li>
    </ol>
    <p class="gst-month-next" aria-live="polite">
      <template v-if="nextText">Next due: <strong>{{ nextText }}</strong>.</template>
    </p>
    <p class="gst-month-fine">
      GSTR-9 for the last financial year is due by 31 December. The government can extend a date, so check the GST Portal.
    </p>
  </section>
</template>
