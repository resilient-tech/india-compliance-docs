import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts';
import { inBrowser, onContentUpdated, useRoute } from 'vitepress';
import mediumZoom from "medium-zoom";
import { h, nextTick, onMounted, watch } from 'vue';
import BlogAuthor from './components/blog/BlogAuthor.vue'
import BlogIndex from './components/blog/BlogIndex.vue'
import BlogPostFooter from './components/blog/BlogPostFooter.vue'
import BlogPostHeader from './components/blog/BlogPostHeader.vue'
import BlogTopic from './components/blog/BlogTopic.vue'
import NotFound from './components/NotFound.vue'
import SearchDocs from './components/SearchDocs.vue'
import LocalNavSearch from './components/LocalNavSearch.vue'
import SidebarTop from './components/SidebarTop.vue'
import NavScreenPages from './components/NavScreenPages.vue'
import HomeTimeline from './components/HomeTimeline.vue'
import HomeFooter from './components/HomeFooter.vue'
import LayoutFooter from './components/LayoutFooter.vue'
import WhatsNewList from './components/WhatsNewList.vue'
import CopyMarkdown from './components/CopyMarkdown.vue'
import EmailPage from './components/EmailPage.vue'
import Term from './components/Term.vue'
import VersionBanner from './components/VersionBanner.vue'
import { enhanceAppWithTabs } from 'vitepress-plugin-tabs/client'
import { markLanded, searchScreens } from './search'

import '../../../shared/tokens.css';
import './fonts.css';
import '@fontsource-variable/manrope';
import '@fontsource-variable/jetbrains-mono';
import './index.css';
import './blocks.css';
import './blog.css';
import './vitepress2.css';
import './home.css';
import './print.css';
import './search.css';

