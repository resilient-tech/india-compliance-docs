---
layout: home
title: GST in ERPNext, from invoice to return
description: India Compliance puts the right GST on every invoice and bill in ERPNext, gets the e-Invoice and e-Waybill when you submit, and makes your GST returns from the same books. Free and open source.
---

<script setup>
import EInvoiceOnSubmit from '../shared/moments/EInvoiceOnSubmit.vue'
import Gstr1Still from '../shared/moments/Gstr1Still.vue'
import CopyCode from './.vitepress/theme/CopyCode.vue'
import { DOCS, GITHUB, LINKS } from './.vitepress/links.mjs'

// What the reader gets from each area of the month's GST work, with the docs page that shows it.
const jobs = [
  {
    title: 'Sales and purchases with the right GST',
    text: 'Every invoice and bill gets its tax from the party and the place of supply, for exports, SEZ and reverse charge too.',
    href: `${DOCS}/docs/configuration/how_gst_is_applied`,
    link: 'How GST is applied',
  },
  {
    title: 'e‑Invoices and e‑Waybills on submit',
    text: 'Submit the invoice, and the IRN, the QR code and the e‑Waybill land on it. Cancel or update them from the same screen.',
    href: `${DOCS}/docs/ewaybill-and-einvoice/generating_e_invoice`,
    link: 'Generate an e‑Invoice',
  },
  {
    title: 'GST returns from the same books',
    text: 'GSTR‑1 and GSTR‑3B come from the invoices and bills you posted, and the same reports fill GSTR‑9. File GSTR‑1 without leaving ERPNext.',
    href: `${DOCS}/docs/gst-reports/gstr1`,
    link: 'File GSTR‑1 from ERPNext',
  },
  {
    title: 'Purchase reconciliation and IMS',
    text: 'Match your bills with GSTR‑2B, see what a supplier left out, and act on IMS before you file GSTR‑3B.',
    href: `${DOCS}/docs/purchase-reconciliation/reconciling_purchase`,
    link: 'Match bills with GSTR‑2B',
  },
]

// The return shown is last month's, as of the build; each deploy moves it on.
const built = new Date()
const filed = new Date(Date.UTC(built.getUTCFullYear(), built.getUTCMonth() - 1, 1))
const filedMonth = filed.toLocaleDateString('en-IN', { month: 'long', timeZone: 'UTC' })

const install = [
  'bench get-app --branch version-16 https://github.com/resilient-tech/india-compliance.git',
  'bench --site [site name] install-app india_compliance',
]
</script>

<script client>
import { startMoments } from '../shared/components/moment/player.js'
import { startCopy } from './.vitepress/theme/copy.js'

startMoments()
startCopy()
</script>

<section class="hero wrap" aria-labelledby="hero-title">
<div class="hero-copy">
<h1 id="hero-title">GST in ERPNext, from invoice to&nbsp;return</h1>
<p class="lede">India Compliance puts the right GST on every invoice and bill, gets the e‑Invoice and e‑Waybill when you submit, and makes your returns from the same books.</p>
<p class="actions">
<a class="button" :href="LINKS.frappeCloud">Start on Frappe Cloud</a>
<a class="link-arrow" href="#start">Install on your own server</a>
</p>
</div>
<div class="hero-moment">
<EInvoiceOnSubmit />
</div>
<ul class="facts" role="list">
<li><a :href="`${GITHUB}/blob/develop/license.txt`">Free and open source, GPL-3.0</a></li>
<li>For ERPNext version 15 and 16</li>
<li>Made by <a href="https://www.resilient.tech/">Resilient Tech</a></li>
</ul>
</section>

<section id="features" class="jobs wrap" aria-labelledby="jobs-title">
<div class="section-head">
<h2 id="jobs-title">The month's GST work, in the books you already keep</h2>
<p>The work happens inside ERPNext, so the invoice, its e‑Invoice and the return all read the same entries. Nobody copies figures into a spreadsheet.</p>
</div>
<div class="jobs-body">
<ul class="job-list" role="list">
<li v-for="job in jobs" :key="job.title">
<h3>{{ job.title }}</h3>
<p>{{ job.text }}</p>
<a class="link-arrow" :href="job.href">{{ job.link }}</a>
</li>
</ul>
<div class="jobs-moment">
<Gstr1Still id="gstr1-filed" :month="filedMonth" :year="filed.getUTCFullYear()" />
</div>
</div>
<p class="job-rest">Also in the app: TDS, GSTIN checks on every party, GST reports and the audit trail. <a :href="`${DOCS}/docs/getting-started/introduction`">See everything it does</a></p>
</section>

<section class="cost wrap" aria-labelledby="cost-title">
<h2 id="cost-title">Free app. Credits only for the government portals.</h2>
<div class="cost-body">
<p>India Compliance is free to use and change. A request to a government portal, such as an e‑Invoice or a GSTR‑2B download, uses one credit, and signing in is free. On Frappe Cloud, API access is included, so you need no credits.</p>
<p><a class="link-arrow" :href="LINKS.credits">See what credits cost</a></p>
</div>
</section>

<section id="start" class="start wrap" aria-labelledby="start-title">
<h2 id="start-title">Start with India Compliance</h2>
<div class="start-grid">
<div class="start-path">
<h3>On Frappe Cloud</h3>
<p>Create a site with ERPNext and select India as the country. India Compliance comes with it, and API access is included.</p>
<p><a class="button" :href="LINKS.frappeCloud">Start on Frappe Cloud</a></p>
</div>
<div class="start-path">
<h3>On your own server</h3>
<p>Get the app with Bench, then install it on your site. On version 15, change the branch to <code>version-15</code>.</p>
<CopyCode :lines="install" label="In your bench folder" />
<p class="start-note"><a :href="LINKS.install">Read the install guide</a></p>
</div>
</div>
<p class="start-help">Want help to set up ERPNext? <a :href="LINKS.partners">Find a Frappe partner</a>.</p>
</section>

<section class="closing wrap" aria-labelledby="closing-title">
<h2 id="closing-title">Your next GST return, from ERPNext.</h2>
<p class="actions">
<a class="button" :href="LINKS.frappeCloud">Start on Frappe Cloud</a>
<a class="link-arrow" :href="`${DOCS}/docs/getting-started/introduction`">Read the docs</a>
</p>
</section>
