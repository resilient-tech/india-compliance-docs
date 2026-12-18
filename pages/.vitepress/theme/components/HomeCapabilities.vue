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
  { id: 'sell', title: 'GST on sales', line: 'GST fills in on each sales invoice.', link: '/docs/configuration/sales_transaction', shot: { src: sell, at: '0% 50%', height: 320 } },
  { id: 'buy', title: 'GST on purchases', line: 'Record GST and input tax credit on each bill.', link: '/docs/configuration/purchase_transaction', shot: { src: buy, at: '0% 100%', height: 440 } },
  { id: 'edocs', title: 'e-Invoice and e-Waybill', line: 'Generate both from the invoice.', link: '/docs/ewaybill-and-einvoice/generating_e_invoice', shot: { src: eDocs, at: '40% 0%', height: 440 } },
  { id: 'reconcile', title: 'Reconcile purchases', line: 'Match your bills with GSTR-2B and IMS.', link: '/docs/purchase-reconciliation/reconciling_purchase', shot: { src: reconcile, at: '0% 100%', height: 440 } },
  { id: 'returns', title: 'GST returns', line: 'Prepare GSTR-1, GSTR-3B and GSTR-9 from your books.', link: '/docs/gst-reports/gstr1', shot: { src: returns, at: '0% 0%', height: 440 } },
  { id: 'tds', title: 'TDS', line: 'Deduct TDS on purchase invoices.', link: '/docs/configuration/tds_configuration', shot: { src: tds, at: '0% 100%', height: 318 } },
  { id: 'reports', title: 'Reports', line: 'GST registers, HSN summaries and more.', link: '/docs/gst-reports/miscellaneous_reports', shot: { src: reports, at: '0% 50%', height: 292 } },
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
      <li v-for="area in areas" :key="area.id" :class="{ 'is-active': area.id === activeId }">
        <a :href="area.link" class="capability" @mouseenter="show(area.id)" @focus="show(area.id)">
          <span class="capability-title">{{ area.title }}</span>
          <span class="capability-line">{{ area.line }}</span>
        </a>
      </li>
    </ul>
    <!-- The same screenshots are on the pages that the links open; here they only show the screen. -->
    <figure class="capability-shot" aria-hidden="true">
      <Transition name="capability-shot" mode="out-in">
        <img :key="active.id" :srcset="`${active.shot.src} 2x`" :style="{ objectPosition: active.shot.at, height: `${active.shot.height}px` }" alt="" />
      </Transition>
    </figure>
  </div>
</template>
