<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// at: the day of the month where the stop sits on the rail.
const stops = [
  {
    id: 'sale', at: 1, when: 'Every sale', title: 'GST on every invoice',
    text: 'India Compliance picks the GST from the place of supply and the item. When you submit, it gets the IRN and the e-Waybill, if they apply.',
    link: { text: 'Sales invoices', href: '/docs/configuration/sales_transaction' },
    label: 'Example Sales Invoice with IGST, its e-Invoice generated and its e-Waybill number',
  },
  {
    id: 'bill', at: 4, when: 'Every bill', title: 'ITC and TDS on every bill',
    text: 'Each purchase records the input tax credit that you can claim, and deducts TDS when it applies.',
    link: { text: 'Purchase invoices', href: '/docs/configuration/purchase_transaction' },
    label: 'Example Purchase Invoice with eligible ITC and TDS deducted',
  },
  {
    id: 'gstr1', at: 11, when: '11th', title: 'File GSTR-1 from ERPNext',
    text: 'India Compliance prepares GSTR-1 from your sales, uploads it to the GST Portal and files it.',
    link: { text: 'GSTR-1', href: '/docs/gst-reports/gstr1' },
    label: 'Example GSTR-1 for November, generated, uploaded and filed',
  },
  {
    id: 'gstr2b', at: 14, when: '14th', title: 'Match your bills with GSTR-2B',
    text: 'Download GSTR-2B, match it with your purchases, and accept or reject your suppliers’ invoices in IMS.',
    link: { text: 'Reconcile purchases', href: '/docs/purchase-reconciliation/reconciling_purchase' },
    label: 'Example match summary of purchases against GSTR-2B',
  },
  {
    id: 'gstr3b', at: 20, when: '20th', title: 'GSTR-3B, ready to file',
    text: 'GSTR-3B comes from your books. Compare it with the GST Portal, then file it there.',
    link: { text: 'GSTR-3B', href: '/docs/gst-reports/gstr3b' },
    label: 'Example GSTR-3B for November with the tax payable',
  },
  {
    id: 'gstr9', at: 31, when: '31 December', title: 'GSTR-9 from the same books',
    text: 'Fill your annual return from the GST reports for the year.',
    link: { text: 'GSTR-9', href: '/docs/gst-reports/gstr9' },
    label: 'Example GSTR-9 tables and the reports that fill them',
  },
]

const ticks = [1, 7, 11, 14, 20, 25, 31]
const top = (day: number) => `${((day - 1) / 30) * 100}%`

const activeId = ref(stops[0].id)
const activeAt = ref(stops[0].at)
const today = ref(0)
const nextId = ref('')
const nextText = ref('')

let observer: IntersectionObserver | undefined

