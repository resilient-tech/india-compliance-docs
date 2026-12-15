---
description: Prepare GSTR-1 from your sales in ERPNext with India Compliance, match it to your GST ledgers and the GST Portal, then file it with an EVC OTP or upload its JSON on the portal.

og_title : Prepare and file GSTR-1 - India Compliance App
og_url : https://docs.indiacompliance.app/docs/gst-reports/gstr1

changes:
  - v: 16
    text: GSTR-1 Beta is now named GSTR-1, and the legacy GSTR-1 report is removed.

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Prepare and file GSTR-1 - India Compliance App"
    description: "Prepare GSTR-1 from your sales in ERPNext with India Compliance, match it to your GST ledgers and the GST Portal, then file it with an EVC OTP or upload its JSON on the portal."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/gstr1"
---

# Prepare and file GSTR-1 {#gstr-1-beta}

India Compliance builds your <Term k="gstr-1">GSTR-1</Term> from the sales you've booked, matches it to your GST ledgers and the GST Portal, and files it. Open it once the period's invoices are in, a few days before the due date.

::: info Legal basis
Section 37 of the CGST Act 2017 and Rule 59 of the CGST Rules 2017, with [Notification 83/2020-Central Tax](https://gstcouncil.gov.in/sites/default/files/2024-05/notfctn-83-central-tax-english-2020.pdf). From 1 Jan 2021, every regular taxpayer files GSTR-1 by the 11th of the next month, or by the 13th of the month after the quarter under QRMP. Checked 15 Dec 2026.
:::

![October's GSTR-1 built from the books, its total liability matching the GST ledgers](./assets/gstr1.webm "Resilient Tech's October GSTR-1 owes what its ledgers say: IGST ₹14,400, CGST and SGST ₹9,000 each.")

Resilient Tech's October has 4 documents:

| Document | GSTR-1 section | Taxable value | GST |
| --- | --- | --- | --- |
| Invoice to Malnad Silkweave, Mysuru | B2B Regular | ₹1,00,000 | IGST ₹18,000 |
| Invoice to Tanvi Agro Foods, Ahmedabad | B2B Regular | ₹1,00,000 | CGST ₹9,000 + SGST ₹9,000 |
| Support for Harbourline Logistics, London, under <Term>LUT</Term> | Export Without Payment of Tax | ₹60,000 | None |
| Credit note to Malnad Silkweave for a ₹20,000 discount | Credit/Debit Notes (Registered) | -₹20,000 | IGST -₹3,600 |
| **Total Liability** | | ₹2,40,000 | IGST ₹14,400, CGST ₹9,000, SGST ₹9,000 |

## Before you begin

- Submit the period's Sales Invoices, each with the customer's GSTIN and an HSN/SAC code. See [GST setup](../configuration/gst_setup).
- To upload and file from India Compliance, you need API access through your [India Compliance Account](../getting-started/india_compliance_account), a **Returns** credential for the GSTIN in **GST Settings**, and API access turned on [at the GST Portal](../purchase-reconciliation/purchase_reconciliation_setup#configuration-on-gst-portal). Then tick **Enable GSTR-1 API Features** in **GST Settings**.

No API access? You still prepare GSTR-1 here, and file it on the portal with its JSON.

## Prepare GSTR-1 from your books {#generate-gstr-1}

::: steps

### Generate the return

Open **GSTR-1** from the **GST India** workspace (**GSTR-1 Beta** before version 16, not the older GSTR-1 report). Pick the **Month/Quarter** and click **Generate**. India Compliance reads the period's submitted invoices, credit notes and advance receipts, and sorts them into GSTR-1's sections on the **Books** tab.

With the GSTR-1 API on, **Filing Preference** comes from the GST Portal; the refresh icon beside it reads it again. Without it, pick Monthly or Quarterly yourself.

### Match the total to your ledgers

The cards at the top show your output GST accounts for the period, credit minus debit, for this GSTIN. Compare them with the **Total Liability** row: for Resilient Tech, both say IGST ₹14,400, CGST ₹9,000 and SGST ₹9,000.

When they differ, look for output GST booked without an invoice, such as a Journal Entry: GSTR-1 doesn't report it.

### Look inside a section

Click a section, such as **B2B Regular**, to list its documents. Click a GSTIN or a place of supply in the list to filter by it.

### Generate again after a change

Submitted or cancelled an invoice of the period after generating? The next **Generate** rebuilds the data, and with the form open, an orange note says the books changed. For any other change, click **Recompute** on the **Books** tab.

:::

::: details GST HSN Code is missing in one or more invoices. Please ensure all invoices include the HSN Code, as it is Mandatory for filing GSTR-1.
**Why:** an item on an invoice of the period has no HSN/SAC code. **Fix:** open the invoice, set **HSN/SAC** on the item row and click **Update**: the field stays editable after submit. Then click **Recompute** and download or upload again.
:::

## File it on the GST Portal {#compare-export-and-file}

Without the GSTR-1 API, the **File** tab holds your return as you'll file it. Click **Download JSON**, keep every section ticked, then upload the file on the GST Portal through GSTR-1's offline upload and file there.

**Download Excel** on the same tab gives the return in the format of the government's Returns Offline Tool. The one on the **Books** tab lists every document, for your own checks.

## Upload and file from India Compliance {#upload-gstr-1-data}

With the GSTR-1 API on, **Generate** also downloads what's already saved on the portal for the period. When the portal wants you to log in again, it sends an OTP to the GSTIN's registered mobile and email: enter it, and India Compliance carries on.

Two more tabs appear:

- **Unfiled** shows what the portal holds now. Invoices with an <Term>IRN</Term> are there before you upload anything, since the e-invoice system sends them on. **Sync with GSTN** downloads it again.
- **Reconcile** shows only the documents that differ between your books and the portal, with a **Match Status** for each. The eye icon puts both versions side by side.

Turn off **Compare Data with GST Portal Before Filing** in **GST Settings**, and these tabs wait until you've filed.

::: steps

### Upload

Click **Upload**. India Compliance sends what the portal doesn't have yet or holds differently, and deletes from the portal what isn't in your books. Draft invoices of the period stay out; if there are any, it asks you to confirm first.

When the upload finishes, it proceeds to file on its own and compares the portal's summary with your books. A match sets the status to **Ready to File**.

### Fix what the portal rejected

Rejected invoices land in the **Upload Errors** tab, each with the portal's error code and message. Fix the invoice, click **Recompute**, then **Upload** again.

### File with an OTP {#file-gstr-1}

Click **File**. Check the total liability the portal worked out against your books, confirm the **Authorised PAN**, and click **Get OTP**. Enter the OTP, tick the confirmation and click **File**.

![File GSTR-1 dialog for October 2026, with the total liability of IGST ₹14,400, CGST ₹9,000 and SGST ₹9,000](./assets/gstr1_file.png)

:::

::: check
The status turns **Filed**. India Compliance downloads the filed return, and the **Reconcile** tab compares it with your books.
:::

::: details Summary for the following categories has not matched. Please sync with GSTIN.
**Why:** after the upload, the portal's summary differs from your books in the sections listed. **Fix:** click **Sync with GSTIN**, check the **Reconcile** tab, and **Upload** again.
:::

::: details OTP is either expired or incorrect.
**Why:** the OTP is wrong or has expired. **Fix:** click **Resend OTP** and enter the new one.
:::

::: details Latest Summary is not available. Please generate summary and try again.
**Why:** the portal has no current summary of the return to file. **Fix:** the status is back to **Not Filed**: click **Upload** again.
:::

## Change it before you file {#reset-gstr-1}

- **Spotted a mistake at Ready to File:** click **Back to Upload**, and the status returns to **Not Filed**. Fix the invoice, click **Recompute** and **Upload** again. Once the portal has given an acknowledgement number, you can't go back.
- **The portal holds data you don't want:** click **Reset** and confirm. India Compliance clears the period's saved data on the portal, so your next upload starts clean.
- **The status reads Uploaded:** the upload went through, but proceeding to file didn't finish. Click **Proceed to File** to carry on.

## After you file

- **Suggested Journal Entry:** if you billed sales under reverse charge, India Compliance offers a Journal Entry that takes that tax out of your output GST liability. So does a **Rounding Difference** row on the **Books** tab, to clear it. Check the entry and click **Create**.
- **Filed on the portal yourself:** with the GSTR-1 API on, open the **File** tab and click **Mark as Filed**. The portal can take a day to list a filed return, so India Compliance asks before it marks one the portal doesn't show yet. Until the portal confirms it, **Mark as Unfiled** undoes this.
- **Lock the filed period:** tick **Restrict Changes to Transactions After Filing** in **GST Settings**. From then on, only the **Role Allowed to Modify Transactions** submits or cancels a Sales Invoice or Payment Entry dated in a filed period. Everyone else sees "You are not allowed to submit Sales Invoice as GSTR-1 has been filed upto" that date.

## If your case differs

- **No sales this period:** with the GSTR-1 API on and the **Books** tab empty, tick **File Nil GSTR-1** and click **Proceed to File**. Nothing to upload. A quarterly filer files a nil return only for the quarter's last month.
- **Quarterly filer:** pick the quarter's last month for the quarterly return; India Compliance covers all 3 months and leaves out the B2B invoices you already filed in the first 2. Pick the first or second month for the Invoice Furnishing Facility (IFF), which takes only invoices and credit notes to registered customers.
- **More than one GSTIN:** pick it in **Company GSTIN**. Each GSTIN files its own GSTR-1.

## Next

::: cards

- [GSTR-3B](./gstr3b)
  Pay the tax your GSTR-1 reports.
- [Generate an e-invoice](/docs/ewaybill-and-einvoice/generating_e_invoice)
  Get the IRN that puts an invoice on the portal before you upload.

:::