// An old link keeps its #fragment; send it to the heading that holds the content now.
const reports = '/docs/gst-reports/miscellaneous_reports'
const gstr3b = '/docs/gst-reports/gstr3b'
const claimPeriod = '/docs/gst-reports/itc_claim_period'
const setup = '/docs/configuration/gst_setup'
const picks = '/docs/configuration/how_gst_is_applied'
const eInvoice = '/docs/ewaybill-and-einvoice/generating_e_invoice'
const eSettings = '/docs/ewaybill-and-einvoice/gst_settings'
const reverseItc = '/docs/configuration/other_transaction'
const advances = '/docs/configuration/gst_on_advances'
const autoRecon = '/docs/purchase-reconciliation/auto_reconcile'
const onFixedDays = '/docs/purchase-reconciliation/reconciling_purchase#reconcile-automatically-on-fixed-days'
const movedAnchors: Record<string, string> = {
  '/docs/gst-reports/gstr3b#gst-balance-report': `${reports}#gst-balance`,
  // The old GST Reports page held 3 reports; its redirect lands on GSTR-3B.
  '/docs/gst-reports/gstr3b#gstr-1-report': '/docs/gst-reports/gstr1',
  '/docs/gst-reports/gstr3b#gstr3b-report': '/docs/gst-reports/gstr3b#generate-check-and-file',
  // ITC claim period moved to its own page.
  [`${gstr3b}#itc-claim-period`]: claimPeriod,
  [`${gstr3b}#how-india-compliance-sets-itc-claim-period`]: `${claimPeriod}#how-india-compliance-sets-it`,
  [`${gstr3b}#document-creation`]: `${claimPeriod}#how-india-compliance-sets-it`,
  [`${gstr3b}#ims`]: `${claimPeriod}#how-india-compliance-sets-it`,
  [`${gstr3b}#validation-rules`]: `${claimPeriod}#how-india-compliance-sets-it`,
  [`${gstr3b}#example-scenario`]: `${claimPeriod}#defer-the-itc-of-a-supplier-that-files-every-quarter`,
  [`${gstr3b}#quarterly-purchase-invoice-with-itc-deferred-to-next-month`]: `${claimPeriod}#defer-the-itc-of-a-supplier-that-files-every-quarter`,
  [`${gstr3b}#rcm-in-gstr-3b`]: `${claimPeriod}#claim-the-itc-on-reverse-charge-in-the-next-month`,
  [`${gstr3b}#rcm-purchase-invoice-with-itc-claimed-in-a-different-month`]: `${claimPeriod}#claim-the-itc-on-reverse-charge-in-the-next-month`,
  [`${gstr3b}#behavior-in-reports`]: `${gstr3b}#find-the-row-of-a-document`,
  // Version 15 links to the registers by their Beta names.
  [`${reports}#gst-sales-register-beta-report`]: `${reports}#gst-sales-register`,
  [`${reports}#gst-purchase-register-beta-report`]: `${reports}#gst-purchase-register`,
  [`${reports}#export-json-data`]: `${reports}#gst-job-work-stock-movement`,
  // GSTR-1's old export and upload headings, now one filing flow.
  '/docs/gst-reports/gstr1#compare-export-and-file': '/docs/gst-reports/gstr1#generate-upload-and-file',
  '/docs/gst-reports/gstr1#upload-gstr-1-data': '/docs/gst-reports/gstr1#generate-upload-and-file',
  // A status stuck at Uploaded is now a case in the upload step of GSTR-1.
  '/docs/gst-reports/troubleshooting#the-status-stays-at-uploaded': '/docs/gst-reports/gstr1#upload-gstr-1',
  // GST setup keeps the steps; what India Compliance creates moved to its own page.
  [`${setup}#gst-accounts`]: `${picks}#gst-accounts`,
  [`${setup}#tax-templates`]: `${picks}#cgst-and-sgst-or-igst`,
  [`${setup}#item-tax-templates`]: `${picks}#the-gst-rate`,
  // Headings of the page before its rewrite.
  [`${setup}#setting-up`]: `${setup}#add-your-bank-details-to-the-printed-invoice`,
  [`${setup}#update-company-and-masters`]: `${setup}#add-the-address-of-your-company`,
  // The FAQs page redirects to the e-Invoice page with its #fragment; send each question to the heading that answers it.
  [`${eInvoice}#what-if-we-generate-e-waybill-before-the-e-invoice`]: `${eInvoice}#e-waybill-first`,
  [`${eInvoice}#e-invoice-and-e-waybill-both-are-applicable-to-us-how-do-these-settings-interact-with-each-other`]: `${eSettings}#choose-what-happens-on-submit-and-cancel`,
  [`${eInvoice}#what-should-we-do-if-the-validity-of-e-invoice-has-expired-and-still-we-would-like-to-cancel-it`]: `${eInvoice}#after-24-hours`,
  [`${eInvoice}#we-cancelled-the-e-invoice-on-the-portal-how-do-we-update-erpnext`]: `${eInvoice}#cancelled-on-the-portal`,
  [`${eInvoice}#can-we-generate-e-invoice-for-an-invoice-that-contains-only-nil-rated-or-exempted-items`]: `${eSettings}#nil-exempt-and-non-gst-items`,
  // Steps for a custom app's doctypes moved to the developer guide.
  '/docs/miscellaneous/audit_trail#adding-custom-doctypes': '/docs/developer-guide/audit_trail_doctypes#add-the-doctypes-to-hooks-py',
  // GST on advances moved off the Reverse ITC page to its own page.
  [`${reverseItc}#gst-on-advanced-payments`]: advances,
  [`${reverseItc}#advance-payment-receipt`]: `${advances}#record-the-advance`,
  [`${reverseItc}#supply-of-services`]: `${advances}#use-the-advance-in-the-invoice`,
  [`${reverseItc}#reversal-of-gst-on-advance-payment`]: `${advances}#use-the-advance-in-the-invoice`,
  [`${reverseItc}#gstr-1-report`]: `${advances}#check-the-advance-in-gstr-1`,
  [`${reverseItc}#gst-advance-detail-report`]: `${advances}#see-the-advances-that-you-did-not-use-yet`,
  // Auto reconcile is now the last section of Reconcile purchases; its _redirects line covers links from outside the site.
  [autoRecon]: onFixedDays,
  [`${autoRecon}#setup-auto-reconciliation`]: onFixedDays,
  [`${autoRecon}#before-you-begin`]: onFixedDays,
  [`${autoRecon}#steps`]: onFixedDays,
  [`${autoRecon}#select-the-days`]: '/docs/purchase-reconciliation/reconciling_purchase#select-the-days',
  [`${autoRecon}#log-in-to-the-gst-portal-for-each-gstin`]: '/docs/purchase-reconciliation/reconciling_purchase#log-in-to-the-gst-portal-for-each-gstin',
  [`${autoRecon}#if-auto-reconciliation-does-not-run`]: '/docs/purchase-reconciliation/reconciling_purchase#if-auto-reconciliation-does-not-run',
}

