---
description: The messages India Compliance shows while you prepare GSTR-1 and GSTR-3B, download GSTR-2A and GSTR-2B, reconcile purchases and act in IMS, and how to fix each.

og_title : Fix GST returns errors - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/gst-reports/troubleshooting

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Fix GST returns errors - India Compliance Documentation"
    description: "The messages India Compliance shows while you prepare GSTR-1 and GSTR-3B, download GSTR-2A and GSTR-2B, reconcile purchases and act in IMS, and how to fix each."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/troubleshooting"
---

# Fix GST returns errors

This page explains the messages India Compliance shows while you prepare, download and reconcile GST returns, with the fix for each.
Search the page for the first words of the message you see.

## Logging in to the GST Returns API

For API credits or a GSP connection error, see [Fix e-Invoice and e-Waybill errors](../ewaybill-and-einvoice/troubleshooting#connecting-to-the-api).

### Please set the relevant credentials for GSTIN … in GST Settings to use the GST Returns API

**Why:** The **Credentials** tab in **GST Settings** has no row for this GSTIN with **Service** set to **Returns**. GSTR-1 says the same as "Credentials are missing for GSTIN … for service Returns in GST Settings" and shows your books only.
**Fix:** Add that row with your GST Portal username, then run the action again and enter the OTP. See [GST Returns API setup](../purchase-reconciliation/purchase_reconciliation_setup).

### Sandbox mode not supported for Returns API

**Why:** **Use API in Sandbox Mode?** is on in **GST Settings**, and the GST Returns API has no sandbox.
**Fix:** Turn off **Use API in Sandbox Mode?**. e-Invoices and e-Waybills then go to the live portals too.

### Invalid OTP was provided for GSTIN … Please try again.

**Why:** The GST Portal did not accept the OTP you entered for this GSTIN.
**Fix:** Click **Resend OTP**, enter the new OTP sent to the GSTIN's registered mobile or email, and click **Submit**.

## Preparing GSTR-1

### GSTR-1 is being prepared. Please wait for the process to complete.

**Why:** GSTR-1 for this GSTIN and period is already being generated in the background. When the GST Portal queues the download, the message reads "GSTR-1 download is queued and could take some time".
**Fix:** Wait. The **GSTR-1** page (**GSTR-1 Beta** before version 16) loads the data when it is ready.

### Books data was updated after the computation of GSTR-1 data. Please generate GSTR-1 again.

**Why:** A transaction in this period was submitted or cancelled after GSTR-1 was generated.
**Fix:** Click **Generate** to compute GSTR-1 from your books again.

### Error while preparing GSTR-1 data, please check the error log for more details.

**Why:** Downloading data from the GST Portal failed, so GSTR-1 shows your books data only.
**Fix:** Click **check the error log** (**error log** before version 16) in the message and fix what it names. Then click **Generate** again.

## Uploading and filing GSTR-1

### Data uploading is completed with errors

**Why:** The GST Portal rejected some of the invoices you uploaded.
**Fix:** Open the **Upload Errors** tab to see each rejected invoice and the portal's reason. Correct those invoices, click **Generate**, then **Upload** again.

### Summary for the following categories has not matched. Please sync with GSTIN.

**Why:** After **Proceed to File**, the GST Portal's summary differs from the data India Compliance uploaded for the listed categories, for example after a change made on the portal.
**Fix:** Click **Sync with GSTIN** in the message. Review the **Reconcile** tab, click **Upload**, then **Proceed to File** again.

### OTP is either expired or incorrect.

**Why:** The GST Portal did not accept the OTP you entered to file GSTR-1.
**Fix:** In the filing dialog, click **Resend OTP**, enter the new OTP, and click **File**.

### Latest Summary is not available. Please generate summary and try again.

**Why:** The GST Portal had no current summary when you clicked **File**, for example after a change made on the portal. India Compliance sets the status back to **Not Filed**.
**Fix:** Click **Upload**, then **Proceed to File** and **File** again.

## GSTR-3B and filed periods

### GSTR-3B Report for November 2026 already exists

**Why:** India Compliance keeps one **GSTR 3B Report** per GSTIN and period, and this period has one.
**Fix:** Open it from the link in the message and click **Regenerate**.

### GSTR-3B is filed for Nov 2026.

**Why:** The document's **ITC Claim Period** is a month whose GSTR-3B is filed, so this ITC is not in that return. The document is saved: the message is a warning.
**Fix:** Click **Go to ITC Claim Period** and set the month you claim this ITC in. See [GSTR-3B](./gstr3b).

### You are not allowed to submit Sales Invoice as GSTR-1 has been filed upto 30-11-2026

**Why:** **Restrict Changes to Transactions After Filing** is on in **GST Settings**, and the posting date falls in a period whose GSTR-1 is filed. The message says cancel or update for those actions.
**Fix:** Record the change in an open period, for example as a credit note dated today. Or ask a user with the role in **Role Allowed to Modify Transactions** to make it.

## Downloading GSTR-2A and GSTR-2B

### Some returns are queued for download at GSTN as there may be large data.

**Why:** The GST Portal queued the download, as it does for large returns.
**Fix:** Do nothing. India Compliance retries every few minutes until the download succeeds; click **Download 2A/2B** to follow it.

### Data received seems to be invalid from the GST Portal. Please try again or raise support ticket.

**Why:** The GST Portal's response was empty, or was for another GSTIN or period than the one requested.
**Fix:** Download again. If the message repeats, write to India Compliance support with the GSTIN and return period.

### GSTR 2B download for period 112026 is in progress, due to pending regeneration.

**Why:** GSTR-2B for that period is not generated on the GST Portal yet, so India Compliance asks the portal to generate it and then downloads it.
**Fix:** Wait for the download to finish. If you then see "Failed to regenerate GSTR-2B", download that period again later.

### There are no pending downloads for the selected period.

**Why:** You clicked **Download Missing**, and every period in the range is already downloaded.
**Fix:** Click **Download All** to download the periods again from the GST Portal.

### Please make sure you have uploaded the correct file. File Uploaded is not for GSTR-2B

**Why:** The JSON file you attached is not for the return you selected after clicking **Upload 2A/2B**.
**Fix:** Attach the JSON file of that return from the GST Portal, or select the return your file is for.

## Reconciling purchases

See [Reconcile purchases](../purchase-reconciliation/reconciling_purchase) for what each action does.

### Accept applies only to matched rows. Rows with one side missing were skipped.

**Why:** Some selected rows are **Only in 2A/2B** or **Only in Books**, and Accept needs both your purchase and the supplier's invoice.
**Fix:** Click such a row and **Link** it, or **Create** the Purchase Invoice for an **Only in 2A/2B** row. Then **Accept** it.

### Ignore applies only to rows that are Only in 2A/2B or Only in Books. Matched rows were skipped.

**Why:** Ignore is for rows with one side missing, so the matched rows you selected kept their action.
**Fix:** Use **Accept** or **Pending** for matched rows. To ignore one, **Unlink** it first.

### Pending does not apply to Only in Books rows. They were skipped.

**Why:** An **Only in Books** row has no invoice from the supplier to keep pending.
**Fix:** **Link** the row to the supplier's invoice, or leave it until the invoice appears in GSTR-2A or GSTR-2B.

## Acting on invoices in IMS

See [Invoice Management System](./gst_ims) for the actions and when to use them.

### Some invoices are not allowed to be marked as Pending.

**Why:** The GST Portal does not allow **Pending** for these invoices. India Compliance reads this from the portal with each download.
**Fix:** **Accept** or **Reject** these invoices, or leave them with **No Action**.

### Some invoices cannot be Accepted. Please ensure they are linked to a purchase.

**Why:** These invoices are **Only in 2A/2B**: no purchase in your books is linked to them.
**Fix:** Click the invoice and **Link** it to its Purchase Invoice, or **Create** the Purchase Invoice. Then **Accept** it.

### Please download invoices before uploading

**Why:** India Compliance has no IMS data for this GSTIN yet.
**Fix:** Click **Download Invoices**, set your actions, then click **Upload Invoices**.

### An error occurred while uploading the data. Please try downloading the data again and re-uploading it.

**Why:** The GST Portal reported an error for the actions you uploaded.
**Fix:** Click **Sync and Reupload** in the message. India Compliance downloads the invoices again and uploads your actions.
