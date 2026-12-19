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
export const movedAnchors: Record<string, string> = {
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
