---
description: Compare your purchase invoices in ERPNext with GSTR-2B every month. Accept the bills that match, correct the ones that do not, and ask the supplier to report a missing bill.

og_title : Reconcile purchases with GSTR-2B - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/purchase-reconciliation/reconciling_purchase

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Reconcile purchases with GSTR-2B - India Compliance Documentation"
    description: "Compare your purchase invoices in ERPNext with GSTR-2B every month. Accept the bills that match, correct the ones that do not, and ask the supplier to report a missing bill."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/purchase-reconciliation/reconciling_purchase"
---

# Reconcile purchases with GSTR-2B

The Purchase Reconciliation Tool compares your purchase invoices with the bills that your suppliers reported in <Term k="gstr-2b">GSTR-2B</Term>. It shows which bills match. You decide what to do with the others.

Do this every month, after GSTR-2B comes on the 14th and before you file <Term k="gstr-3b">GSTR-3B</Term>. You can claim <Term>ITC</Term> on a bill only after the supplier reports it and it shows in your GSTR-2B.
<small>Source: [GSTR-2B FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/FAQ_gstr2b.htm) and [Circular 193/05/2023-GST, GST Council](https://www.gstcouncil.gov.in/sites/default/files/2024-06/circular-cgst-193.pdf)</small>

![Reconciliation for September, with the exact match accepted and the rent mismatch marked Pending](./assets/reconciling_purchase.webm "The example on this page is Resilient Tech's September 2026.")

## Before you begin

- Complete the [GST Returns API setup](./purchase_reconciliation_setup).
- Submit the purchase invoices of the month. Enter the supplier's bill number in **Supplier Invoice No**.

## Reconcile a month

::: steps

### Download GSTR-2B

1. In **Purchase Reconciliation Tool**, click **Download 2A/2B**.
2. In **Period**, select **Custom**. In **Date Range**, select the first and the last day of the month.
3. Click **Download Missing**. It downloads only the months that you do not have.
4. Wait for the message **Successfully Imported**.

![Download Data from GSTN dialog with GSTR 2B and 1 Sep to 30 Sep 2026 selected](./assets/reconciling_purchase_stills_download_2b.webp "Resilient Tech has the GSTR-2B of September already, so no download is pending.")

If you see **Upload 2A/2B** in place of **Download 2A/2B**, complete the [GST Returns API setup](./purchase_reconciliation_setup) first.

If India Compliance asks for an OTP, enter it. The GST Portal sends it to the registered mobile number and email of the GSTIN.

If you file every quarter, the GST Portal makes GSTR-2B once for the quarter. Select the first and the last day of the quarter.

### Generate the summary

On the form, select **Custom** in **Period** and enter the same dates. Then click **Generate**. **Match Summary** shows how many documents are in each status.

![Match Summary for September with 1 document in each of the 5 statuses](./assets/reconciling_purchase_stills_match_summary.webp)

### Compare a bill with your purchase invoice

Open **Document View** and click the eye icon on a row. The values in GSTR-2B and in your purchase invoice show side by side.

![Detail View of Frappe's bill with the same bill number, IGST ₹4,500 and taxable value ₹25,000 on both sides](./assets/reconciling_purchase_stills_exact_match.webp)

### Decide by status

Find the status of each row in this table. Then do what the last column says.

| Status | What it means | Example | What to do |
| --- | --- | --- | --- |
| **Exact Match** | The bill number, the GSTINs and all the amounts are the same. | Cloud hosting from Frappe, ₹25,000 | [Accept it](#accept-the-bills-that-match) |
| **Suggested Match** | The bill number is almost the same, or an amount differs by ₹1 or less. | Brochure design from Rangrez Design Studio, ₹15,000 | [Correct the bill number](#correct-the-bill-number-or-date), then accept it |
| **Mismatch** | An amount, the bill number, a GSTIN, the place of supply or the reverse charge is different. | Office rent from Atulya Spaces, ₹60,000 | [Find the error](#find-the-error-in-a-mismatch) |
| **Only in Books** | The supplier did not report the bill. | Housekeeping from Rudra Facility Services, ₹18,000 | [Write to the supplier](#ask-the-supplier-to-report-a-bill) |
| **Only in 2A/2B** | You have no purchase invoice for the bill. | Conference passes from Ishaara Events, ₹20,000 | [Create or link the purchase invoice](#create-or-link-a-missing-purchase-invoice) |

India Compliance saves every match and action. The next time you click **Generate**, you continue from there.

:::

To download and compare on fixed days of the week, [turn on auto reconciliation](#reconcile-automatically-on-fixed-days).

## Accept the bills that match

1. In **Match Summary**, tick **Exact Match**.
2. Click **Actions > Accept**.

Frappe's purchase invoice now shows **2A/2B Status: Reconciled** under **Supplier Invoice No**.

![Frappe's purchase invoice with 2A/2B Status Reconciled under its Supplier Invoice No](./assets/reconciling_purchase_stills_pi_status.webp)

For a **Suggested Match**, compare the 2 sides before you accept it.

You can claim the ITC if **ITC Availability** is **Yes** for the bill in **Document View**.

## Correct the bill number or date

If only the bill number or the bill date is wrong in your purchase invoice, copy the supplier's value from GSTR-2B.

::: example
Resilient Tech entered the bill number of Rangrez Design Studio as 318. GSTR-2B has RDS/26-27/0318. The date and the amounts are the same.
:::

1. In **Document View**, click the eye icon on the row.
2. Tick the value that is different, for example **Bill No**.
3. Click **Copy**. India Compliance changes the value in your purchase invoice.
4. Click **Accept**.

![Detail View of Rangrez Design Studio's bill with Bill No ticked, and RDS/26-27/0318 in place of 318](./assets/reconciling_purchase_stills_copy.webp)

To correct many rows, tick them and click **Actions > Copy Data**. Then click **Apply**.

## Find the error in a mismatch

In **Document View**, click the eye icon on the row. India Compliance marks the values that are different.

::: example
Atulya Spaces increased the office rent to ₹60,000 from September. Resilient Tech entered ₹60,000, with CGST ₹5,400 and SGST ₹5,400. The landlord reported the old rent of ₹50,000. GSTR-2B gives ₹9,000 of ITC, not ₹10,800.

![Detail View of Atulya Spaces' rent bill, with CGST and SGST of ₹4,500 in GSTR-2B and ₹5,400 in the purchase invoice](./assets/reconciling_purchase_stills_mismatch.webp)
:::

- If the supplier's value is wrong, ask the supplier to amend the invoice in the next GSTR-1. Then click **Pending**. The amended bill comes in a later GSTR-2B and replaces this row. The match stays, so you can accept it then.
- If your purchase invoice is wrong, cancel and amend it. Then click **Generate** again.

Until the supplier corrects the bill, claim only the ITC that GSTR-2B shows.

## Ask the supplier to report a bill

**Only in Books** means that your supplier did not report the bill in GSTR-1. It is not in your GSTR-2B, so you cannot claim the ITC yet.

::: example
In September, this is the housekeeping bill of ₹18,000 from Rudra Facility Services.
:::

1. Open **Supplier View** and click the email icon on the supplier's row. India Compliance opens an email to the primary contact of the supplier, with an Excel file of the supplier's bills.
2. Check the email and click **Send**.

![Email to Rudra Facility Services about the September reconciliation, addressed to their billing contact](./assets/reconciling_purchase_stills_only_in_books_email.webp)

Do not change your purchase invoice. After the supplier reports the bill, it comes in a later GSTR-2B. It matches the next time you click **Generate**.

Until then, a Payment Entry for this purchase invoice shows a warning. You can hold the payment.

If the bill will never come in GSTR-2B, click the eye icon on the row and click **Ignore**. To see the ignored rows again, tick **Include Ignored** and click **Generate**.

To download the Excel file without an email, click the download icon on the supplier's row. To download all the rows on the screen, click **Export**. To export the whole GSTR-2B in the layout of the GST Portal's Excel file, see [Export GSTR-2A or GSTR-2B to Excel](../gst-reports/gst_return_export).

## Create or link a missing purchase invoice

**Only in 2A/2B** means that a supplier reported a bill, but you have no purchase invoice for it.

::: example
In September, an employee of Resilient Tech bought conference passes from Ishaara Events with the company GSTIN. The bill of ₹20,000 did not come to the accounts team.
:::

In **Document View**, click the eye icon on the row. Then do 1 of these:

- If the bill is not in your books, click **Create**. A new purchase invoice opens with the supplier, the bill number and the bill date. Add the items and submit it. India Compliance links it to the row. If your values are different from GSTR-2B, a message shows when you save.
- If the bill is in your books with another number, select the purchase invoice in **Document Name**. Then click **Link**.
- If you need time to check the bill, click **Pending**.
- If the bill is not yours, click **Ignore**. Ask the supplier to correct the GSTIN on the bill, or reject the bill in the [Invoice Management System](../gst-reports/gst_ims).

![Detail View of Ishaara Events' bill for ₹20,000 with IGST ₹3,600, with no purchase invoice and the buttons Create, Link, Pending and Ignore](./assets/reconciling_purchase_stills_only_in_2b.webp)

After you create or link the purchase invoice, the status of the row is **Manual Match**. Click the eye icon on the row again. Then click **Accept**.

## Which documents the tool compares

- The bills in GSTR-2B for each month in **Period**.
- The purchase invoices that you posted in **Period**.
- Your Bills of Entry, with the [imports in GSTR-2B](../configuration/import_and_bill_of_entry#returns).
- Your older purchase invoices that have no match, from the start of the previous financial year. For example, a purchase invoice of August can match a bill in the GSTR-2B of September.
- The bills in <Term>GSTR-2A</Term>, if you select **Both GSTR 2A & 2B** in **GST Return**. This also shows the bills that suppliers reported for those months after GSTR-2B came.

## If something goes wrong

::: details There are no pending downloads for the selected period.
**Why:** you already have the GSTR-2B of this period, or it is before the 14th and GSTR-2B is not ready.

**Fix:** if you have GSTR-2B, continue with [step 2](#generate-the-summary). If it is not ready, download it on the 14th or later. To download a month again, click **Download All**. See [Fix GST returns errors](../gst-reports/troubleshooting#there-are-no-pending-downloads-for-the-selected-period).
:::

::: details Accept applies only to matched rows. Rows with one side missing were skipped.
**Why:** you ticked a row that is **Only in Books** or **Only in 2A/2B**. India Compliance accepts a row only if it has a bill and a purchase invoice.

**Fix:** [link or create the purchase invoice](#create-or-link-a-missing-purchase-invoice), then accept the row. See [Fix GST returns errors](../gst-reports/troubleshooting#accept-applies-only-to-matched-rows-rows-with-one-side-missing-were-skipped).
:::

::: details Pending does not apply to Only in Books rows. They were skipped.
**Why:** **Pending** is for a bill that is in GSTR-2B. This bill is not there.

**Fix:** do not select an action. [Write to the supplier](#ask-the-supplier-to-report-a-bill). See [Fix GST returns errors](../gst-reports/troubleshooting#pending-does-not-apply-to-only-in-books-rows-they-were-skipped).
:::

For other messages, see [Fix GST returns errors](../gst-reports/troubleshooting).

## Reconcile automatically on fixed days

India Compliance downloads GSTR-2A and GSTR-2B on the days that you select, and compares them with your purchase invoices. Use this to know which suppliers reported their bills before you pay them.

:::: steps

### Select the days

1. In **GST Settings**, open the **Purchase Reconciliation** tab and tick **Enable Auto Reconciliation**.
2. In **Inward Supply Period in months**, enter **2**. This is the current month and the month before it.
3. Under **Auto Reconciliation Days**, tick only the days that you need.
4. Click **Save**.

![Purchase Reconciliation tab with Enable Auto Reconciliation, a period of 2 months, and Tuesday ticked](./assets/reconciling_purchase_stills_auto_days.webp)

On each of these days, India Compliance downloads at 2 AM and compares at 4 AM. Each download uses [API credits](../getting-started/india_compliance_account#credits).

::: example
Resilient Tech pays its suppliers on Tuesday, so it ticks **Tuesday**. The result is ready on Tuesday morning.
:::

India Compliance downloads each month only once. To get the bills that suppliers report later, click **Download All** in **Purchase Reconciliation Tool**.

### Log in to the GST Portal for each GSTIN

A login lasts about 6 hours, and the download starts at 2 AM. Do this step after 9 PM on the evening before each day that you ticked.

1. In **Purchase Reconciliation Tool**, click **Download 2A/2B**. Keep **All** in **Company GSTIN**.
2. In **Period**, select **Last Month**. Then click **Download All**.
3. Enter the OTP for each GSTIN. The GST Portal sends it to the registered mobile number and email of the GSTIN.

![Download Data from GSTN dialog with All in Company GSTIN and Last Month in Period](./assets/reconciling_purchase_stills_download_all.webp)

If the login of a GSTIN ends before 2 AM, India Compliance does not download for that GSTIN. It compares only the months that you already have.

::::

::: check
On the next day that you ticked, open **Purchase Reconciliation Tool** and click **Generate**. Then [decide by status](#decide-by-status).
:::

### If auto reconciliation does not run

- If **Use API in Sandbox Mode?** is ticked in **GST Settings**, untick it. Auto reconciliation does not run in sandbox mode.
- If the API access period on the GST Portal is over, [turn on API access and select the GSP and the ASP again](./purchase_reconciliation_setup#turn-on-api-access-on-the-gst-portal). Then [log in again](#log-in-to-the-gst-portal-for-each-gstin).
