---
description: Prepare GSTR-1 from your sales in ERPNext with India Compliance. Compare it with your GST accounts, upload it to the GST Portal, and file it with an EVC OTP or a JSON file.

og_title : Prepare and file GSTR-1 - India Compliance App
og_url : https://docs.indiacompliance.app/docs/gst-reports/gstr1

changes:
  - v: 16
    text: The legacy GSTR-1 report is removed.

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Prepare and file GSTR-1 - India Compliance App"
    description: "Prepare GSTR-1 from your sales in ERPNext with India Compliance. Compare it with your GST accounts, upload it to the GST Portal, and file it with an EVC OTP or a JSON file."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/gstr1"
---

# Prepare and file GSTR-1 {#gstr-1-beta}

India Compliance prepares your <Term k="gstr-1">GSTR-1</Term> from your sales in ERPNext, uploads it to the GST Portal and files it.

If you file every month, the due date is the 11th of the next month. If you file every quarter, the due date is the 13th of the month after the quarter.
<small>Source: [Form GSTR-1 FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/GSTR_1.htm)</small>

![GSTR-1 for October generated from the books, compared with the GST accounts, uploaded, then opened to file with an EVC OTP](./assets/gstr1.webm "The example on this page is the GSTR-1 of Resilient Tech for October 2026.")

## Before you begin

- Submit the Sales Invoices of the period.
- Sign up for an [India Compliance Account](../getting-started/india_compliance_account).
- Complete the [GST Returns API setup](../purchase-reconciliation/purchase_reconciliation_setup). Then tick **Enable GSTR-1 API Features** in **GST Settings**.

