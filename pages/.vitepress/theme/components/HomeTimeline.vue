<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

// day: where the stop sits on the rail; 0 is every day, and the annual return sits below the month.
const stops = [
  {
    id: 'sale', day: 0, short: 'Daily', when: 'Daily', title: 'GST on every sale',
    text: 'GST fills in on the invoice. When you submit, India Compliance generates the e-Invoice and the e-Waybill, if applicable.',
    link: { text: 'Sales invoices', href: '/docs/configuration/sales_transaction' },
    label: 'Example Sales Invoice with IGST, its e-Invoice generated and its e-Waybill number',
  },
  {
    id: 'bill', day: 0, short: 'Daily', when: 'Daily', title: 'ITC on every bill',
    text: 'Each bill shows the input tax credit that you can claim. TDS is deducted when it applies.',
    link: { text: 'Purchase invoices', href: '/docs/configuration/purchase_transaction' },
    label: 'Example Purchase Invoice with IGST, the ITC to claim and TDS deducted',
  },
  {
    id: 'gstr1', day: 11, short: '11', when: '11th', title: 'File GSTR-1',
    text: 'Prepared from your sales, then uploaded and filed with an OTP, without leaving ERPNext.',
    link: { text: 'GSTR-1', href: '/docs/gst-reports/gstr1' },
    label: 'Example GSTR-1 for last month, generated, uploaded and filed',
  },
  {
    id: 'gstr2b', day: 14, short: '14', when: '14th', title: 'Match with GSTR-2B',
    text: 'Match your purchases with GSTR-2B, and accept or reject supplier invoices in IMS.',
    link: { text: 'Reconcile purchases', href: '/docs/purchase-reconciliation/reconciling_purchase' },
    label: 'Example match summary of purchases against GSTR-2B',
  },
  {
    id: 'gstr3b', day: 20, short: '20', when: '20th', title: 'Check GSTR-3B',
    text: 'Filled from your books. Check it against the GST Portal, then file it there.',
    link: { text: 'GSTR-3B', href: '/docs/gst-reports/gstr3b' },
    label: 'Example GSTR-3B for last month with the tax to pay',
  },
  {
    id: 'gstr9', day: 99, short: 'Yearly', when: 'Once a year, by 31 December', title: 'Fill GSTR-9',
    text: 'Your GST reports give the amount for each table of the annual return.',
    link: { text: 'GSTR-9', href: '/docs/gst-reports/gstr9' },
    label: 'Example GSTR-9 tables and the reports that give their amounts',
  },
]

// Every day sits above the month, the month runs from 18% to 84% of the rail, and the annual return sits apart at the bottom.
const top = (day: number) => (day === 0 ? '8%' : day === 99 ? '96%' : `${18 + ((day - 1) / 30) * 66}%`)

// A word like e-Invoice never breaks at its hyphen.
const whole = (text: string) => text.replace(/e-(Invoice|Waybill)/g, 'e\u2011$1')

const activeId = ref(stops[0].id)
const monthName = ref('')
// The example screens show the last month and the last financial year, so they never look out of date.
const period = ref('November')
const periodYear = ref(2026)
const financialYear = ref('2025-26')
const today = ref(0)
const thisMonth = ref(0)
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
  monthName.value = name(year, month)
  today.value = day
  thisMonth.value = month
  period.value = name(last[0], last[1])
  periodYear.value = last[0]
  const fyStart = month >= 4 ? year - 1 : year - 2
  financialYear.value = `${fyStart}-${String((fyStart + 1) % 100).padStart(2, '0')}`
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

  // The stop in the middle of the screen lights its date on the rail and on the phone strip.
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) activeId.value = (entry.target as HTMLElement).dataset.stop!
      }
    },
    { rootMargin: '-45% 0px -45% 0px' },
  )
  document.querySelectorAll('.month-stop').forEach((el) => observer!.observe(el))
})

onBeforeUnmount(() => observer?.disconnect())

const active = () => stops.find((stop) => stop.id === activeId.value)!

// GSTR-9 is due on 31 December, so in December its date on the rail is the 31st.
const yearDay = computed(() => (thisMonth.value === 12 ? 31 : 99))
const dates = computed(() => [
  { stop: 'sale', day: 0, text: 'Daily' },
  { stop: 'gstr1', day: 11, text: '11' },
  { stop: 'gstr2b', day: 14, text: '14' },
  { stop: 'gstr3b', day: 20, text: '20' },
  { stop: 'gstr9', day: yearDay.value, text: yearDay.value === 31 ? '31' : 'Yearly' },
])
const plainDays = computed(() => (yearDay.value === 31 ? [1] : [1, 31]))
const markerDay = () => (active().id === 'gstr9' ? yearDay.value : active().day)
// Today on a marked day labels that day; on any other day it gets its own tick, so it never reads as a due date.
const todayOnTick = computed(() => [1, 11, 14, 20, 31].includes(today.value))
const isActive = (id: string) => active().short === stops.find((stop) => stop.id === id)!.short
const title = (id: string) => stops.find((stop) => stop.id === id)!.title

// The date scrolls its stop to the middle of the screen, where the stop lights up, and moves the focus to its heading.
function go(event: MouseEvent, id: string) {
  // A modified click opens the stop in a new tab or window, as on any link.
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(`stop-${id}`)?.focus({ preventScroll: true })
  document.querySelector(`[data-stop="${id}"]`)?.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' })
}
</script>