// Anchors renamed in Dec 2026 to the words of their heading; a link to the old one lands on the same heading.
const renamedAnchors: Record<string, Record<string, string>> = {
  '/docs/configuration/credit_and_debit_notes': {
    'sales-credit-note': 'give-a-credit-note-to-a-customer',
    'sales-debit-note': 'raise-the-price-with-a-debit-note',
    'purchase-return': 'return-goods-to-a-supplier',
    'gst-returns': 'in-your-returns',
  },
  '/docs/configuration/gst_on_advances': {
    'advance-payment-receipt': 'record-the-advance',
    'supply-of-services': 'use-the-advance-in-the-invoice',
    'gstr-1-report': 'check-the-advance-in-gstr-1',
    'gst-advance-detail-report': 'see-the-advances-that-you-did-not-use-yet',
  },
  '/docs/configuration/gst_setup': {
    'company-gstin-and-address': 'add-the-address-of-your-company',
    'general-settings': 'turn-on-the-gst-settings-that-you-need',
    'print-format': 'add-your-bank-details-to-the-printed-invoice',
  },
  '/docs/configuration/how_gst_is_applied': {
    'tax-templates': 'cgst-and-sgst-or-igst',
    'no-gst': 'transactions-without-gst',
    'create-tax-template': 'get-a-deleted-template-back',
    'item-tax-templates': 'the-gst-rate',
    'ineligible-itc': 'mark-an-item-without-itc',
  },
  '/docs/configuration/import_and_bill_of_entry': {
    'bill-of-entry': 'record-the-import',
    'landed-cost-voucher': 'add-the-customs-duty-to-the-value-of-your-stock',
  },
  '/docs/configuration/input_service_distribution': {
    'setting-up': 'before-you-begin',
    'distribution-from-purchase-invoice': 'distribute-a-bill-to-your-branches',
    'direct-invoice-creation': 'distribute-a-bill-to-1-branch',
    'multi-company': 'distribute-to-a-branch-that-is-another-company-in-erpnext',
    'external-company': 'record-itc-from-an-isd-outside-this-erpnext',
    'credit-notes': 'reverse-a-distribution',
  },
  '/docs/configuration/job_work': {
    'return-of-components': 'if-goods-come-back-without-processing',
  },
  '/docs/configuration/other_transaction': {
    'reversal-of-input-tax-credit': 'reverse-itc',
  },
  '/docs/configuration/out_of_scope_of_gst': {
    'when-to-tick-it-yourself': 'mark-a-transaction-as-out-of-scope',
    'when-it-is-ticked-for-you': 'when-india-compliance-ticks-it-for-you',
  },
  '/docs/configuration/purchase_transaction': {
    'purchase-invoice': 'record-the-bill',
    'gst-asset-purchase': 'buy-an-asset',
    'gst-expense': 'record-an-expense',
    'add-reverse-charge-accounts-in-gst-settings': 'use-your-own-reverse-charge-accounts',
    'making-purchase-invoices-liable-to-reverse-charge': 'use-your-own-reverse-charge-template',
    'itc-ineligibility': 'record-itc-that-you-cannot-claim',
    'what-are-the-cases-where-itc-is-ineligible-how-are-these-cases-handled-in-india-compliance': 'find-your-case',
    'configurations': 'mark-the-item',
    'which-accounts-are-affected-in-case-of-itc-reversal-is-done-automatically': 'see-where-the-gst-goes',
  },
  '/docs/configuration/reverse_charge': {
    'cases': 'when-reverse-charge-applies',
    'accounts': 'how-india-compliance-books-it',
  },
  '/docs/configuration/sales_transaction': {
    'sales-invoice': 'make-the-invoice',
    'printing-gst-tax-invoice': 'print-the-tax-invoice',
    'gst-details': 'see-the-gst-of-one-item',
    'e-commerce-sales-transaction-through-e-commerce-operators': 'other-kinds-of-sale',
  },
  '/docs/configuration/tds_configuration': {
    'apply-tds-to-a-supplier': 'set-up-the-supplier',
    'tax-withholding-categories': 'find-the-category',
    'tds-in-a-purchase-invoice': 'enter-a-bill',
    'reports': 'check-the-tds-of-the-month',
    'tds-payable-account': 'change-the-tds-account',
  },
  '/docs/developer-guide/audit_trail_doctypes': {
    'adding-custom-doctypes': 'add-the-doctypes-to-hooks-py',
  },
  '/docs/developer-guide/e_invoice_qr': {
    'custom-print-format': 'add-it-to-an-html-print-format',
    'standard-print-format': 'add-it-in-the-print-format-builder',
  },
  '/docs/developer-guide/migrating-from-v13': {
    'accounts-by-rate': 'if-you-use-different-accounts-for-each-rate-or-state',
  },
  '/docs/developer-guide/multi-site-setup': {
    'global-config': 'set-the-api-secret-for-all-sites',
  },
  '/docs/ewaybill-and-einvoice/generating_e_invoice': {
    'prerequisites': 'before-you-begin',
    'generating-e-invoice': 'generate-an-e-invoice',
    'manual-trigger': 'generate-it-yourself',
    'cancelling-e-invoice': 'cancel-an-e-invoice',
    'cancel-after-24-hours': 'after-24-hours',
    'before-you-start': 'before-you-submit',
    'generating-and-cancelling': 'generate-and-cancel-it',
  },
  '/docs/ewaybill-and-einvoice/generating_e_waybill': {
    'prerequisites': 'before-you-begin',
    'e-waybill-generation-using-api': 'generate-it-when-you-submit',
    'supported-doctypes-to-generate-e-waybill': 'generate-it-from-the-menu',
    'change-an-e-waybill': 'update-extend-or-print-an-e-waybill',
    'update-transporter-details': 'update-the-transporter',
    'update-vehicle-information': 'update-the-vehicle',
    'extend-e-waybill-validity': 'extend-the-validity',
    'e-waybill-logs': 'see-the-history-of-an-e-waybill',
    'bulk-e-waybill-generation': 'generate-e-waybills-in-bulk',
    'e-waybill-json-genration': 'generate-e-waybills-with-a-json-file',
    'e-waybill-for-subcontracting-inward': 'e-waybill-for-job-work',
    'value-of-customer-provided-materials': 'value-of-the-materials-from-your-customer',
  },
  '/docs/ewaybill-and-einvoice/gst_settings': {
    'setting-up-api': 'set-up-e-invoice-and-e-waybill',
    'gsp-credentials': 'connect-to-the-portals',
    'adding-gsp': 'add-the-api-user-in-gst-settings',
    'e-invoice-settings': 'turn-on-e-invoicing',
    'e-waybill-settings': 'choose-the-documents-for-e-waybills',
    'additional-api-specific-settings': 'choose-what-happens-on-submit-and-cancel',
  },
  '/docs/getting-started/india_compliance_account': {
    'account-creation': 'open-your-account',
    'purchase-credits': 'buy-credits',
    'pricing': 'what-credits-cost',
    'estimate-credits': 'how-many-credits-you-need',
    'validity': 'how-long-credits-last',
  },
  '/docs/getting-started/installation': {
    'installation': 'install-india-compliance',
    'manual': 'on-your-own-server',
  },
  '/docs/getting-started/introduction': {
    'where-to-go-next': 'start-here',
    'key-features': 'what-you-can-do',
    // Reconciliation joined Returns, between GSTR-1 and GSTR-3B.
    'reconciliation': 'returns',
  },
  '/docs/gst-reports/gst_ims': {
    'review-transactions': 'download-take-action-and-upload',
    'download-invoices-from-gstn': 'download-the-list',
    'upload-to-gstn': 'upload-your-actions',
  },
  '/docs/gst-reports/gstr1': {
    'gstr-1-beta': 'prepare-and-file-gstr-1',
    'file-gstr-1': 'generate-upload-and-file',
    'reset-gstr-1': 'change-gstr-1-before-you-file',
  },
  '/docs/gst-reports/gstr3b': {
    'gstr-3b-report': 'generate-check-and-file',
    'check-before-you-file': 'compare-with-the-gst-portal',
    'regenerate': 'change-gstr-3b-before-you-file',
    'where-each-figure-comes-from': 'find-the-row-of-a-document',
    'gstr-3b-details-report': 'find-the-bills-in-an-amount',
  },
  '/docs/gst-reports/gstr9': {
    'reclaimed': '_6h-itc-you-reversed-and-claimed-again',
    'after-march': 'fill-8c-8h1-12-and-13-from-next-year-s-itc',
    'table-8': 'fill-8e-8f-and-8g',
    'tables-9-to-11': 'compare-table-9-then-fill-tables-10-and-11',
    'hsn-wise-summary-of-outward-and-inward-supplies': 'fill-tables-17-and-18-from-the-hsn-reports',
    'gst-account-wise-summary': 'if-your-turnover-is-above-5-crore-fill-gstr-9c',
  },
  '/docs/gst-reports/itc_claim_period': {
    'how-india-compliance-sets-itc-claim-period': 'how-india-compliance-sets-it',
    'quarterly-purchase-invoice-with-itc-deferred-to-next-month': 'defer-the-itc-of-a-supplier-that-files-every-quarter',
    'rcm-purchase-invoice-with-itc-claimed-in-a-different-month': 'claim-the-itc-on-reverse-charge-in-the-next-month',
  },
  '/docs/gst-reports/miscellaneous_reports': {
    'gst-sales-register-report': 'gst-sales-register',
    'gst-purchase-register-report': 'gst-purchase-register',
    'isd-invoice-register-report': 'isd-invoice-register',
    'gst-balance-report': 'gst-balance',
    'gst-job-work-stock-movement-report': 'gst-job-work-stock-movement',
  },
  '/docs/miscellaneous/audit_trail': {
    'audit-trail-report': 'see-who-changed-a-document',
  },
  '/docs/miscellaneous/lower_deduction_certificate': {
    'prerequisites': 'before-you-begin',
    'how-to-create-a-lower-deduction-certificate': 'record-the-certificate',
    'using-lower-deduction-certificate': 'enter-the-bills',
    'use-in-purchase-invoice': 'if-the-bill-is-within-the-limit',
    'when-the-limit-runs-out': 'if-the-bill-is-more-than-the-limit-left',
  },
  '/docs/miscellaneous/transaction_validations': {
    'wrong-gst-amount': 'the-gst-rate-of-an-item-is-too-high-or-too-low',
    'template-not-picked': 'erpnext-does-not-select-the-item-tax-template',
    'proper-gst-account': 'gst-accounts',
    'wrong-address-on-submitted-invoice': 'a-submitted-invoice-has-the-address-of-the-wrong-office',
    'document-name': 'naming-series-should-not-exceed-16-characters-for-gst',
  },
  '/docs/purchase-reconciliation/purchase_reconciliation_setup': {
    'configuration-on-gst-portal': 'turn-on-api-access-on-the-gst-portal',
    'update-credentials-in-erp': 'add-your-gst-portal-username-in-gst-settings',
  },
  '/docs/purchase-reconciliation/reconciling_purchase': {
    'reconciliation': 'reconcile-a-month',
    'when-the-bill-matches': 'accept-the-bills-that-match',
    'copy-details-from-gstr2a-2b': 'correct-the-bill-number-or-date',
    'when-the-amounts-differ': 'find-the-error-in-a-mismatch',
    'only-in-books': 'ask-the-supplier-to-report-a-bill',
    'only-in-2a-2b': 'create-or-link-a-missing-purchase-invoice',
    'understaning-which-documents-shall-be-considered-for-reconciliation': 'which-documents-the-tool-compares',
  },
}
for (const [page, ids] of Object.entries(renamedAnchors)) {
  for (const [from, to] of Object.entries(ids)) movedAnchors[`${page}#${from}`] ??= `${page}#${to}`
}

