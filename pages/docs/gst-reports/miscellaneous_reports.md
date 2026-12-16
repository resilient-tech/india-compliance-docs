---
description: Pick the India Compliance report that answers your GST question in ERPNext, from GSTR-1 totals and missing e-Invoices to ITC, GST balances and job work.

og_title: Find the right GST report - India Compliance App
og_url: https://docs.indiacompliance.app/docs/gst-reports/miscellaneous_reports

changes:
  - v: 16
    text: GST Sales Register and GST Purchase Register are the reports that were in Beta. The older registers with those names, and the itemised ones, are removed.

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Find the right GST report - India Compliance App"
    description: "Pick the India Compliance report that answers your GST question in ERPNext, from GSTR-1 totals and missing e-Invoices to ITC, GST balances and job work."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/miscellaneous_reports"
---

# Find the right GST report

Each India Compliance report answers one question about your GST. Find your question here, then type the report's name in the search bar (Ctrl+G) to open it.

| You want to know | Open |
| --- | --- |
| What goes in each GSTR-1 table? | [GST Sales Register](#gst-sales-register-report) |
| Which e-Invoices are missing? | [e-Invoice Summary](#e-invoice-summary) |
| How much GST on advances is left? | [GST Advance Detail](#gst-advance-detail) |
| How much ITC do I have this month? | [GST Purchase Register](#gst-purchase-register-report) |
| Which bills are behind my GSTR-3B? | [GSTR-3B Details](./gstr3b#gstr-3b-details-report) |
| Is my ITC on goods or services? | [Summary of ITC Availed](#summary-of-itc-availed) |
| Which expenses did my ITC come from? | [GST Account-wise Summary](#gst-account-wise-summary) |
| What did customs charge on my imports? | [Bill of Entry Summary](#bill-of-entry-summary) |
| How much ITC did my ISD pass on? | [ISD Invoice Register](#isd-invoice-register-report) |
| How much GST do I owe? | [GST Balance](#gst-balance-report) |
| What did I sell or buy at each GST rate? | [GST Tax Rate-wise Summary](#gst-tax-rate-wise-summary) |
| What did I sell or buy per HSN code? | HSN-wise-summary of [outward supplies](#hsn-wise-summary-of-outward-supplies) or [inward supplies](#hsn-wise-summary-of-inward-supplies) |
| What went to and from a job worker? | [GST Job Work Stock Movement](#gst-job-work-stock-movement-report) |
| Is a supplier's GSTIN cancelled? | [GSTIN Status](#gstin-status) |
| What used up my API credits? | [India Compliance API Usage](#india-compliance-api-usage) |

Preparing GSTR-9? Set the dates to the whole financial year, and run each report for 1 GSTIN at a time. For TDS you deducted, see the [TDS reports](../configuration/tds_configuration#reports). To see who changed an entry, open the [Audit Trail](../miscellaneous/audit_trail#audit-trail-report).

## Sales

### GST Sales Register {#gst-sales-register-report}

About to file <Term k="gstr-1">GSTR-1</Term>? See your sales the way the return sorts them: pick **Overview** in **Summary By**. In October, Resilient Tech billed ₹2,00,000 to registered customers and ₹60,000 to a client abroad, and gave back ₹20,000 on a credit note.

![GST Sales Register for October 2026 with 2 B2B invoices of ₹2,00,000, 1 export of ₹60,000 and 1 credit note of ₹20,000](./assets/miscellaneous_reports_sales_register.png)

To see the invoices behind a row, switch to **Summary by Item** and pick the table in **Invoice Category**.

Is the total lower than in ERPNext's Sales Register? This report leaves out opening invoices, and invoices between branches on the same GSTIN.

### e-Invoice Summary

Run it every week, so no invoice passes the [30-day limit](../ewaybill-and-einvoice/gst_settings#e-invoice-settings) without an <Term>IRN</Term>. In November, Malnad Silkweave's invoice has one. Tanvi Agro Foods' invoice for ₹1,18,000 failed.

![e-Invoice Summary for November 2026 with Tanvi Agro Foods' invoice Failed and Malnad Silkweave's Generated](./assets/miscellaneous_reports_e_invoice.png)

Leave **e-Invoice Status** empty. A missing e-Invoice can be Pending, Failed or Auto-Retry, so picking one status hides the others. For a failed one, [find its error and the fix](../ewaybill-and-einvoice/troubleshooting).

An invoice isn't listed at all? Tick **Show Not Applicable**. It's there if it needs no e-Invoice, such as a sale to a customer with no GSTIN.

### HSN-wise-summary of outward supplies

Your sales by HSN code and GST rate, for any dates you pick. GSTR-1 already has this table for the month you're filing. Use the report for a quarter or a year, or click **Download JSON** to send the table to your consultant.

![HSN summary of November 2026 sales with ₹60,000 under 998313 and ₹1,00,000 under 998314, both B2B](./assets/miscellaneous_reports_hsn_outward.png)

GSTR-1 has asked for B2B and B2C separately since May 2025. Tick **Bifurcate HSN Summary** to split them: it's off when the report opens.

### GST Advance Detail

Took an advance and paid GST on it? Your later invoices use that GST up, and this report shows how much is left. Malnad Silkweave paid Resilient Tech ₹1,18,000 up front, with IGST ₹18,000 in it. The first invoice used ₹9,000, so ₹9,000 is still to adjust.

![GST Advance Detail with Malnad Silkweave's ₹1,18,000 advance, GST paid of ₹18,000 and GST allocated of ₹9,000](./assets/miscellaneous_reports_advances.png)

Looking at a past month? Tick **Show For Period** and set **From Date**. Without it, you see only the advances with money left today, whatever **To Date** you pick.

To record an advance, see [GST on advance payments](../configuration/other_transaction#gst-on-advanced-payments).

## Purchases and ITC

GST Purchase Register, Summary of ITC Availed and the inward HSN summary count a bill in its [ITC claim period](./itc_claim_period), not in the month you posted it. Resilient Tech posted a ₹10,000 housekeeping bill in November and deferred its <Term>ITC</Term>, so these reports leave it out of November. To see everything you booked in a month, set **Filter By** to **Posting Date**. GST Account-wise Summary always goes by posting date.

### GST Purchase Register {#gst-purchase-register-report}

Your ITC, in the rows of <Term k="gstr-3b">GSTR-3B</Term>'s Table 4. Pick **Overview** in **Summary By** before you file, and compare. November's net ITC is ₹11,700, the same as in [Resilient Tech's GSTR-3B](./gstr3b).

![GST Purchase Register for November 2026 with IGST of ₹7,200 on import of service, ₹4,500 on all other ITC and ₹11,700 net](./assets/miscellaneous_reports_purchase_register.png)

For the bills behind a row, switch to **Summary by Invoice**.

Can't find a bill? Change **Sub Section**. Purchases from composition suppliers, and exempt, nil-rated or non-GST items, are in the second one.

### Summary of ITC Availed

Your ITC by where it came from: suppliers in India, reverse charge, imports or your <Term>ISD</Term>. It also splits inputs, capital goods and services, as GSTR-9 and auditors ask.

![Summary of ITC Availed for May 2026 with CGST and SGST of ₹4,700 each on input services and IGST of ₹16,200 on import of goods](./assets/miscellaneous_reports_itc_availed.png)

This is the GST on your bills, before any reversal. May's input services are ₹9,000 on office rent and ₹400 on a team lunch, and Resilient Tech can't claim the ₹400.

### HSN-wise-summary of inward supplies

Your purchases by HSN code and GST rate. Run it for the year when you prepare GSTR-9, or when an auditor asks what you bought.

![HSN summary of May 2026 purchases with HSN 85183000 at ₹60,000 and IGST of ₹10,800](./assets/miscellaneous_reports_hsn_inward.png)

An import shows at its Bill of Entry value, with customs duty in it. Resilient Tech's headsets, HSN 85183000, cost ₹50,000 on the supplier's bill and ₹60,000 here.

### GST Account-wise Summary

How much ITC each expense account carries, and how much of it you can claim. The columns are those of Table 14 in GSTR-9C.

![GST Account-wise Summary for May 2026 with ₹9,000 of ITC on office rent and ₹400 on entertainment expenses, none of it eligible](./assets/miscellaneous_reports_account_wise.png)

The report opens on **Sales**. Pick **Purchase** in **Voucher Type** to see your ITC, before anything you reversed with a journal entry.

### Bill of Entry Summary

What customs charged on each import, and whether you've booked the payment. In May, the headsets came in on Bill of Entry 4417205, and it's paid. The webcams' Bill of Entry, 4483912, has no journal entry yet, so ₹10,400 is still due.

![Bill of Entry Summary for May 2026 with a payment journal entry for BOE 4417205 and none for BOE 4483912](./assets/miscellaneous_reports_bill_of_entry.png)

An import still waiting for its Bill of Entry isn't here. The dates are Bill of Entry dates too, not those of the supplier's bill.

### ISD Invoice Register {#isd-invoice-register-report}

Does your head office get bills for services that all branches use? This report follows the ITC from those bills to each branch, for your GSTR-6. **Report View** has 3 stages: the bills, what you distributed, and what each branch received.

It goes by posting date. A branch that claims its ITC in a later month has it in that month's GSTR-3B. To set up and record distributions, see [Input Service Distributor](../configuration/input_service_distribution).

## Balances and rates

### GST Balance {#gst-balance-report}

What you owe on each GSTIN, from your own ledger. Look here before you pay: tick **Show Summary**, and each GSTIN gets a column. A minus is GST you owe, and a plus is credit you hold. On 31 May, Resilient Tech owes ₹9,000: CGST ₹4,500 and SGST ₹4,500.

![GST Balance summary on 31 May 2026 with a total of minus ₹9,000 for GSTIN 24ABGFR8461H1ZY](./assets/miscellaneous_reports_balance.png)

Untick **Show Summary** to see a month's opening balance, entries and closing balance for each GST account.

::: details Some transactions use GST accounts but have no Company GSTIN, so this report may be incorrect.
**Why:** an entry in a GST account doesn't say which GSTIN it belongs to, so it's missing from the summary.
**Fix:** click **Update GSTIN**. Open each voucher type it lists and set **Company GSTIN** on those entries. Then click **Update GSTIN** again, and **Execute Patch**.

With 1 GSTIN, the patch fills in your journal entries for you. With several, it puts the same GSTIN on every journal entry you left blank, so set those first.
:::

::: details From Date cannot be greater than To Date
**Why:** the summary doesn't use **From Date**, but still checks it when you pick an older **To Date**.
**Fix:** untick **Show Summary**, set both dates, then tick it again.
:::

### GST Tax Rate-wise Summary

How much you bought or sold at each GST rate. Run it when you check that the right rate went on your invoices, or when an auditor asks for turnover by rate.

![GST Tax Rate-wise Summary of May 2026 purchases with ₹75,000 at 0%, ₹8,000 at 5% and ₹1,50,000 at 18%](./assets/miscellaneous_reports_tax_rate.png)

Imports are in here twice. The ₹75,000 at 0% is what the supplier in Singapore billed, and the 18% row has the same goods from their Bills of Entry.

Reverse charge isn't in this total. It has its own choices in **Voucher Type**.

## Job work

### GST Job Work Stock Movement {#gst-job-work-stock-movement-report}

Goods you sent to a job worker and goods that came back, as ITC-04 asks for them. Resilient Tech sent 200 T-shirts to Palash Prints for printing, and 180 are back.

![Goods received back from Palash Prints in May 2026: 150 T-shirts against challan MAT-STE-00002, and 30 with no original challan](./assets/miscellaneous_reports_job_work.png)

Switch between the 2 lists in **Invoice Category**. To file, pick your **Company GSTIN** and a whole half-year or year, then click **Export JSON**. The file has both lists, ready to upload on the GST Portal.

A receipt with no **Original Challan No**, like the last 30 T-shirts, is left out of the file. On the Subcontracting Receipt, click **Fetch Original Document Reference** before you submit. Already submitted? Cancel and amend it.

New to job work in ERPNext? Read [how subcontracting works](/blog/posts/post5).

## GSTINs and API requests

### GSTIN Status

Every customer's and supplier's GSTIN, and whether it's still active. Pick **Cancelled** in **Status** once a quarter, to catch the ones that aren't. Utkarsh Stationers' GSTIN was cancelled on 31 Aug 2026.

![GSTIN Status filtered to Cancelled, listing Utkarsh Stationers LLP, cancelled on 31 Aug 2026](./assets/miscellaneous_reports_gstin_status.png)

The status is as old as **Last Updated** says. Click **Update** on a row to ask the GST Portal again.

### India Compliance API Usage

Where your API requests go: by document, by date or by type of request. Open it when credits run out sooner than you expect. You need the System Manager role.

![India Compliance API Usage by linked document, with 1 request for each invoice](./assets/miscellaneous_reports_api_usage.png)

ERPNext clears this log after 90 days unless you change **Log Settings**, so an older **From** date adds nothing. It counts up to the day before **To**, so today's requests show up tomorrow. For the credits you have left, see [India Compliance Account](../getting-started/india_compliance_account#balance).
