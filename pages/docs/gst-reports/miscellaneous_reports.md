---
description: Find the India Compliance report you need in ERPNext, from GSTR-1 totals and missing e-Invoices to ITC, GST balances and job work.

og_title: Find the right GST report - India Compliance App
og_url: https://docs.indiacompliance.app/docs/gst-reports/miscellaneous_reports

changes:
  - v: 16
    text: The Beta versions of GST Sales Register and GST Purchase Register replace the older reports with the same names. The itemised registers are removed.

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Find the right GST report - India Compliance App"
    description: "Find the India Compliance report you need in ERPNext, from GSTR-1 totals and missing e-Invoices to ITC, GST balances and job work."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/miscellaneous_reports"
---

# Find the right GST report

Find what you want to see in this table. To open the report, enter its name in the search bar (Ctrl+G).

| You want to see | Open |
| --- | --- |
| Your sales in the tables of GSTR-1 | [GST Sales Register](#gst-sales-register-report) |
| The invoices without an e-Invoice | [e-Invoice Summary](#e-invoice-summary) |
| The GST on advances that is not used yet | [GST Advance Detail](#gst-advance-detail) |
| Your ITC for the month | [GST Purchase Register](#gst-purchase-register-report) |
| The bills in your GSTR-3B | [GSTR-3B Details](./gstr3b#gstr-3b-details-report) |
| Your ITC on goods and on services | [Summary of ITC Availed](#summary-of-itc-availed) |
| Your ITC for each expense account | [GST Account-wise Summary](#gst-account-wise-summary) |
| What customs charged on your imports | [Bill of Entry Summary](#bill-of-entry-summary) |
| The ITC that your ISD distributed | [ISD Invoice Register](#isd-invoice-register-report) |
| The GST that you owe | [GST Balance](#gst-balance-report) |
| Your sales or purchases at each GST rate | [GST Tax Rate-wise Summary](#gst-tax-rate-wise-summary) |
| Your sales by HSN code | [HSN-wise-summary of outward supplies](#hsn-wise-summary-of-outward-supplies) |
| Your purchases by HSN code | [HSN-wise-summary of inward supplies](#hsn-wise-summary-of-inward-supplies) |
| The goods that went to a job worker and came back | [GST Job Work Stock Movement](#gst-job-work-stock-movement-report) |
| The customers and suppliers with a cancelled GSTIN | [GSTIN Status](#gstin-status) |
| What used your API credits | [India Compliance API Usage](#india-compliance-api-usage) |
| The figures for each row of GSTR-9 | [GSTR-9](./gstr9) |
| The TDS that you deducted | [TDS reports](../configuration/tds_configuration#reports) |
| Who changed an entry | [Audit Trail](../miscellaneous/audit_trail#audit-trail-report) |

The pictures on this page show the reports of 1 company, Resilient Tech.

## Sales

### GST Sales Register {#gst-sales-register-report}

This report shows your sales in the tables of <Term k="gstr-1">GSTR-1</Term>. Use it before you file GSTR-1.

Select **Overview** in **Summary By**.

::: example
In October, Resilient Tech has 2 invoices of ₹2,00,000 in total to registered customers, 1 export of ₹60,000 and 1 credit note of ₹20,000.

![GST Sales Register for October 2026 with 2 B2B invoices of ₹2,00,000, 1 export of ₹60,000 and 1 credit note of ₹20,000](./assets/miscellaneous_reports_sales_register.png)
:::

- To see the invoices in 1 table of GSTR-1, select **Summary by Item** in **Summary By**. Then select the table in **Invoice Category**.
- If the total is less than in the **Sales Register** of ERPNext, look for opening invoices and for invoices between branches with the same GSTIN. This report does not include them.

### e-Invoice Summary

This report shows the e-Invoice status of each invoice. Check it every week, to find an invoice without an <Term>IRN</Term> before the [30-day limit](../ewaybill-and-einvoice/gst_settings#e-invoice-settings).

::: example
In May, the e-Invoice for Malnad Silkweave Pvt Ltd is generated. The e-Invoice of ₹1,18,000 for Tanvi Agro Foods LLP failed.

![e-Invoice Summary for May 2026 with the invoice to Malnad Silkweave Pvt Ltd Generated and the invoice to Tanvi Agro Foods LLP Failed](./assets/miscellaneous_reports_e_invoice.png)
:::

- Keep **e-Invoice Status** empty. An invoice without an e-Invoice can be **Pending**, **Failed** or **Auto-Retry**. If you select 1 status, the report hides the others.
- If the status is **Failed**, [find the error and its fix](../ewaybill-and-einvoice/troubleshooting).
- If an invoice is not in the list, tick **Show Not Applicable**. The report then also shows the invoices that need no e-Invoice, such as a sale to a customer without a GSTIN.

### HSN-wise-summary of outward supplies

This report shows your sales by HSN code and GST rate, for the dates that you select. [GSTR-1](./gstr1) already has this table for the month that you file. Use this report for a quarter or a year.

To send the table to your consultant, click **Download JSON**.

![HSN summary of November 2026 sales with ₹60,000 under 998313 and ₹1,00,000 under 998314, both B2B](./assets/miscellaneous_reports_hsn_outward.png)

For sales from May 2025, GSTR-1 needs B2B and B2C sales in separate HSN tables. To separate them, tick **Bifurcate HSN Summary**. It is not ticked when the report opens.
<small>Source: [Creation of Outward Supplies Return in GSTR-1, GST Portal](https://tutorial.gst.gov.in/userguide/returns/Creation_of_Outward_Supplies_Return_in_GSTR-1.htm)</small>

### GST Advance Detail

If you paid GST on an advance from a customer, your later invoices use that GST. This report shows how much of it is left.

::: example
In May, Malnad Silkweave Pvt Ltd paid an advance of ₹1,18,000, with IGST of ₹18,000 in it. The first invoice used ₹9,000, so ₹9,000 is left.

![GST Advance Detail with the ₹1,18,000 advance from Malnad Silkweave Pvt Ltd, GST paid of ₹18,000 and GST allocated of ₹9,000](./assets/miscellaneous_reports_advances.png)
:::

To see the advances of a past month, tick **Show For Period** and set **From Date**. If it is not ticked, the report shows only the advances that have an amount left today. **To Date** does not change this.

To record an advance, see [GST on advance payments](../configuration/other_transaction#gst-on-advanced-payments).

## Purchases and ITC

3 of these reports count a bill in its [ITC claim period](./itc_claim_period), not in the month of its posting date: GST Purchase Register, Summary of ITC Availed and HSN-wise-summary of inward supplies.

::: example
Resilient Tech posted a housekeeping bill of ₹10,000 in November and deferred its <Term>ITC</Term>. These reports do not show the bill in November.
:::

To see all the bills that you posted in a month, select **Posting Date** in **Filter By**. GST Account-wise Summary always uses the posting date.

### GST Purchase Register {#gst-purchase-register-report}

This report shows your ITC in the rows of Table 4 of <Term k="gstr-3b">GSTR-3B</Term>. Compare the 2 before you file GSTR-3B.

Select **Overview** in **Summary By**.

::: example
The net ITC of Resilient Tech for November is ₹11,700, the same as in [its GSTR-3B](./gstr3b).

![GST Purchase Register for November 2026 with IGST of ₹7,200 on import of service, ₹4,500 on all other ITC and ₹11,700 net](./assets/miscellaneous_reports_purchase_register.png)
:::

- To see the bills in an amount, select **Summary by Invoice** in **Summary By**.
- If you cannot find a bill, select **Values of exempt, nil rated and non-GST inward supplies** in **Sub Section**. Purchases from composition suppliers are there too.

### Summary of ITC Availed

This report shows where your ITC comes from: suppliers in India, reverse charge, imports or your <Term>ISD</Term>. It also separates inputs, capital goods and services. GSTR-9 and auditors ask for this split.

![Summary of ITC Availed for May 2026 with CGST and SGST of ₹4,700 each on input services and IGST of ₹16,200 on import of goods](./assets/miscellaneous_reports_itc_availed.png)

The amounts are the GST on your bills, before any reversal.

::: example
In May, the input services have ₹9,000 of GST on office rent and ₹400 on a team lunch. Resilient Tech cannot claim the ₹400.
:::

### HSN-wise-summary of inward supplies

This report shows your purchases by HSN code and GST rate. Use it for the full year when you prepare GSTR-9, or when an auditor asks what you bought.

![HSN summary of May 2026 purchases with HSN 85183000 at ₹60,000 and IGST of ₹10,800](./assets/miscellaneous_reports_hsn_inward.png)

The value of an import comes from its Bill of Entry, so it includes the customs duty.

::: example
The headsets of Resilient Tech, HSN 85183000, cost ₹50,000 on the supplier's bill and ₹60,000 here.
:::

### GST Account-wise Summary

This report shows the ITC on each expense account, and how much of it you can claim. It has the columns of Table 14 in GSTR-9C.

Select **Purchase** in **Voucher Type**. The report opens with **Sales**.

![GST Account-wise Summary for May 2026 with ₹9,000 of eligible ITC on office rent, and ₹400 on entertainment expenses that is not eligible](./assets/miscellaneous_reports_account_wise.png)

If you reversed ITC with a Journal Entry, the report does not subtract it. Subtract it from the eligible ITC yourself. To find the amount, select **Sales** in **Voucher Type** and look for **Ineligible ITC from Journal Entry**.

### Bill of Entry Summary

This report shows what customs charged on each import, and whether you recorded the payment.

::: example
In May, Resilient Tech paid Bill of Entry 4417205, for headsets. Bill of Entry 4483912, for webcams, has no Journal Entry yet, so ₹10,400 is still due.

![Bill of Entry Summary for May 2026 with a payment Journal Entry for BOE 4417205 and none for BOE 4483912](./assets/miscellaneous_reports_bill_of_entry.png)
:::

The report uses the date of the Bill of Entry, not the date of the supplier's bill. If an import has no Bill of Entry yet, the report does not show it. To record an import and pay customs, see [Import goods with a Bill of Entry](../configuration/import_and_bill_of_entry).

### ISD Invoice Register {#isd-invoice-register-report}

If your head office gets bills for services that all branches use, this report follows the ITC from those bills to each branch. Use it for GSTR-6.

Select what you want to see in **Report View**:

| Report View | Shows |
| --- | --- |
| **Purchase Invoice** | The bills for the shared services |
| **ISD Distribution Invoice** | The ITC that you distributed |
| **ISD Recipient Invoice** | The ITC that each branch received |

The report uses the posting date. If a branch claims its ITC in a later month, the ITC is in the GSTR-3B of that month.

To set up and record distributions, see [Input Service Distributor](../configuration/input_service_distribution).

## Balances and rates

### GST Balance {#gst-balance-report}

This report shows the GST that you owe for each GSTIN, from your GST accounts. Check it before you pay.

Tick **Show Summary**. The report then shows the balance on the **To Date**, with 1 column for each GSTIN. A negative amount is GST that you owe. A positive amount is credit that you have.

::: example
On 31 May, Resilient Tech owes ₹9,000: CGST ₹4,500 and SGST ₹4,500. Each is the output tax of ₹9,000, less the input tax of ₹4,500.

![GST Balance summary on 31 May 2026 with a total of minus ₹9,000 for the GSTIN of Resilient Tech](./assets/miscellaneous_reports_balance.png)
:::

To see the opening balance, the entries and the closing balance of each GST account for a month, untick **Show Summary**.

#### If something goes wrong

::: details Some transactions use GST accounts but have no Company GSTIN, so this report may be incorrect. Use Update GSTIN to fix them.
**Why:** an entry in a GST account has no GSTIN, so the summary does not include it.

**Fix:**

1. Click **Update GSTIN**. India Compliance lists the voucher types that have these entries.
2. Open each voucher type and set **Company GSTIN** on the entries.
3. Click **Update GSTIN** again, then click **Execute Patch**.
4. Check the **Company**, then click **Execute Patch** again.

If you have 1 GSTIN, the patch sets it on your Journal Entries for you. If you have more than 1 GSTIN, set it on each Journal Entry before you run the patch. The patch puts the same GSTIN on all the Journal Entries that you left empty.
:::

::: details From Date cannot be greater than To Date
**Why:** **Show Summary** hides **From Date**, but the report still compares it with **To Date**.

**Fix:** untick **Show Summary** and set both dates. Then tick **Show Summary** again.
:::

### GST Tax Rate-wise Summary

This report shows your sales or purchases at each GST rate. Use it to check the rates on your invoices, or when an auditor asks for turnover by rate.

Select **Sales Invoice** or **Purchase Invoice** in **Voucher Type**.

![GST Tax Rate-wise Summary of May 2026 purchases with ₹75,000 at 0%, ₹8,000 at 5% and ₹1,50,000 at 18%](./assets/miscellaneous_reports_tax_rate.png)

- The report counts each import 2 times. When you add the rows, subtract your import bills from the row for 0%. Here, the ₹75,000 at 0% is on the bills of the supplier in Singapore. The row for 18% has the same goods again, from their Bills of Entry.
- The total does not include reverse charge. To see it, select **Sales Reverse Charge** or **Purchase Reverse Charge** in **Voucher Type**.

## Job work

### GST Job Work Stock Movement {#gst-job-work-stock-movement-report}

This report shows the goods that you sent to a job worker and the goods that came back. Use it to file ITC-04.

Select one of the 2 lists in **Invoice Category**.

::: example
In May, Resilient Tech sent 200 T-shirts to Palash Prints LLP for printing, and 180 came back.

![Goods received back from Palash Prints LLP in May 2026: 150 T-shirts against challan MAT-STE-00002, and 30 with no original challan](./assets/miscellaneous_reports_job_work.png)
:::

To file ITC-04:

1. Select the **Company GSTIN**.
2. Set **From Date** and **To Date** to a full half-year or a full year.
3. Click **Export JSON**. The file has both lists.
4. Upload the file on the GST Portal.

If a receipt has no **Original Challan No**, like the 30 T-shirts here, the file does not include it. Open the Subcontracting Receipt and click **Fetch Original Document Reference** before you submit it. If you already submitted it, cancel and amend it.

If job work is new to you, read [how subcontracting works](/blog/posts/subcontracting-workflow) in ERPNext.

## GSTINs and API requests

### GSTIN Status

This report shows whether the GSTIN of each customer and supplier is active.

Every quarter, select **Cancelled** in **Status**.

::: example
The GSTIN of Utkarsh Stationers LLP was cancelled on 31 Aug 2026.

![GSTIN Status filtered to Cancelled, with Utkarsh Stationers LLP, cancelled on 31 Aug 2026](./assets/miscellaneous_reports_gstin_status.png)
:::

**Last Updated** shows how old the status is. To get the current status from the GST Portal, click **Update** on the row.

### India Compliance API Usage

This report shows what used your API requests. Use it if your credits finish sooner than you expect. You need the System Manager role.

In **Report by**, select **Linked Document**, **Date** or **Endpoint**. An endpoint is a type of request.

![India Compliance API Usage by linked document, with 1 request for each Sales Invoice](./assets/miscellaneous_reports_api_usage.png)

- The report does not include the requests of the **To** date. In **To**, select the day after the last day that you want to see. Today's requests show tomorrow.
- ERPNext deletes this log after 90 days, so an earlier **From** date adds nothing. To keep the log longer, change **Log Settings**.
- To see the credits that you have left, open your [India Compliance Account](../getting-started/india_compliance_account#balance).