If you do not have API access, [file with a JSON file](#file-with-json).

## Generate, upload and file {#file-gstr-1}

:::: steps

### Select the period

Open **GSTR-1** from the **GST India** workspace. In **Month/Quarter**, select the month to file.

![GSTR-1 form with October selected in Month/Quarter](./assets/gstr1_stills_month.png)

- If you file every quarter, select the last month of the quarter. India Compliance includes all 3 months. It leaves out the B2B invoices that you filed in the first 2 months.
- To file the first or second month of a quarter, select that month. This is the Invoice Furnishing Facility (IFF). It takes only invoices and credit notes to registered customers.
- If you have more than one GSTIN, select the **Company GSTIN** too. Each GSTIN has its own GSTR-1.

India Compliance gets the **Filing Preference** from the GST Portal.

### Generate GSTR-1 {#generate-gstr-1}

Click **Generate**. The **Books** tab shows the submitted invoices, credit notes and advance receipts of the period, in the sections of GSTR-1.

![Books tab for October 2026 with the sections for B2B, exports and credit notes](./assets/gstr1_stills_books.png)

In this step or a later step, India Compliance can ask for a login OTP. The GST Portal sends it to the registered mobile number and email of the GSTIN. Enter the OTP to continue.

If the **Books** tab is empty, [file a nil GSTR-1](#file-a-nil-gstr-1).

### Check each section

Click the name of a section, for example **B2B Regular**. Check the documents in the list.

![B2B Regular with the invoices to Tanvi Agro Foods LLP and Malnad Silkweave Pvt Ltd](./assets/gstr1_stills_b2b.png)

::: example
Resilient Tech has 4 documents in October:

| Document | GSTR-1 section | Taxable value | GST |
| --- | --- | --- | --- |
| Invoice to Malnad Silkweave Pvt Ltd | B2B Regular | ₹1,00,000 | IGST ₹18,000 |
| Invoice to Tanvi Agro Foods LLP | B2B Regular | ₹1,00,000 | CGST ₹9,000 + SGST ₹9,000 |
| Invoice to Harbourline Logistics Ltd, an [export](../configuration/exports_and_sez) under <Term>LUT</Term> | Export Without Payment of Tax | ₹60,000 | None |
| Credit note to Malnad Silkweave Pvt Ltd for a discount | Credit/Debit Notes (Registered) | -₹20,000 | IGST -₹3,600 |
| **Total Liability** | | ₹2,40,000 | IGST ₹14,400, CGST ₹9,000, SGST ₹9,000 |
:::

### Compare the total with your GST accounts

Compare the **Total Liability** row with **Net Output GST Liability (Credit - Debit)** at the top. The amounts at the top are the balances of your output GST accounts for this period and GSTIN.

![Total Liability row with the same IGST, CGST and SGST as the GST accounts at the top](./assets/gstr1_stills_ledgers.png)

If the amounts are different, find the output GST that has no invoice, such as GST in a Journal Entry. GSTR-1 does not include it.

### Upload GSTR-1

To see what the upload changes, open the **Reconcile** tab first. It shows only the differences between your books and the GST Portal.

The e-invoice system sends each invoice with an <Term>IRN</Term> to the GST Portal, so you do not upload it again. The **Unfiled** tab shows all the documents that are on the GST Portal now.

![Reconcile tab with the B2B, export and credit note rows that are not on the GST Portal](./assets/gstr1_stills_reconcile.png "The invoice to Malnad Silkweave Pvt Ltd is on the GST Portal already. The other 3 documents are not.")

Click **Upload**. India Compliance sends the documents that are missing or different on the GST Portal. It also deletes the documents on the GST Portal that are not in your books.

If the period has draft invoices, India Compliance asks you to confirm. It does not upload the drafts.

After the upload, India Compliance compares each section on the GST Portal with your books. If they are the same, the status changes to **Ready to File**.

![GSTR-1 for October 2026 with the status Ready to File](./assets/gstr1_stills_ready.png "At this status, India Compliance shows only the File tab.")

### File with the EVC OTP

::: warning
You cannot undo the filing.
:::

1. Click **File**.
2. Compare the **Total Liability** with your books. These amounts come from the GST Portal.
3. In **Authorised PAN**, enter the PAN of the authorised signatory. The first time, this field shows the PAN of your company.
4. Click **Get OTP**. The GST Portal sends a new OTP.
5. Enter the new OTP in **EVC OTP**. It is your electronic signature.
6. Tick the confirmation.
7. Click **File**.

![File GSTR-1 dialog with the Total Liability, the Authorised PAN and the EVC OTP](./assets/gstr1_file.png)

::::

::: check
The status changes to **Filed**. India Compliance downloads the filed GSTR-1. The **Reconcile** tab compares it with your books.
:::

![GSTR-1 for October 2026 with the status Filed](./assets/gstr1_stills_filed.png)

## If something goes wrong

::: details GST HSN Code is missing in one or more invoices. Please ensure all invoices include the HSN Code, as it is Mandatory for filing GSTR-1.
**Why:** an item on an invoice of the period has no HSN/SAC code.

**Fix:** open the invoice. Set **HSN/SAC** on the item row and click **Update**. You can do this on a submitted invoice. Then click **Recompute** on the **Books** tab, and click **Upload** again.
:::

::: details The Upload Errors tab opens
**Why:** the GST Portal rejected one or more invoices. The tab shows the error code and the error message for each invoice.

**Fix:** correct the invoice. Click **Recompute** on the **Books** tab, then click **Upload** again.

![Upload Errors tab with error RT028, GSTIN is invalid, on invoice SINV-26-00002](./assets/gstr1_stills_errors.png)
:::

::: details Summary for the following categories has not matched. Please sync with GSTIN.
**Why:** after the upload, some sections on the GST Portal are different from your books. The message lists these sections.

**Fix:** click **Sync with GSTIN**. Check the **Reconcile** tab, then click **Upload** again.
:::

::: details The status stays at Uploaded
**Why:** the upload is complete, but India Compliance did not finish the comparison with the GST Portal.

**Fix:** click **Proceed to File**.

![GSTR-1 with the status Uploaded and the Proceed to File button](./assets/gstr1_stills_uploaded.png)
:::

::: details OTP is either expired or incorrect.
**Fix:** click **Resend OTP** and enter the new OTP.
:::

::: details Latest Summary is not available. Please generate summary and try again.
**Why:** the GST Portal has no current summary of your GSTR-1. The status is **Not Filed** again.

**Fix:** click **Upload** again.
:::

## Change GSTR-1 before you file {#reset-gstr-1}

- If you submit or cancel an invoice of the period after you generate GSTR-1, an orange message shows. Click **Generate**, then click **Upload** again.

  ![Orange message on GSTR-1 that asks you to generate it again](./assets/gstr1_stills_changed.png)

- If you make any other change, click **Recompute** on the **Books** tab. Then click **Upload** again.
- If the status is **Ready to File**, click **Back to Upload** before you make the change. The status changes to **Not Filed**. You cannot go back after the GST Portal confirms the filing.
- If the GST Portal has data that you do not want, click **Reset**, then click **Yes**. India Compliance deletes the saved data of the period from the GST Portal. Then upload again.

  ![Confirm message for Reset, with the buttons No and Yes](./assets/gstr1_stills_reset.png)

## File a nil GSTR-1

If you have no sales in the period, the **Books** tab is empty after you generate GSTR-1. You can then file a nil GSTR-1 without an upload. You need API access for this.

1. Tick **File Nil GSTR-1**.
2. Click **Proceed to File**.
3. [File with the EVC OTP](#file-with-the-evc-otp).

If you file every quarter, you can file a nil GSTR-1 only for the last month of the quarter.

## File with a JSON file {#file-with-json}

If you do not have API access, file GSTR-1 on the GST Portal with a JSON file.

1. Do [steps 1 to 4](#file-gstr-1). In step 1, select the **Filing Preference** too. India Compliance cannot get it without API access.
2. Open the **File** tab. It shows the GSTR-1 that you will file.
3. Click **Download JSON**. Keep all the sections ticked and click **Download**.

   ![Download JSON dialog with all the sections ticked](./assets/gstr1_stills_json.png)

4. On the GST Portal, use the offline upload of GSTR-1 to upload the JSON file. Then file GSTR-1 there.

If you change a sale after the download, click **Recompute** on the **Books** tab. Then download the JSON file again.

If you use the Returns Offline Tool from the GST Portal, click **Download Excel** on the **File** tab. The Excel file has the format of that tool.

## After you file

- If you have [sales under reverse charge](../configuration/reverse_charge#sale), India Compliance shows a **Suggested Journal Entry**. It removes the GST on these sales from your output GST liability. Check the entry and click **Create**.
- If the **Books** tab has a **Rounding Difference** row, India Compliance suggests a Journal Entry for that difference too.
- If you have API access but file on the GST Portal, open the **File** tab and click **Mark as Filed**. The GST Portal can take up to 1 day to show a filed GSTR-1. If it is not there yet, India Compliance asks you to confirm. To undo this, click **Mark as Unfiled**. You can do this until the GST Portal confirms the filing.

  ![Mark as Filed on the File tab, after Download Excel and Download JSON](./assets/gstr1_stills_mark_filed.png)

- To lock the filed period, tick **Restrict Changes to Transactions After Filing** in **GST Settings**. Then select the **Role Allowed to Modify Transactions**. Only users with this role can submit or cancel a Sales Invoice or Payment Entry with a date in a filed period. Other users see "You are not allowed to submit Sales Invoice as GSTR-1 has been filed upto" and the date.

  ![GST Settings with Restrict Changes to Transactions After Filing ticked and Accounts Manager as the role](./assets/gstr1_stills_lock.png)