// An opened clip pauses off screen, so no part plays unseen; the reader plays it on from there.
let clipsInView: IntersectionObserver | undefined
let motionOk: MediaQueryList | undefined

// The play button opens a clip in place and plays it; the tap is the request, so it plays with less motion too.
function openClip(event: MouseEvent) {
  const button = (event.target as Element).closest?.('.clip > .clip-play')
  if (!button) return
  const figure = button.parentElement!
  const clip = figure.querySelector('video')!
  figure.classList.add('is-open')
  clip.controls = true
  if (!motionOk) {
    motionOk = matchMedia('(prefers-reduced-motion: no-preference)')
    // A reader who asks for less motion while a clip plays sees it to its end, not again.
    motionOk.onchange = () => motionOk!.matches || document.querySelectorAll<HTMLVideoElement>('.vp-doc .clip.is-open > video').forEach((open) => (open.loop = false))
  }
  // A reader who asked for less motion sees the clip once, not on a loop.
  clip.loop = motionOk.matches
  clip.focus({ preventScroll: true })
  // The thumbnail is a frame from later on; the recording plays from its start.
  const fromStart = () => { clip.currentTime = 0 }
  clip.readyState ? fromStart() : clip.addEventListener('loadeddata', fromStart, { once: true })
  clip.play().catch(() => {})
  clipsInView ??= new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) if (!isIntersecting) (target as HTMLVideoElement).pause()
  })
  clipsInView.observe(clip)
}