<template>
  <div class="month">
    <!-- vp-raw keeps the router from taking the click, so the stop scrolls to the middle and not under the nav bar. -->
    <nav class="month-strip vp-raw" aria-label="Dates">
      <ol>
        <li v-for="date in dates" :key="date.stop">
          <a
            :href="`#stop-${date.stop}`"
            :class="{ 'is-active': isActive(date.stop) }"
            :aria-current="isActive(date.stop) ? 'location' : undefined"
            :aria-label="`${date.stop === 'gstr9' ? 'Yearly' : date.text}: ${title(date.stop)}`"
            @click="go($event, date.stop)"
          >{{ date.stop === 'gstr9' ? 'Yearly' : date.text }}</a>
        </li>
      </ol>
    </nav>

    <nav class="month-rail vp-raw" aria-label="Dates">
      <div class="month-rail-track">
        <div aria-hidden="true">
          <span class="month-name">{{ monthName }}</span>
          <span v-for="day in plainDays" :key="day" class="month-tick" :style="{ top: top(day) }">{{ day }}</span>
          <template v-if="today">
            <span v-if="todayOnTick" class="month-today is-on-tick" :class="{ 'is-plain': plainDays.includes(today) }" :style="{ top: top(today) }">Today</span>
            <template v-else>
              <span class="month-today" :style="{ top: top(today) }">Today, {{ today }}</span>
              <span class="month-today-dot" :style="{ top: top(today) }" />
            </template>
          </template>
          <span v-if="markerDay()" class="month-marker" :style="{ top: top(markerDay()) }" />
        </div>
        <ol>
          <li v-for="date in dates" :key="date.stop" :style="{ top: top(date.day) }">
            <a
              class="month-tick is-key"
              :class="{ 'is-word': !date.day || date.day === 99 }"
              :href="`#stop-${date.stop}`"
              :aria-current="isActive(date.stop) ? 'location' : undefined"
              :aria-label="`${date.day === 31 ? '31, Yearly' : date.text}: ${title(date.stop)}`"
              @click="go($event, date.stop)"
            >{{ date.text }}<span v-if="date.day === 31" class="month-tick-note">Yearly</span></a>
          </li>
        </ol>
      </div>
    </nav>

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
          <h2 :id="`stop-${stop.id}`" tabindex="-1">{{ whole(stop.title) }}</h2>
          <p class="month-text">{{ whole(stop.text) }}</p>
          <a class="month-link" :href="stop.link.href">{{ stop.link.text }}</a>
        </div>

        <figure class="screen" role="img" :aria-label="stop.label">
          <template v-if="stop.id === 'sale'">
            <div class="screen-head"><b>Sales Invoice</b><span>SINV-26-00037</span><em class="chip">e-Invoice generated</em></div>
            <dl class="screen-fields">
              <div><dt>Customer</dt><dd>Rangoli Apparels Pvt Ltd</dd></div>
              <div><dt>Place of supply</dt><dd>29-Karnataka</dd></div>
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
              <div><dt>Professional fees</dt><dd>₹ 60,000.00</dd></div>
            </dl>
            <div class="screen-rows">
              <div><span>IGST 18%</span><b>₹ 10,800.00</b></div>
              <div class="ring"><span>ITC you can claim</span><b>₹ 10,800.00</b></div>
              <div><span>TDS on professional fees, 10%</span><b>₹ 6,000.00</b></div>
            </div>
          </template>

          <template v-else-if="stop.id === 'gstr1'">
            <div class="screen-head"><b>GSTR-1</b><span>{{ period }} {{ periodYear }}</span></div>
            <ol class="screen-steps">
              <li>Generated</li>
              <li>Uploaded</li>
              <li class="ring">Filed</li>
            </ol>
            <div class="screen-rows">
              <div><span>B2B, 42 invoices</span><b>₹ 18,40,000.00</b></div>
              <div><span>Exports, 3 invoices</span><b>₹ 2,75,000.00</b></div>
              <div><span>Credit notes, 2</span><b>– ₹ 36,000.00</b></div>
            </div>
          </template>

          <template v-else-if="stop.id === 'gstr2b'">
            <div class="screen-head"><b>Purchase Reconciliation</b><span>GSTR-2B, {{ period }}</span></div>
            <div class="screen-bars">
              <div class="ring"><span>Exact match</span><i style="--w: 84%" /><b>38</b></div>
              <div><span>Suggested match</span><i style="--w: 7%" /><b>3</b></div>
              <div><span>Mismatch</span><i class="warn" style="--w: 2%" /><b>1</b></div>
              <div><span>Only in GSTR-2B</span><i class="warn" style="--w: 2%" /><b>1</b></div>
              <div><span>Only in your books</span><i class="warn" style="--w: 4%" /><b>2</b></div>
            </div>
          </template>

          <template v-else-if="stop.id === 'gstr3b'">
            <div class="screen-head"><b>GSTR-3B</b><span>{{ period }} {{ periodYear }}</span><em class="chip">From your books</em></div>
            <div class="screen-rows">
              <div><span>3.1(a) Tax on outward supplies</span><b>₹ 4,12,500.00</b></div>
              <div><span>4(A)(5) All other ITC</span><b>₹ 2,96,300.00</b></div>
              <div class="ring"><span>Tax to pay in cash</span><b>₹ 1,16,200.00</b></div>
            </div>
          </template>

          <template v-else>
            <div class="screen-head"><b>GSTR-9</b><span>{{ financialYear }}</span></div>
            <div class="screen-rows is-checks">
              <div><span>Tables 4 and 5</span><b>GST Sales Register</b></div>
              <div><span>Table 6</span><b>Summary of ITC Availed</b></div>
              <div><span>Table 17</span><b>HSN-wise Summary</b></div>
            </div>
          </template>
        </figure>
      </section>

      <p class="month-note">Dates are for monthly filers. If you file every quarter, GSTR-1 is due by the 13th and GSTR-3B by the 22nd or 24th of the month after the quarter.</p>
    </div>
  </div>
</template>
