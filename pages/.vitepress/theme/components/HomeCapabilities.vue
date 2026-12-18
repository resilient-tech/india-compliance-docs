<script setup lang="ts">
import { computed, ref } from 'vue'
import sell from '../../../docs/configuration/assets/gst_on_service_invoice_taxes.png'
import buy from '../../../docs/configuration/assets/purchase_transaction_bill.png'
import eDocs from '../../../docs/ewaybill-and-einvoice/assets/generating_e_waybill_dialog.png'
import reconcile from '../../../docs/purchase-reconciliation/assets/reconciling_purchase_stills_match_summary.png'
import returns from '../../../docs/gst-reports/assets/gstr1_stills_books.png'
import tds from '../../../docs/configuration/assets/tds_configuration_stills_entries.png'
import reports from '../../../docs/gst-reports/assets/miscellaneous_reports_hsn_outward.png'

// shot.at is the part of the screenshot that the window shows, as CSS object-position; shot.height is the still's height at real size, up to the window's 440px.
const areas = [
  {
    id: 'sell',
    title: 'GST on sales',
    line: 'GST fills in on each sales invoice from the place of supply and the item. This includes exports, SEZ supplies and credit notes.',
    links: [
      { text: 'Sales transactions', link: '/docs/configuration/sales_transaction' },
      { text: 'Exports and SEZ', link: '/docs/configuration/exports_and_sez' },
      { text: 'Credit and debit notes', link: '/docs/configuration/credit_and_debit_notes' },
    ],
    shot: { src: sell, at: '0% 50%', height: 320, alt: 'Sales Taxes and Charges with the IGST account from the Output GST Out-state template' },
  },
  {
    id: 'buy',
    title: 'GST on purchases',
    line: 'Record GST and input tax credit on bills, imports and reverse charge purchases. Each bill shows its GSTR-2B status.',
    links: [
      { text: 'Purchase transactions', link: '/docs/configuration/purchase_transaction' },
      { text: 'Reverse charge', link: '/docs/configuration/reverse_charge' },
      { text: 'Imports', link: '/docs/configuration/import_and_bill_of_entry' },
    ],
    shot: { src: buy, at: '0% 100%', height: 440, alt: 'Purchase Invoice with the supplier invoice number and its 2A/2B status' },
  },
  {
    id: 'edocs',
    title: 'e-Invoice and e-Waybill',
    line: 'Generate the IRN and the e-Waybill from the invoice. You do not open the government portals.',
    links: [
      { text: 'Generate an e-Invoice', link: '/docs/ewaybill-and-einvoice/generating_e_invoice' },
      { text: 'Generate an e-Waybill', link: '/docs/ewaybill-and-einvoice/generating_e_waybill' },
      { text: 'Setup', link: '/docs/ewaybill-and-einvoice/gst_settings' },
    ],
    shot: { src: eDocs, at: '40% 0%', height: 440, alt: 'Generate e-Waybill dialog with the document details and the transporter' },
  },
  {
    id: 'reconcile',
    title: 'Reconcile purchases',
    line: 'Match your purchase invoices with GSTR-2B, and accept or reject your suppliers’ invoices in IMS.',
    links: [
      { text: 'Reconcile purchases', link: '/docs/purchase-reconciliation/reconciling_purchase' },
      { text: 'IMS', link: '/docs/gst-reports/gst_ims' },
      { text: 'Auto reconcile', link: '/docs/purchase-reconciliation/auto_reconcile' },
    ],
    shot: { src: reconcile, at: '0% 100%', height: 440, alt: 'Match Summary with exact matches, mismatches and invoices only in 2B or only in books' },
  },
  {
    id: 'returns',
    title: 'GST returns',
    line: 'Prepare GSTR-1, GSTR-3B and GSTR-9 from your books, and file GSTR-1 from ERPNext.',
    links: [
      { text: 'GSTR-1', link: '/docs/gst-reports/gstr1' },
      { text: 'GSTR-3B', link: '/docs/gst-reports/gstr3b' },
      { text: 'GSTR-9', link: '/docs/gst-reports/gstr9' },
    ],
    shot: { src: returns, at: '0% 0%', height: 440, alt: 'GSTR-1 Books tab with the summary for B2B, exports and credit notes' },
  },
  {
    id: 'tds',
    title: 'TDS',
    line: 'Deduct TDS on purchase invoices by category and threshold, and apply lower deduction certificates.',
    links: [
      { text: 'TDS setup', link: '/docs/configuration/tds_configuration' },
      { text: 'Lower deduction certificate', link: '/docs/miscellaneous/lower_deduction_certificate' },
    ],
    shot: { src: tds, at: '0% 100%', height: 318, alt: 'Tax Withholding Entries on a Purchase Invoice, one row for each bill' },
  },
  {
    id: 'reports',
    title: 'Reports and checks',
    line: 'GST registers, HSN summaries, GSTIN verification and an audit trail.',
    links: [
      { text: 'Find a GST report', link: '/docs/gst-reports/miscellaneous_reports' },
      { text: 'GSTIN verification', link: '/docs/miscellaneous/gstin_verification' },
      { text: 'Audit trail', link: '/docs/miscellaneous/audit_trail' },
    ],
    shot: { src: reports, at: '0% 50%', height: 292, alt: 'HSN-wise summary of outward supplies' },
  },
]

const activeId = ref(areas[0].id)
const active = computed(() => areas.find((area) => area.id === activeId.value)!)

// The first hover or focus loads every still, so the window never waits on a blank box.
let loaded = false
function show(id: string) {
  if (!loaded) {
    loaded = true
    for (const area of areas) new Image().srcset = `${area.shot.src} 2x`
  }
  activeId.value = id
}
</script>

<template>
  <div class="capabilities">
    <ul class="capability-list">
      <li
        v-for="area in areas"
        :key="area.id"
        class="capability"
        :class="{ 'is-active': area.id === activeId }"
        @mouseenter="show(area.id)"
        @focusin="show(area.id)"
      >
        <h3 class="capability-title">{{ area.title }}</h3>
        <p class="capability-line">{{ area.line }}</p>
        <p class="capability-links">
          <a v-for="link in area.links" :key="link.link" :href="link.link">{{ link.text }}</a>
        </p>
      </li>
    </ul>
    <!-- The same screenshots are on the pages that the links open; here they only show the screen. -->
    <figure class="capability-shot" aria-hidden="true">
      <Transition name="capability-shot" mode="out-in">
        <div :key="active.id">
          <img :srcset="`${active.shot.src} 2x`" :style="{ objectPosition: active.shot.at, height: `${active.shot.height}px` }" alt="" />
          <figcaption>{{ active.shot.alt }}</figcaption>
        </div>
      </Transition>
    </figure>
  </div>
</template>