// A table wider than the column scrolls, and a keyboard scrolls it only from a Tab stop, which needs a name to say what it holds.
// A table that fits gets neither. A docs table scrolls itself and stays a table; a blog table scrolls in a wrapper, which becomes a region.
const scrollBoxes = '.vp-doc table:not(.blog-table > table), .vp-doc .blog-table'
let scrollWatch: ResizeObserver | undefined

function nameScrollBox(box: HTMLElement) {
  const wrapper = !(box instanceof HTMLTableElement)
  if (box.scrollWidth <= box.clientWidth + 1) {
    box.removeAttribute('tabindex')
    box.removeAttribute('aria-label')
    if (wrapper) box.removeAttribute('role')
    return
  }
  // The table's caption, or else the heading it sits under, without the heading's # link.
  let name = box.querySelector('caption')?.textContent?.trim() ?? ''
  if (!name) {
    const above = [...document.querySelectorAll('.vp-doc :is(h1, h2, h3, h4)')].filter((h) => h.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING).pop()
    const heading = above?.cloneNode(true) as HTMLElement | undefined
    heading?.querySelector('.header-anchor')?.remove()
    name = heading?.textContent?.trim() ?? ''
  }
  box.tabIndex = 0
  if (wrapper) box.setAttribute('role', 'region')
  box.setAttribute('aria-label', wrapper || !name ? `Table${name && `: ${name}`}` : name)
}

