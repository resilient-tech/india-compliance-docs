---
description: Prepare GSTR-1 from your sales in ERPNext with India Compliance, match it to your GST ledgers and the GST Portal, then file it with an EVC OTP or upload its JSON on the portal.

og_title : Prepare and file GSTR-1 - India Compliance App
og_url : https://docs.indiacompliance.app/docs/gst-reports/gstr1

changes:
  - v: 16
    text: The legacy GSTR-1 report is removed.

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

- Submit the period's Sales Invoices, each with an HSN/SAC code, and the customer's GSTIN when they're registered. See [GST setup](../configuration/gst_setup).
- Pick how you'll file. You prepare GSTR-1 here either way.
  - Upload with an OTP, from India Compliance: you need API access through your [India Compliance Account](../getting-started/india_compliance_account), a **Returns** credential for the GSTIN in **GST Settings**, and API access turned on [at the GST Portal](../purchase-reconciliation/purchase_reconciliation_setup#configuration-on-gst-portal). Then tick **Enable GSTR-1 API Features** in **GST Settings**.

    ![GST Settings with Enable GSTR-1 API Features ticked](./assets/gstr1_stills_api.png "Once it's ticked, GSTR-1 gets Upload and File buttons.")

  - JSON on the GST Portal: nothing more to set up. You upload the file on the portal and file there.

## Prepare GSTR-1 from your books {#generate-gstr-1}

::: steps

### Generate the return

Open **GSTR-1** from the **GST India** workspace. Pick the **Month/Quarter** and click **Generate**. India Compliance reads the period's submitted invoices, credit notes and advance receipts, and sorts them into GSTR-1's sections on the **Books** tab.

![Books tab for October 2026 with B2B, Exports and Credit/Debit Notes sections](./assets/gstr1_stills_books.png "October: 2 B2B invoices, 1 export and 1 credit note.")

With the GSTR-1 API on, **Filing Preference** comes from the GST Portal. Without it, pick Monthly or Quarterly yourself.

### Match the total to your ledgers

The cards at the top show your output GST accounts for the period, credit minus debit, for this GSTIN. Compare them with the **Total Liability** row: for Resilient Tech, both say IGST ₹14,400, CGST ₹9,000 and SGST ₹9,000.

![Output GST ledger cards above the Total Liability row, with the same IGST, CGST and SGST](./assets/gstr1_stills_ledgers.png "The ledgers and the return agree to the rupee.")

When they differ, look for output GST booked without an invoice, such as a Journal Entry: GSTR-1 doesn't report it.

### Look inside a section

Click a section to list its documents: **B2B Regular** holds Resilient Tech's invoices to Mysuru and Ahmedabad.

![B2B Regular listing the invoices to Tanvi Agro Foods and Malnad Silkweave](./assets/gstr1_stills_b2b.png "Each invoice with its number, the customer's GSTIN and name.")

:::

::: details GST HSN Code is missing in one or more invoices. Please ensure all invoices include the HSN Code, as it is Mandatory for filing GSTR-1.
**Why:** an item on an invoice of the period has no HSN/SAC code. **Fix:** open the invoice, set **HSN/SAC** on the item row and click **Update**: the field stays editable after submit. Then click **Recompute** and download or upload again.
:::

## File GSTR-1 {#file-gstr-1}

::::tabs key:gst-filing

== Upload with an OTP

**Generate** also downloads what's already saved on the portal for the period, on the **Unfiled** tab. Invoices with an <Term>IRN</Term> are there before you upload anything, since the e-invoice system sends them on.

![Unfiled tab listing the invoice to Malnad Silkweave as already on the GST Portal](./assets/gstr1_stills_unfiled.png "The Mysuru invoice is on the portal already, from its e-invoice.")

**Reconcile** shows only the documents that differ between your books and the portal. Turn off **Compare Data with GST Portal Before Filing** in **GST Settings**, and both tabs wait until you've filed.

![Reconcile tab, Books vs Unfiled, with the B2B, Exports and Credit/Debit Notes rows that differ](./assets/gstr1_stills_reconcile.png "Not on the portal yet: the Ahmedabad invoice, the export and the credit note.")

When the portal wants you to log in again, it sends an OTP to the GSTIN's registered mobile and email: enter it, and India Compliance carries on.

::: steps

### Upload

Click **Upload**. India Compliance sends what the portal doesn't have yet or holds differently, and deletes from the portal what isn't in your books. Draft invoices of the period stay out; if there are any, it asks you to confirm first.

When the upload finishes, India Compliance runs **Proceed to File** for you, then compares the portal's summary with your books. A match sets the status to **Ready to File**.

![GSTR-1 for October 2026 at Ready to File, with only the File tab left](./assets/gstr1_stills_ready.png "Only the File tab is left, ready for the OTP.")

### Fix what the portal rejected

Rejected invoices land in the **Upload Errors** tab, each with the portal's error code and message. Fix the invoice, click **Recompute**, then **Upload** again.

![Upload Errors tab with error RT028 on the invoice to Tanvi Agro Foods](./assets/gstr1_stills_errors.png "The portal turned down the Ahmedabad invoice over its GSTIN.")

### File with an OTP

Click **File**. Check the total liability the portal worked out against your books, confirm the **Authorised PAN**, and click **Get OTP**. Enter the OTP, tick the confirmation and click **File**.

![File GSTR-1 dialog for October 2026, with the total liability of IGST ₹14,400, CGST ₹9,000 and SGST ₹9,000](./assets/gstr1_file.png)

:::

::: check
The status turns **Filed**. India Compliance downloads the filed return, and the **Reconcile** tab compares it with your books.
:::

![GSTR-1 for October 2026 marked Filed, with the Books, Reconcile and Filed tabs](./assets/gstr1_stills_filed.png "October is filed, and the File tab now reads Filed.")

::: details Summary for the following categories has not matched. Please sync with GSTIN.
**Why:** after the upload, the portal's summary differs from your books in the sections listed. **Fix:** click **Sync with GSTIN**, check the **Reconcile** tab, and **Upload** again.
:::

::: details OTP is either expired or incorrect.
**Why:** the OTP is wrong or has expired. **Fix:** click **Resend OTP** and enter the new one.
:::

::: details Latest Summary is not available. Please generate summary and try again.
**Why:** the portal has no current summary of the return to file. **Fix:** the status is back at **Not Filed**, so click **Upload** again.
:::

== JSON on the GST Portal

Without the GSTR-1 API, the **File** tab holds your return as you'll file it. Click **Download JSON**, keep every section ticked, then upload the file on the GST Portal through GSTR-1's offline upload and file there.

![Download JSON dialog with every GSTR-1 section ticked](./assets/gstr1_stills_json.png "Every section ticked, so the file holds the whole return.")

Prefer the government's Returns Offline Tool? **Download Excel** on the same tab gives the return in its format.

::::

## Change it before you file {#reset-gstr-1}

Submitted or cancelled an invoice of the period after generating? An orange note on the open form says the books changed, and the next **Generate** rebuilds the data. For any other change, click **Recompute** on the **Books** tab.

![Orange note on GSTR-1 saying the books changed after it was generated](./assets/gstr1_stills_changed.png "A sale changed after you generated, so generate again.")

::::tabs key:gst-filing

== Upload with an OTP

Then click **Upload** again.

- **Spotted a mistake at Ready to File:** click **Back to Upload** before you fix it, and the status returns to **Not Filed**. Once the portal has given an acknowledgement number, you can't go back.

  ![Back to Upload next to File on a GSTR-1 at Ready to File](./assets/gstr1_stills_back.png "At Ready to File, Back to Upload sits next to File.")

- **The portal holds data you don't want:** click **Reset** and confirm. India Compliance clears the period's saved data on the portal, so your next upload starts clean.

  ![Confirm dialog for resetting the GSTR-1 data saved on the portal](./assets/gstr1_stills_reset.png "Nothing is cleared until you click Yes.")

- **The status reads Uploaded:** the upload went through, but proceeding to file didn't finish. Click **Proceed to File** to carry on.

  ![Proceed to File button on a GSTR-1 whose status is Uploaded](./assets/gstr1_stills_uploaded.png "At Uploaded, Proceed to File takes the place of Upload.")

== JSON on the GST Portal

Then click **Download JSON** again.

::::

## After you file

- **Billed sales under reverse charge:** India Compliance offers a **Suggested Journal Entry** that takes that tax out of your output GST liability. Check it and click **Create**. A **Rounding Difference** row on the **Books** tab gets the same offer, to clear it.
- **Filed on the portal yourself:** with the GSTR-1 API on, open the **File** tab and click **Mark as Filed**. The portal can take a day to list a filed return, so India Compliance asks before it marks one the portal doesn't show yet. Until the portal confirms it, **Mark as Unfiled** undoes this.

  ![Mark as Filed on the File tab, next to Download Excel and Download JSON](./assets/gstr1_stills_mark_filed.png "Mark as Filed sits at the end of the File tab's buttons.")

- **Lock the filed period:** tick **Restrict Changes to Transactions After Filing** in **GST Settings**. From then on, only the **Role Allowed to Modify Transactions** can submit or cancel a Sales Invoice or Payment Entry dated in a filed period. Everyone else sees "You are not allowed to submit Sales Invoice as GSTR-1 has been filed upto" and the date.

  ![GST Settings with Restrict Changes to Transactions After Filing ticked and Accounts Manager as the role](./assets/gstr1_stills_lock.png "With this, only an Accounts Manager can change October once it's filed.")

## If your case differs

- **No sales this period:** with the GSTR-1 API on and the **Books** tab empty, tick **File Nil GSTR-1** and click **Proceed to File**. Nothing to upload. A quarterly filer files a nil return only for the quarter's last month.
- **Quarterly filer:** pick the quarter's last month for the quarterly return; India Compliance covers all 3 months and leaves out the B2B invoices you already filed in the first 2. Pick the first or second month for the Invoice Furnishing Facility (IFF), which takes only invoices and credit notes to registered customers.
- **More than one GSTIN:** pick it in **Company GSTIN**. Each GSTIN files its own GSTR-1.
