<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Term from './Term.vue'
import { type Day, indiaToday, lastFinancialYear, monthName, nextDue, todayOnRail } from '../composables/gstMonth'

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

// A short form gets its meaning on its first use in the text; Term looks the meaning up.
// A heading has none: its dotted underline read as a spelling mark at that size.
const seen = new Set<string>()
const pieces = (text: string) =>
  whole(text).split(/\b(ITC|TDS|IMS)\b/).map((part, i) => ({ part, term: i % 2 === 1 && !seen.has(part) && !!seen.add(part) }))
const copy = Object.fromEntries(stops.map((stop) => [stop.id, { title: whole(stop.title), text: pieces(stop.text) }]))

const activeId = ref(stops[0].id)
const monthLong = ref('')
const monthShort = ref('')
// The example screens show the last month and the last financial year, so they never look out of date.
const period = ref('November')
const periodYear = ref(2026)
const financialYear = ref('2025-26')
const today = ref<Day>()
// The rail's end mark is the month's last day, so November ends at 30.
const lastDay = computed(() => (today.value ? new Date(Date.UTC(today.value.year, today.value.month, 0)).getUTCDate() : 31))
const due = ref<ReturnType<typeof nextDue>>()

let observer: IntersectionObserver | undefined
let settleTimer = 0

// A jump such as the End key can skip the middle band, so when scrolling stops, the stop across the middle, or else the nearest, wins.
function settle() {
  const middle = innerHeight / 2
  let best: HTMLElement | undefined
  let distance = Infinity
  document.querySelectorAll<HTMLElement>('.month-stop').forEach((el) => {
    const box = el.getBoundingClientRect()
    const d = box.top > middle ? box.top - middle : box.bottom < middle ? middle - box.bottom : 0
    if (d < distance) [best, distance] = [el, d]
  })
  if (best) activeId.value = best.dataset.stop!
}

// Safari has no scrollend event, so it settles once scrolling pauses.
function onScroll() {
  clearTimeout(settleTimer)
  settleTimer = window.setTimeout(settle, 150)
}

let stopListening = () => {}

onMounted(() => {
  const now = indiaToday()
  const { month, year } = now
  const last = month === 1 ? [year - 1, 12] : [year, month - 1]
  monthLong.value = monthName(year, month)
  monthShort.value = monthName(year, month, 'short')
  today.value = now
  period.value = monthName(last[0], last[1])
  periodYear.value = last[0]
  financialYear.value = lastFinancialYear(now)
  due.value = nextDue(now)

  // The stop across the middle of the screen lights its date on the rail and on the phone strip; the band only says when to look.
  observer = new IntersectionObserver(settle, { rootMargin: '-45% 0px -45% 0px' })
  document.querySelectorAll('.month-stop').forEach((el) => observer!.observe(el))
  const [event, handler] = 'onscrollend' in window ? ['scrollend', settle] : ['scroll', onScroll]
  window.addEventListener(event, handler, { passive: true })
  stopListening = () => window.removeEventListener(event, handler)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  stopListening()
  clearTimeout(settleTimer)
})

const active = () => stops.find((stop) => stop.id === activeId.value)!

// GSTR-9 is due on 31 December, so in December its date on the rail is the 31st.
const yearDay = computed(() => (today.value?.month === 12 ? 31 : 99))
const dates = computed(() => [
  { stop: 'sale', day: 0, text: 'Daily' },
  { stop: 'gstr1', day: 11, text: '11' },
  { stop: 'gstr2b', day: 14, text: '14' },
  { stop: 'gstr3b', day: 20, text: '20' },
  { stop: 'gstr9', day: yearDay.value, text: yearDay.value === 31 ? '31' : 'Yearly' },
])
const keyDays = computed(() => dates.value.map((date) => date.day).filter((day) => day > 0 && day < 99))
const ends = computed(() => (yearDay.value === 31 ? [1] : [1, lastDay.value]))
const onRail = computed(() => (today.value ? todayOnRail(today.value, keyDays.value, ends.value) : undefined))
const plainDays = computed(() => ends.value.filter((day) => !onRail.value?.hidePlain.includes(day)))
// The marker shows from the first paint; at Daily it is the dot alone, with no date lit.
const markerDay = () => (active().id === 'gstr9' ? yearDay.value : active().day)
const isActive = (id: string) => active().short === stops.find((stop) => stop.id === id)!.short
const isDue = (id: string) => due.value?.stop === id
const title = (id: string) => stops.find((stop) => stop.id === id)!.title
// The tint alone said nothing to a screen reader or at a glance; the hidden text says when, the strip says "Due".
const dueNote = (id: string) => (isDue(id) ? `, ${due.value!.text}` : '')
// A link's name starts with the date it shows, so a reader who says "click 20" reaches it; the rest is hidden text, not aria-label.
const more = (id: string) => `: ${title(id)}${dueNote(id)}`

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
        <li v-if="monthShort" class="month-strip-name">{{ monthShort }}</li>
        <li v-for="date in dates" :key="date.stop">
          <a
            :href="`#stop-${date.stop}`"
            :class="{ 'is-active': isActive(date.stop), 'is-due': isDue(date.stop) }"
            :aria-current="isActive(date.stop) ? 'location' : undefined"
            @click="go($event, date.stop)"
          >{{ date.stop === 'gstr9' ? 'Yearly' : date.text }}<span class="visually-hidden">{{ more(date.stop) }}</span><span v-if="isDue(date.stop)" class="month-strip-due" aria-hidden="true">Due</span></a>
        </li>
      </ol>
    </nav>

    <nav class="month-rail vp-raw" aria-label="Dates">
      <div class="month-rail-track">
        <div aria-hidden="true">
          <span v-if="monthLong" class="month-name">{{ monthLong }}</span>
          <!-- A bare 1 read as a stray mark, so the ends of the month carry its name. -->
          <template v-if="monthShort">
            <span v-for="day in plainDays" :key="day" class="month-tick" :style="{ top: top(day) }">{{ day }} {{ monthShort }}</span>
          </template>
          <template v-if="today && !onRail?.key">
            <span class="month-today" :style="{ top: top(today.day) }">Today, {{ today.day }}</span>
            <span class="month-today-dot" :style="{ top: top(today.day) }" />
          </template>
          <span class="month-marker" :style="{ top: top(markerDay()) }" />
        </div>
        <ol>
          <li v-for="date in dates" :key="date.stop" :style="{ top: top(date.day) }">
            <a
              class="month-tick is-key"
              :class="{ 'is-word': !date.day || date.day === 99, 'is-due': isDue(date.stop) }"
              :href="`#stop-${date.stop}`"
              :aria-current="isActive(date.stop) ? 'location' : undefined"
              @click="go($event, date.stop)"
            ><span class="month-tick-day">{{ date.text }}</span><span v-if="date.day === 31" class="month-tick-note"><span class="visually-hidden">, </span>Yearly</span><span class="visually-hidden">{{ more(date.stop) }}</span><span v-if="date.day === onRail?.key" class="month-tick-today" :aria-hidden="isDue(date.stop) || undefined"><span class="visually-hidden">, </span>{{ onRail.note }}</span></a>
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
            <span v-if="isDue(stop.id)" class="month-next">{{ due!.text }}</span>
          </p>
          <h2 :id="`stop-${stop.id}`" tabindex="-1">
            {{ copy[stop.id].title }}
          </h2>
          <p class="month-text">
            <template v-for="(piece, i) in copy[stop.id].text" :key="i"><Term v-if="piece.term">{{ piece.part }}</Term><template v-else>{{ piece.part }}</template></template>
          </p>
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