// A box changes width with the screen, or from nothing when its answer opens; its rows widen when the fonts load.
function watchScrollBoxes() {
  scrollWatch ??= new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const box = target.closest<HTMLElement>(scrollBoxes)
      if (box) nameScrollBox(box)
    }
  })
  scrollWatch.disconnect()
  const boxes = [...document.querySelectorAll<HTMLElement>(scrollBoxes)]
  for (const box of boxes) {
    scrollWatch.observe(box)
    const rows = box.querySelector('tbody')
    if (rows) scrollWatch.observe(rows)
  }
  document.fonts.ready.then(() => boxes.forEach(nameScrollBox))
}

// Paper is white, so a page in the dark theme prints in the light one, and every answer prints open.
// A browser can send beforeprint twice before afterprint, so only the first one changes the page.
let afterPrint: (() => void) | undefined

function preparePrint() {
  if (afterPrint) return
  // A picture below the screen waits to load until it is near, so on paper it would be an empty box.
  document.querySelectorAll<HTMLImageElement>('.vp-doc img[loading="lazy"]').forEach((img) => (img.loading = 'eager'))
  const root = document.documentElement
  const dark = root.classList.contains('dark')
  const closed = [...document.querySelectorAll<HTMLDetailsElement>('.vp-doc details:not([open])')]
  root.classList.remove('dark')
  closed.forEach((answer) => (answer.open = true))
  afterPrint = () => {
    root.classList.toggle('dark', dark)
    closed.forEach((answer) => (answer.open = false))
    afterPrint = undefined
  }
}

// DocSearch scrolls back to where it opened when it closes, so a hit on the same page lands at the old place; go to the hit again.
function keepSearchHit() {
  let openedAt = ''
  let chosen = ''
  // A hit to the address the reader is already on changes no URL, so neither the router nor hashchange sees it.
  const choose = (event: Event) => {
    const hit = event.type === 'click'
      ? (event.target as Element).closest?.('.DocSearch-Hit a')
      : (event as KeyboardEvent).key === 'Enter' && document.querySelector('.DocSearch-Hit[aria-selected="true"] a')
    if (hit instanceof HTMLAnchorElement) chosen = new URL(hit.href, location.href).href
  }
  addEventListener('click', choose, true)
  addEventListener('keydown', choose, true)
  new MutationObserver(() => {
    const open = document.body.classList.contains('DocSearch--active')
    if (open) {
      openedAt ||= location.href
      chosen = ''
      return
    }
    const again = chosen && chosen === location.href
    const moved = (openedAt && openedAt !== location.href) || again
    openedAt = ''
    chosen = ''
    const target = moved && location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (!target) return
    if (again) markLanded()
    requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }))
    // VitePress then gives focus back to the button that opened the search; on a phone the nav bar's is at the top of the page, so the page goes there.
    // The hit keeps the focus, as a link to a heading does, and the page stays on it.
    const refocus = (event: FocusEvent) => {
      if (!(event.target as Element).closest?.('.VPNavBarSearch, .VPLocalNav, .search-button')) return
      stop()
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1')
        target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true })
      }
      target.focus({ preventScroll: true })
      target.scrollIntoView({ block: 'start' })
    }
    const stop = () => removeEventListener('focusin', refocus, true)
    addEventListener('focusin', refocus, true)
    setTimeout(stop, 1000)
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] })
}

// The sidebar opens at its top, so on a page low in the list, such as an error page, it scrolls to show the current link.
function showSidebarLink(animate: boolean, frames = 30) {
  // VitePress opens the group of the current page a moment after the page shows; until then the link has no place.
  if (frames && document.querySelector('.VPSidebar .VPSidebarItem.collapsed.has-active')) {
    requestAnimationFrame(() => showSidebarLink(animate, frames - 1))
    return
  }
  const bar = document.querySelector<HTMLElement>('.VPSidebar')
  const link = bar?.querySelector<HTMLElement>('.VPSidebarItem.is-link.is-active > .item')
  if (!bar || !link || bar.scrollHeight <= bar.clientHeight) return
  const box = bar.getBoundingClientRect()
  // The curtain under the nav bar, or the phone's Search and Close row, covers the top of the list.
  const covers = [...bar.querySelectorAll('.curtain, .sidebar-top')].map((cover) => cover.getBoundingClientRect().bottom)
  const top = Math.max(box.top, ...covers)
  const at = link.getBoundingClientRect()
  if (at.top >= top + 8 && at.bottom <= box.bottom - 8) return
  // A third of the way down, so the group heading above the link shows too.
  const aim = Math.min(bar.scrollTop + at.top - top - (box.bottom - top) / 3, bar.scrollHeight - bar.clientHeight)
  // Then up to the nearest whole item or group heading, so the list does not start with the cut-off end of one.
  const starts = [...bar.querySelectorAll<HTMLElement>('.VPSidebarItem > .item')]
    .filter((item) => item.offsetParent)
    .map((item) => bar.scrollTop + item.getBoundingClientRect().top - top)
    .filter((start) => start <= aim)
  bar.scrollTo({
    top: Math.max(0, ...starts),
    behavior: animate && matchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'auto',
  })
}

