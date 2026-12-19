<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Term from './Term.vue'
import SaleStill from '../../../../shared/moments/SaleStill.vue'
import BillStill from '../../../../shared/moments/BillStill.vue'
import Gstr1Still from '../../../../shared/moments/Gstr1Still.vue'
import Gstr2bStill from '../../../../shared/moments/Gstr2bStill.vue'
import Gstr3bStill from '../../../../shared/moments/Gstr3bStill.vue'
import Gstr9Still from '../../../../shared/moments/Gstr9Still.vue'
import { type Day, indiaToday, lastFinancialYear, monthName, nextDue, shownMonths, todayOnRail } from '../composables/gstMonth'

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
    label: 'Example Purchase Invoice with IGST as the ITC to claim, and TDS deducted',
  },
  {
    id: 'gstr1', day: 11, short: '11', when: '11th', title: 'File GSTR-1',
    text: 'Prepared from your sales, then uploaded and filed with an OTP, without leaving ERPNext.',
    link: { text: 'GSTR-1', href: '/docs/gst-reports/gstr1' },
    label: 'Example filed GSTR-1 with its B2B and export invoices',
  },
  {
    id: 'gstr2b', day: 14, short: '14', when: '14th', title: 'Match with GSTR-2B',
    text: 'Match your purchases with GSTR-2B, and accept or reject supplier invoices in IMS.',
    link: { text: 'Reconcile purchases', href: '/docs/purchase-reconciliation/reconciling_purchase' },
    label: 'Example match summary against GSTR-2B: 2 bills match exactly and 1 is only in your books',
  },
  {
    id: 'gstr3b', day: 20, short: '20', when: '20th', title: 'Check GSTR-3B',
    text: 'Filled from your books. Check it against the GST Portal, then file it there.',
    link: { text: 'GSTR-3B', href: '/docs/gst-reports/gstr3b' },
    label: 'Example GSTR-3B Details: the ITC of the 2 matched bills and of an import of services, and the total',
  },
  {
    id: 'gstr9', day: 99, short: 'Yearly', when: 'Once a year, by 31 December', title: 'Fill GSTR-9',
    text: 'Your GST reports give the amount for each table of the annual return.',
    link: { text: 'GSTR-9', href: '/docs/gst-reports/gstr9' },
    label: 'Example GST Sales Register for the last financial year, with the sales for tables 4 and 5 of GSTR-9',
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
// The example screens follow today, so they never look out of date: the last financial year, GSTR-1 for a month already filed,
// and the match and GSTR-3B for a month whose GSTR-2B is out, so no screen runs ahead of the due tags.
const financialYear = ref('2025-26')
const filed = ref({ month: 11, year: 2026 })
const matched = ref({ month: 11, year: 2026 })
const matchedLast = ref(true)
const checked = ref({ month: 11, year: 2026 })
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
  monthLong.value = monthName(year, month)
  monthShort.value = monthName(year, month, 'short')
  today.value = now
  financialYear.value = lastFinancialYear(now)
  const shown = shownMonths(now)
  filed.value = shown.filed
  matched.value = shown.matched
  matchedLast.value = shown.matchedLast
  checked.value = shown.checked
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
          <SaleStill v-if="stop.id === 'sale'" />
          <BillStill v-else-if="stop.id === 'bill'" />
          <Gstr1Still v-else-if="stop.id === 'gstr1'" :month="monthName(filed.year, filed.month)" :year="filed.year" />
          <Gstr2bStill v-else-if="stop.id === 'gstr2b'" :month="matched.month" :year="matched.year" :last-month="matchedLast" />
          <Gstr3bStill v-else-if="stop.id === 'gstr3b'" :month="monthName(checked.year, checked.month)" :year="checked.year" />
          <Gstr9Still v-else :financial-year="financialYear" />
        </figure>
      </section>

      <p class="month-note">Dates are for monthly filers. If you file every quarter, GSTR-1 is due by the 13th and GSTR-3B by the 22nd or 24th of the month after the quarter.</p>
    </div>
  </div>
</template>