onMounted(() => {
  // The date in India, so a reader abroad or near midnight sees the right return.
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'numeric', year: 'numeric' })
      .formatToParts(new Date())
      .map((p) => [p.type, Number(p.value)]),
  )
  const name = (year: number, month: number) =>
    new Date(Date.UTC(year, month - 1, 1)).toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' })
  const { day, month, year } = parts
  const last = month === 1 ? [year - 1, 12] : [year, month - 1]
  today.value = day
  if (day <= 11) {
    nextId.value = 'gstr1'
    nextText.value = `11 ${name(year, month)}, for ${name(last[0], last[1])}`
  } else if (day > 20) {
    const next = month === 12 ? [year + 1, 1] : [year, month + 1]
    nextId.value = 'gstr1'
    nextText.value = `11 ${name(next[0], next[1])}, for ${name(year, month)}`
  } else {
    nextId.value = 'gstr3b'
    nextText.value = `20 ${name(year, month)}, for ${name(last[0], last[1])}`
  }

  // The stop nearest the middle of the screen moves the marker on the rail.
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const stop = stops.find((s) => s.id === (entry.target as HTMLElement).dataset.stop)
        if (stop) {
          activeId.value = stop.id
          activeAt.value = stop.at
        }
      }
    },
    { rootMargin: '-45% 0px -45% 0px' },
  )
  document.querySelectorAll('.month-stop').forEach((el) => observer!.observe(el))
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="month">
    <div class="month-rail" aria-hidden="true">
      <div class="month-rail-track">
        <span
          v-for="tick in ticks"
          :key="tick"
          class="month-tick"
          :class="{ 'is-key': [11, 14, 20, 31].includes(tick) }"
          :style="{ top: top(tick) }"
        >{{ tick }}</span>
        <span v-if="today" class="month-today" :style="{ top: top(today) }">Today</span>
        <span class="month-marker" :style="{ top: top(activeAt) }" />
      </div>
    </div>

    <div class="month-stops">
      <section
        v-for="stop in stops"
        :key="stop.id"
        class="month-stop"
        :class="{ 'is-active': stop.id === activeId }"
        :data-stop="stop.id"
        :aria-labelledby="`stop-${stop.id}`"
      >
        <div class="month-copy">
          <p class="month-when">
            {{ stop.when }}
            <span v-if="stop.id === nextId" class="month-next">Next due {{ nextText }}</span>
          </p>
          <h2 :id="`stop-${stop.id}`">{{ stop.title }}</h2>
          <p class="month-text">{{ stop.text }}</p>
          <a class="month-link" :href="stop.link.href">{{ stop.link.text }}</a>
        </div>

        <figure class="screen" role="img" :aria-label="stop.label">
          <template v-if="stop.id === 'sale'">
            <div class="screen-head"><b>Sales Invoice</b><span>SINV-26-00037</span><em class="chip">e-Invoice generated</em></div>
            <dl class="screen-fields">
              <div><dt>Customer</dt><dd>Rangoli Apparels Pvt Ltd</dd></div>
              <div><dt>Place of supply</dt><dd>27-Maharashtra</dd></div>
              <div><dt>e-Waybill</dt><dd><span class="ring">2310 4521 8890</span></dd></div>
            </dl>
            <div class="screen-rows">
              <div><span>Taxable value</span><b>₹ 3,00,000.00</b></div>
              <div><span>IGST 5%</span><b>₹ 15,000.00</b></div>
            </div>
          </template>

          <template v-else-if="stop.id === 'bill'">
            <div class="screen-head"><b>Purchase Invoice</b><span>PINV-26-00031</span><em class="chip">GSTIN active</em></div>
            <dl class="screen-fields">
              <div><dt>Supplier</dt><dd>Frappe Technologies Pvt Ltd</dd></div>
              <div><dt>Bill amount</dt><dd>₹ 10,000.00</dd></div>
            </dl>
            <div class="screen-rows">
              <div><span>CGST 9% + SGST 9%</span><b>₹ 1,800.00</b></div>
              <div class="ring"><span>ITC you can claim</span><b>₹ 1,800.00</b></div>
              <div><span>TDS, section 194J at 10%</span><b>₹ 1,000.00</b></div>
            </div>
          </template>

          <template v-else-if="stop.id === 'gstr1'">
            <div class="screen-head"><b>GSTR-1</b><span>November 2026</span></div>
            <ol class="screen-steps">
              <li class="done">Generated</li>
              <li class="done">Uploaded</li>
              <li class="done ring">Filed</li>
            </ol>
            <div class="screen-rows">
              <div><span>B2B, 42 invoices</span><b>₹ 18,40,000.00</b></div>
              <div><span>Exports, 3 invoices</span><b>₹ 2,75,000.00</b></div>
              <div><span>Credit notes, 2</span><b>– ₹ 36,000.00</b></div>
            </div>
          </template>

          <template v-else-if="stop.id === 'gstr2b'">
            <div class="screen-head"><b>Purchase Reconciliation</b><span>GSTR-2B, November</span></div>
            <div class="screen-bars">
              <div class="ring"><span>Exact match</span><i style="--w: 88%" /><b>38</b></div>
              <div><span>Suggested match</span><i style="--w: 8%" /><b>3</b></div>
              <div><span>Mismatch</span><i class="warn" style="--w: 3%" /><b>1</b></div>
              <div><span>Only in GSTR-2B</span><i class="warn" style="--w: 3%" /><b>1</b></div>
              <div><span>Only in your books</span><i class="warn" style="--w: 5%" /><b>2</b></div>
            </div>
          </template>

          <template v-else-if="stop.id === 'gstr3b'">
            <div class="screen-head"><b>GSTR-3B</b><span>November 2026</span><em class="chip">Same as the GST Portal</em></div>
            <div class="screen-rows">
              <div><span>3.1(a) Outward taxable supplies</span><b>₹ 4,12,500.00</b></div>
              <div><span>4(A)(5) All other ITC</span><b>₹ 2,96,300.00</b></div>
              <div class="ring"><span>Tax to pay in cash</span><b>₹ 1,16,200.00</b></div>
            </div>
          </template>

          <template v-else>
            <div class="screen-head"><b>GSTR-9</b><span>2025-26</span></div>
            <div class="screen-rows is-checks">
              <div><span>Tables 4 and 5</span><b>GST Sales Register</b></div>
              <div><span>Table 6</span><b>Summary of ITC Availed</b></div>
              <div><span>Table 17</span><b>HSN-wise Summary</b></div>
            </div>
          </template>
        </figure>
      </section>

      <p class="month-note">These are the dates for monthly returns. If you file every quarter, GSTR-1 is due by the 13th and GSTR-3B by the 22nd or 24th.</p>
    </div>
  </div>
</template>