// On a phone medium-zoom enlarges a screenshot only to the screen width, which it already has.
// A tap there shows it at the size it was captured, to pan with a finger; a tap, Escape or Back closes it.
// A phone still cut from a full one opens the full one, at the part the reader tapped; a phone still of the page drawn narrow is near its real size already, so a tap leaves it.
const zoomable = '.main img:not(.blog-avatar, .blog-lead-image)'
let shotViewer: HTMLDialogElement | undefined
// While the screenshot's own history entry is the current one.
let shotEntry = false
let leavingShot = false
let pageState: unknown
let pageHref = ''
// A reader who has dragged one screenshot knows the rest pan too.
let hasPanned = false
// Where the viewer put the screenshot, so a scroll from anywhere else is the reader's drag.
let placedAt = ''

// A side with more of the screenshot past it fades out at the edge.
function showEdges(pan: HTMLElement) {
  const fade = (more: boolean) => (more ? '32px' : '0px')
  pan.style.setProperty('--fade-left', fade(pan.scrollLeft > 1))
  pan.style.setProperty('--fade-right', fade(pan.scrollLeft + pan.clientWidth < pan.scrollWidth - 1))
  pan.style.setProperty('--fade-top', fade(pan.scrollTop > 1))
  pan.style.setProperty('--fade-bottom', fade(pan.scrollTop + pan.clientHeight < pan.scrollHeight - 1))
}

function onPan(event: Event) {
  const pan = event.currentTarget as HTMLElement
  showEdges(pan)
  if (hasPanned || `${pan.scrollLeft},${pan.scrollTop}` === placedAt) return
  hasPanned = true
  shotViewer!.querySelector('.shot-viewer-hint')!.classList.add('is-done')
}

// A second tap before Back lands would leave the page too.
function leaveShot() {
  if (!shotEntry || leavingShot) return
  leavingShot = true
  history.back()
}

function openShot(event: MouseEvent) {
  const shot = event.target as HTMLImageElement
  if (innerWidth >= 640 || !shot.matches?.(zoomable)) return
  // Before medium-zoom, which listens on the image itself.
  event.stopPropagation()
  if (shot.hasAttribute('data-phone-view')) return
  const crop = shot.dataset.crop?.split(',').map((n) => Number(n) / 2)
  if (!crop && !shot.naturalWidth) return
  event.preventDefault()
  if (!shotViewer) {
    shotViewer = document.createElement('dialog')
    shotViewer.className = 'shot-viewer'
    shotViewer.innerHTML = '<button type="button" class="shot-viewer-close">Close</button><div class="shot-viewer-pan" tabindex="-1" autofocus></div><p class="shot-viewer-hint">Drag to see the whole screen</p>'
    // A drag pans and sends no click, so any click is a request to close.
    shotViewer.addEventListener('click', leaveShot)
    shotViewer.addEventListener('cancel', (e) => {
      e.preventDefault()
      leaveShot()
    })
    // Android Back, or a repeated Escape, can close the dialog with no cancel to stop; its history entry goes too.
    shotViewer.addEventListener('close', leaveShot)
    shotViewer.querySelector('.shot-viewer-pan')!.addEventListener('scroll', onPan, { passive: true })
    document.body.append(shotViewer)
  }
  const pan = shotViewer.querySelector<HTMLElement>('.shot-viewer-pan')!
  // A new img each time, so the last screenshot never shows while this one loads.
  const big = new Image()
  pan.replaceChildren(big)
  big.alt = shot.alt
  // The capture kit records at 2 pixels to the point, so half the file width is the screen at its real size.
  if (crop) {
    const [x, y, w, h] = crop
    big.src = shot.src
    big.style.width = `${Number(shot.getAttribute('width')) / 2}px`
    big.style.height = `${Number(shot.getAttribute('height')) / 2}px`
    // The crop on screen is loaded already, so the part the reader tapped shows while the rest loads.
    big.style.background = `url("${shot.currentSrc}") ${x}px ${y}px / ${w}px ${h}px no-repeat`
  } else {
    big.src = shot.currentSrc || shot.src
    big.style.width = `${Math.min(shot.naturalWidth, Math.max(shot.clientWidth * 2, shot.naturalWidth / 2))}px`
  }
  shotViewer.setAttribute('aria-label', shot.alt || 'Screenshot')
  shotViewer.showModal()
  // The crop sits in the middle of the screen under the Close button, or from its top left when it is bigger than that.
  const start = (at: number, size: number, screen: number) => (size < screen ? at + size / 2 - screen / 2 : at)
  const below = parseFloat(getComputedStyle(pan).paddingTop)
  pan.scrollTo(crop ? start(crop[0], crop[2], pan.clientWidth) : 0, crop ? start(crop[1], crop[3], pan.clientHeight - below) : 0)
  placedAt = `${pan.scrollLeft},${pan.scrollTop}`
  showEdges(pan)
  const pans = pan.scrollWidth > pan.clientWidth || pan.scrollHeight > pan.clientHeight
  shotViewer.querySelector('.shot-viewer-hint')!.classList.toggle('is-done', hasPanned || !pans)
  // An entry of its own, so the Back gesture closes the screenshot and not the page.
  // The router skips an entry with no state, on Back and on a later Forward; with one it would reload the page at the top.
  pageState = history.state
  pageHref = location.href
  history.replaceState(null, '')
  history.pushState(null, '')
  shotEntry = true
  leavingShot = false
}

