---
description: Match your purchase invoices with GSTR-2B in ERPNext each month, then decide what to do with every bill that doesn't match, from accepting and linking to asking the supplier for a correction.

og_title : Reconcile purchases with GSTR-2B - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/purchase-reconciliation/reconciling_purchase

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Reconcile purchases with GSTR-2B - India Compliance Documentation"
    description: "Match your purchase invoices with GSTR-2B in ERPNext each month, then decide what to do with every bill that doesn't match, from accepting and linking to asking the supplier for a correction."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/purchase-reconciliation/reconciling_purchase"
---

# Reconcile purchases with GSTR-2B

The Purchase Reconciliation Tool sets your purchase invoices beside the bills your suppliers reported in <Term k="gstr-2b">GSTR-2B</Term>, and shows you which ones match. You claim <Term>ITC</Term> on a match once 2B shows its **ITC Availability** as Yes, and chase the rest.

Run it each month once 2B is out on the 14th, and before you file <Term k="gstr-3b">GSTR-3B</Term>.

::: info Legal basis
Section 16(2)(aa) of the CGST Act 2017, in force from 1 Jan 2022 by [Notification 39/2021-Central Tax](https://www.gstcouncil.gov.in/sites/default/files/2024-05/notfctn-39-central-tax-english-2021.pdf), and Rule 36(4) of the CGST Rules 2017: a registered buyer claims ITC on an invoice only once the supplier reports it in GSTR-1 and it shows in the buyer's GSTR-2B. Checked 15 Dec 2026.
:::

![Generating September's reconciliation, accepting the exact match and marking the rent mismatch Pending](./assets/reconciling_purchase.webm "Frappe's bill matches, so Resilient Tech accepts it. The rent bill waits for the landlord's correction.")

Resilient Tech booked 4 bills in September, and its 2B for September has 4 rows. Frappe's ₹25,000 hosting bill, with IGST ₹4,500, is the only one that matches exactly. The rest each need a decision: a brochure bill with its number cut short, a rent bill that differs, a housekeeping bill the supplier hasn't reported, and conference passes nobody booked.

## Before you begin

- Set up API access to the GST Portal once: see [Setting up Purchase Reconciliation Tool](./purchase_reconciliation_setup).
- Book each purchase with the supplier's bill number in **Supplier Invoice No**. The tool matches on it.

## Reconcile a month {#reconciliation}

::: steps

### Download the month's GSTR-2B

In **Purchase Reconciliation Tool**, click **Download 2A/2B**, keep **GSTR 2B** and pick the period. **Download Missing** fetches the months you don't have yet. If your GST Portal session has expired, enter the OTP the portal sends you.

![Download Data from GSTN dialog with GSTR 2B and 1 Sep to 30 Sep 2026 picked](./assets/reconciling_purchase_stills_download_2b.png "September's 2B is already in, so nothing is pending.")

No API access? Download the 2B JSON from the GST Portal, click **Upload 2A/2B** and attach it. The tool reads the month from the file. To download and reconcile on a schedule instead, turn on [Auto Reconcile Purchases](./auto_reconcile).

### Generate

Set **Period** to **Custom**, from 1 Sep to 30 Sep, and click **Generate**. The tool pairs 2B rows with your purchase invoices, and **Match Summary** counts them by status.

![Match Summary for September with 1 Exact Match, 1 Suggested Match, 1 Mismatch, 1 Only in 2A/2B and 1 Only in Books](./assets/reconciling_purchase_stills_match_summary.png "1 pair matches exactly, and each of the other 4 rows is a case below.")

### Act on each status

Accept what matches, then decide on the rest, case by case below. The tool keeps every match and action, so your next **Generate** picks up where you stopped.

:::

## When the bill matches

Frappe's bill number and every amount agree with 2B, so it's an **Exact Match**.

![Detail view of Frappe's bill with the same bill number, IGST ₹4,500 and taxable value ₹25,000 on both sides](./assets/reconciling_purchase_stills_exact_match.png)

A **Suggested Match** is nearly there: the bill number is close, or an amount differs by ₹1 or less. Open it and check before you accept. For Rangrez Design Studio's brochure bill, [copy the bill number from 2B](#copy-details-from-gstr2a-2b) first.

To accept a whole status at once, tick it in **Match Summary** and click **Actions > Accept**. Accept works only on pairs: tick a row with one side missing, and the tool skips it and says "Accept applies only to matched rows".

That's it: Frappe's ₹29,500 purchase invoice now shows **2A/2B Status: Reconciled** under **Supplier Invoice No**.

![Frappe's purchase invoice showing 2A/2B Status Reconciled under its Supplier Invoice No](./assets/reconciling_purchase_stills_pi_status.png)

## When the amounts differ

Atulya Spaces raised the office rent to ₹60,000 from September. Resilient Tech booked ₹60,000 with CGST ₹5,400 and SGST ₹5,400, but the landlord reported last year's ₹50,000 in GSTR-1. So 2B gives ₹9,000 of ITC, not ₹10,800.

That's a **Mismatch**. The tool paired the bill, but something differs: an amount, the bill number, or the supplier's GSTIN under the same PAN. In **Document View**, click the eye on the row to see both sides, with the differences marked.

![Detail view of Atulya Spaces' rent bill, with CGST and SGST of ₹4,500 in 2B against ₹5,400 in the books](./assets/reconciling_purchase_stills_mismatch.png)

- **The supplier's figure is wrong:** ask them to amend the invoice in their next GSTR-1, and mark the row **Pending**. The amended invoice comes in a later 2B and takes this row's place, with your link and action. Accept it then.
- **Your books are wrong:** cancel and amend the purchase invoice, then click **Generate** again.

Until then, claim only the ITC that 2B shows.

## When the supplier hasn't reported the bill

**Only in Books** means you booked the bill, but your supplier hasn't reported it in GSTR-1 yet. Resilient Tech's ₹21,240 housekeeping bill from Rudra Facility Services is one: it isn't in 2B, so it gives no ITC this month.

Write to the supplier from **Supplier View**: click the mail icon on their row. India Compliance opens a ready email to them, with their reconciliation sheet attached.

![Email to Rudra Facility Services about the September reconciliation, addressed to their billing contact](./assets/reconciling_purchase_stills_only_in_books_email.png "To fills in from the supplier's primary contact.")

The download icon beside the mail icon saves the same sheet, and **Export** saves every row on screen.

Leave the bill as it is. Once the supplier files, it shows in a later 2B and matches on your next **Generate**. Until then, a Payment Entry to the supplier marks the bill with a warning, so you can hold the payment.

**Pending** is for 2B rows, so it doesn't apply here. **Ignore** a bill only when no 2B row will ever come for it. Ignored rows leave the list: tick **Include Ignored** to see them again.

## When the bill isn't in your books

**Only in 2A/2B** means a supplier reported a bill you never booked. One of Resilient Tech's team bought conference passes from Ishaara Events on the company GSTIN, and the ₹23,600 bill never reached accounts.

Click the eye on the row, then pick what fits:

- **Nobody booked it:** click **Create** for a purchase invoice with the supplier, bill number and date filled in. Add the items and submit: the tool links the invoice to the row. If your amounts differ from 2B, India Compliance says so when you save.
- **You booked it under another number:** pick that bill in **Document Name** and click **Link**.
- **You're still finding it:** mark it **Pending**.
- **It isn't your bill:** **Ignore** it. Ask the supplier to correct the GSTIN they billed, or reject the bill in the [Invoice Management System](/docs/gst-reports/gst_ims).

![Detail view of Ishaara Events' 2B row for ₹20,000 with IGST ₹3,600, no purchase invoice beside it, and the 4 ways to settle it](./assets/reconciling_purchase_stills_only_in_2b.png)

## Copy the bill number and date from 2B {#copy-details-from-gstr2a-2b}

Rangrez Design Studio billed Resilient Tech ₹15,000 for brochure design, with IGST ₹2,700: a total of ₹17,700. Accounts typed the bill number as 318, but 2B has RDS/26-27/0318. The date and amounts agree, so it's a **Suggested Match**.

When a pair differs only in the bill number or date you typed, copy the supplier's values into your purchase invoice. Click the eye on the row, tick the values and click **Copy**. Then click **Accept**.

![Detail view of Rangrez Design Studio's bill with Bill No ticked, 318 struck out and RDS/26-27/0318 in its place](./assets/reconciling_purchase_stills_copy.png "Copy replaces 318 with the number Rangrez reported.")

For many pairs at once, tick them and click **Actions > Copy Data**, then **Apply**.

## Which bills the tool compares {#understaning-which-documents-shall-be-considered-for-reconciliation}

- The 2B rows of each month in **Period**.
- Your purchase invoices posted in **Period**, and any still unmatched from the start of the previous financial year. A bill booked in August can still find its row in September's 2B.
- With **GST Return** set to **Both GSTR 2A & 2B**, the 2A rows too, so you also see bills suppliers reported for those months after their 2B was made.