// Any move off the screenshot's entry is a Back from it, as the entry is the newest.
function closeShot() {
  if (!shotEntry) return
  shotEntry = false
  leavingShot = false
  if (shotViewer?.open) shotViewer.close()
  // The page's entry gets its state back, with where the reader is now, for a later Back or Forward to it.
  if (location.href === pageHref) history.replaceState({ ...(pageState as object), scrollPosition: scrollY }, '')
}

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'doc-before': () => h(VersionBanner),
    'doc-footer-before': () => [h(CopyMarkdown), h(EmailPage)],
    'not-found': () => h(NotFound),
    'layout-bottom': () => h(LayoutFooter),
    'layout-top': () => h(LocalNavSearch),
    'sidebar-nav-before': () => h(SidebarTop),
    'nav-screen-content-after': () => h(NavScreenPages),
  }),
  setup() {
    const route = useRoute()
    // index.css opens the current page's sidebar group until this point, when VitePress opens it.
    onMounted(() => document.documentElement.classList.add('app-ready'))
    onMounted(() => {
      const to = movedAnchors[location.pathname + location.hash]
      if (to) location.replace(to)
    })
    // Stop watching the last page's clips, so they can be freed.
    onContentUpdated(() => clipsInView?.disconnect())
    onContentUpdated(watchScrollBoxes)
    onMounted(() => document.addEventListener('click', openClip))
    onMounted(() => {
      addEventListener('beforeprint', preparePrint)
      addEventListener('afterprint', () => afterPrint?.())
    })
    onMounted(keepSearchHit)
    onMounted(searchScreens)
    onMounted(() => {
      markLanded()
      // A hash typed in the address bar changes the page without the router; an old one goes to its new heading first.
      addEventListener('hashchange', () => {
        const to = movedAnchors[location.pathname + location.hash]
        if (to) location.replace(to)
        else markLanded()
      })
    })
    onMounted(() => {
      addEventListener('click', openShot, { capture: true })
      addEventListener('popstate', closeShot)
    })
    onMounted(() => nextTick(() => requestAnimationFrame(() => showSidebarLink(false))))
    watch(
      () => route.path,
      () => nextTick(() => requestAnimationFrame(() => showSidebarLink(true))),
    )
    watch(
      () => route.path,
      () => nextTick(() => {
        if (inBrowser)
          mediumZoom(zoomable, { background: "var(--vp-c-bg)" })
      }),
      { immediate: true },
    )
  },
  
  enhanceApp({ app, router }) {
    // After every navigation, also one to the same address, which changes no route value: the reader can pick the same hit again.
    router.onAfterRouteChange = () => {
      if (inBrowser) nextTick(() => requestAnimationFrame(() => markLanded()))
    }

    // A link inside the site changes the page without a reload, so onMounted never sees it.
    router.onBeforeRouteChange = (href) => {
      const to = movedAnchors[href]
      // The first load must render the page the server sent, or hydration wipes it; onMounted then reloads at the new address.
      if (!to || !router.route.component) return
      router.go(to)
      return false
    }

    // The blog's markdown plugin puts these around a blog page by its path.
    app.component('BlogIndex', BlogIndex)
    app.component('BlogPostHeader', BlogPostHeader)
    app.component('BlogPostFooter', BlogPostFooter)
    app.component('BlogAuthor', BlogAuthor)
    app.component('BlogTopic', BlogTopic)
    app.component('Term', Term)
    app.component('SearchDocs', SearchDocs)
    app.component('HomeTimeline', HomeTimeline)
    app.component('HomeFooter', HomeFooter)
    app.component('WhatsNewList', WhatsNewList)
    enhanceAppWithTabs(app)
  },
} satisfies Theme
