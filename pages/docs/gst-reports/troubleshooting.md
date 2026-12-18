---
pageClass: error-list
outline: 2
description: Find the message that India Compliance shows for GSTR-1, GSTR-3B, GSTR-2A, GSTR-2B, purchase reconciliation, IMS, the GST Balance report or ITC-04 and job work. See its cause and how to fix it.

og_title : Fix GST returns errors - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/gst-reports/troubleshooting

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Fix GST returns errors - India Compliance Documentation"
    description: "Find the message that India Compliance shows for GSTR-1, GSTR-3B, GSTR-2A, GSTR-2B, purchase reconciliation, IMS, the GST Balance report or ITC-04 and job work. See its cause and how to fix it."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/troubleshooting"
---

# Fix GST returns errors

If you see a message while you prepare, download or reconcile a GST return, copy the message. Open the search at the top of the page and paste the message. The cause and the fix are under the message.

| Section | Read it when |
| --- | --- |
| [Logging in to the GST Returns API](#logging-in-to-the-gst-returns-api) | You connect to the GST Portal or enter the OTP |
| [Preparing GSTR-1](#preparing-gstr-1) | You generate GSTR-1, or a count or a unit in it looks wrong |
| [Uploading and filing GSTR-1](#uploading-and-filing-gstr-1) | You upload or file GSTR-1 |
| [GSTR-3B and filed periods](#gstr-3b-and-filed-periods) | You generate GSTR-3B, or change a document in a filed period |
| [Downloading GSTR-2A and GSTR-2B](#downloading-gstr-2a-and-gstr-2b) | You download, upload or export GSTR-2A or GSTR-2B |
| [Reconciling purchases](#reconciling-purchases) | You match your bills, or click **Accept**, **Ignore** or **Pending** |
| [Acting on invoices in IMS](#acting-on-invoices-in-ims) | You set actions in IMS, or upload them |
| [GST Balance report](#gst-balance-report) | You open the GST Balance report |
| [ITC-04 and job work](#itc-04-and-job-work) | You receive goods from a job worker, or prepare ITC-04 |

## Logging in to the GST Returns API

If the message is about API credits or the connection to the GSP, see [Fix e-Invoice and e-Waybill errors](../ewaybill-and-einvoice/troubleshooting#connecting-to-the-api).

### Please set the relevant credentials for GSTIN … in GST Settings to use the GST Returns API

**Why:** the **Credentials** tab in **GST Settings** has no row for this GSTIN with **Service** set to **Returns**. On GSTR-1, the message is "Credentials are missing for GSTIN … for service Returns in GST Settings". GSTR-1 then shows only your books.

**Fix:** add that row with your GST Portal username. Then do the action again and enter the OTP. See [GST Returns API setup](../purchase-reconciliation/purchase_reconciliation_setup).

### Sandbox mode not supported for Returns API

**Why:** **Use API in Sandbox Mode?** is ticked in **GST Settings**. The GST Returns API has no sandbox.

**Fix:** untick **Use API in Sandbox Mode?**. India Compliance then also sends your e-Invoices and e-Waybills to the live portals.

### Invalid OTP was provided for GSTIN … Please try again.

**Why:** the GST Portal did not accept the OTP for this GSTIN.

**Fix:** click **Resend OTP**. The GST Portal sends a new OTP to the registered mobile number and email of the GSTIN. Enter it and click **Submit**.

### API access is not available or user expiry Duration is less than or equal to auth token expiry duration

**Why:** API access is off for your GSTIN on the GST Portal, or its period is over. You also see this message if the **Returns** row in **GST Settings** has your e-Invoice username.

**Fix:** [turn on API access and select the GSP and the ASP](../purchase-reconciliation/purchase_reconciliation_setup#configuration-on-gst-portal) again on the GST Portal. Then make sure that the **Returns** row has the username that you use to log in to the GST Portal. See [GST Returns API setup](../purchase-reconciliation/purchase_reconciliation_setup#configuration-on-gst-portal).

## Preparing GSTR-1

### GSTR-1 is being prepared. Please wait for the process to complete.

**Why:** India Compliance is already generating GSTR-1 for this GSTIN and period in the background. If the GST Portal puts the download in a queue, the message is "GSTR-1 download is queued and could take some time".

**Fix:** wait. The **GSTR-1** page (**GSTR-1 Beta** before version 16) loads the data when it is ready.

### Books data was updated after the computation of GSTR-1 data. Please generate GSTR-1 again.

**Why:** you submitted or cancelled a document of this period after you generated GSTR-1.

**Fix:** click **Generate**. India Compliance prepares GSTR-1 from your books again.

### Error while preparing GSTR-1 data, please check the error log for more details.

**Why:** the download from the GST Portal failed, so GSTR-1 shows only your books.

**Fix:** click **check the error log** (**error log** before version 16) in the message. Correct the problem that the log shows. Then click **Generate** again.

### Document Issued counts some of your purchase invoices {#document-issued-counts-some-of-your-purchase-invoices .symptom}

**Why:** if you buy under reverse charge from a supplier with no GSTIN, you issue the invoice yourself. GSTR-1 counts these invoices in the row "Invoices for inward supply from unregistered person".

**Fix:** do nothing. The count is correct.

### The HSN summary shows a unit as OTH-OTHERS {#the-hsn-summary-shows-a-unit-as-oth-others .symptom}

**Why:** the unit of the item does not match a GST unit. Services always show OTH-OTHERS, and this is correct.

**Fix:** for goods, add the unit and its GST unit in **UOM Mapping** in **GST Settings**. Then click **Recompute** on the **Books** tab. e-Invoices and e-Waybills use the same mapping.

## Uploading and filing GSTR-1

### GST HSN Code is missing in one or more invoices. Please ensure all invoices include the HSN Code, as it is Mandatory for filing GSTR-1.

**Why:** an item on an invoice of the period has no HSN/SAC code. This message shows when you click **Upload** or **Download JSON**.

**Fix:** open the invoice. Set **HSN/SAC** on the item row and click **Update**. You can do this on a submitted invoice. Then click **Recompute** on the **Books** tab, and click **Upload** again.

### Data uploading is completed with errors

**Why:** the GST Portal rejected one or more invoices. India Compliance opens the **Upload Errors** tab. It shows the error code and the error message for each invoice.

**Fix:** correct the invoices and click **Recompute** on the **Books** tab. Then click **Upload** again.

![Upload Errors tab with error RT028, GSTIN is invalid, on invoice SINV-26-00002](./assets/gstr1_stills_errors.png)

### The status stays at Uploaded {#the-status-stays-at-uploaded .symptom}

**Why:** the upload is complete, but India Compliance did not finish the comparison with the GST Portal.

**Fix:** click **Proceed to File**.

![GSTR-1 with the status Uploaded and the Proceed to File button](./assets/gstr1_stills_uploaded.png)

### Summary for the following categories has not matched. Please sync with GSTIN.

**Why:** after the upload, some sections on the GST Portal are different from your books. The message lists these sections. This can happen after a change on the GST Portal.

**Fix:** click **Sync with GSTIN** in the message. Check the **Reconcile** tab, then click **Upload** again.

### OTP is either expired or incorrect.

**Why:** the GST Portal did not accept the OTP that you entered to file GSTR-1.

**Fix:** click **Resend OTP**. Enter the new OTP and click **File**.

### Latest Summary is not available. Please generate summary and try again.

**Why:** the GST Portal has no current summary of your GSTR-1. This can happen after a change on the GST Portal. The status changes to **Not Filed**.

**Fix:** click **Upload** again. When the status is **Ready to File**, click **File**.

## GSTR-3B and filed periods

### GSTR-3B Report for November 2026 already exists

**Why:** this GSTIN already has a GSTR-3B for the period.

**Fix:** open it from the link in the message and click **Regenerate**.

### GSTR-3B is filed for Nov 2026.

**Why:** the **ITC Claim Period** of the document is a month whose GSTR-3B is filed. India Compliance saves the document, but that GSTR-3B does not include its ITC.

**Fix:** click **Go to ITC Claim Period** and select the month in which you will claim the ITC, or **Deferred**. See [ITC claim period](./itc_claim_period).

### ITC Claim Period '13/2026' must be in MMYYYY format

**Why:** the value is not a month in the format `MMYYYY`, and it is not **Deferred**.

**Fix:** select the period from the list.

### You are not allowed to submit Sales Invoice as GSTR-1 has been filed upto 30-11-2026

**Why:** **Restrict Changes to Transactions After Filing** is ticked in **GST Settings**, and the GSTR-1 for the posting date is filed. If you cancel or update a document, the message has that word in place of "submit".

**Fix:** record the change in a period that is not filed, for example as a credit note with the date of today. Or ask a user with the role in **Role Allowed to Modify Transactions** to make the change.

## Downloading GSTR-2A and GSTR-2B

### Some returns are queued for download at GSTN as there may be large data.

**Why:** the GST Portal puts the download of a large return in a queue.

**Fix:** do nothing. India Compliance tries again every few minutes until the download is complete. To see its status, click **Download 2A/2B**.

### Data received seems to be invalid from the GST Portal. Please try again or raise support ticket.

**Why:** the GST Portal sent no data, or sent data for a different GSTIN or period.

**Fix:** download the return again. If the message shows again, write to India Compliance support with the GSTIN and the period.

### GSTR 2B download for period 112026 is in progress, due to pending regeneration.

**Why:** the GST Portal has not made the GSTR-2B for that period yet. India Compliance asks the GST Portal to make it, then downloads it.

**Fix:** wait for the download to finish. If you then see "Failed to regenerate GSTR-2B", download that period again later.

### There are no pending downloads for the selected period.

**Why:** you clicked **Download Missing**, but all the periods are already downloaded.

**Fix:** to download the periods again from the GST Portal, click **Download All**.

### Please make sure you have uploaded the correct file. File Uploaded is not for GSTR-2B

**Why:** the JSON file is not for the return that you selected in **Upload 2A/2B**.

**Fix:** attach the JSON file of that return from the GST Portal. Or select the return that your file is for.

### Enable the GST API in GST Settings to sync from the GST Portal.

**Why:** **Enable API Features** is off in **GST Settings**, so **GST Return Export** cannot download the return.

**Fix:** complete the [GST Returns API setup](../purchase-reconciliation/purchase_reconciliation_setup).

### Not synced yet: … Use Sync to fetch it from the GST Portal.

**Why:** you did not sync these months in **GST Return Export**. India Compliance exports only the months that are synced.

**Fix:** click **Sync**. Then click **Export to Excel** again.

## Reconciling purchases

To see what each action does, read [Reconcile purchases](../purchase-reconciliation/reconciling_purchase).

### Request Timed Out

**Why:** the reconciliation of a full year takes longer than your server allows.

**Fix:** in **Period**, select **Custom**. Enter the dates of 1 month and click **Generate**. Do this for each month, then select the longer period.

### Accept applies only to matched rows. Rows with one side missing were skipped.

**Why:** some of the rows that you selected are **Only in 2A/2B** or **Only in Books**. You can accept a row only if it has your bill and the invoice from the supplier.

**Fix:** click a skipped row, then click **Link**. If the row is **Only in 2A/2B** and you have no Purchase Invoice for it, click **Create**. Then click **Accept**.

### Ignore applies only to rows that are Only in 2A/2B or Only in Books. Matched rows were skipped.

**Why:** you can ignore a row only if one side is missing. India Compliance did not change the matched rows that you selected.

**Fix:** use **Accept** or **Pending** for matched rows. To ignore a matched row, click **Unlink** first.

### Pending does not apply to Only in Books rows. They were skipped.

**Why:** an **Only in Books** row has no invoice from the supplier, so there is nothing to keep pending.

**Fix:** click **Link** to link the row to the invoice from the supplier. If there is no invoice yet, wait until it shows in GSTR-2A or GSTR-2B.

## Acting on invoices in IMS

To see when to use each action, read [Invoice Management System](./gst_ims).

### Some invoices are not allowed to be marked as Pending.

**Why:** the GST Portal does not allow **Pending** for these invoices. For example, a credit note can stay pending for 1 return only.

**Fix:** click **Accept** or **Reject** for these invoices, or keep them at **No Action**.

### Some invoices cannot be Accepted. Please ensure they are linked to a purchase.

**Why:** these invoices are **Only in 2A/2B**. They have no link to a purchase in your books.

**Fix:** click the invoice. Click **Link** to link it to its Purchase Invoice, or click **Create** to make the Purchase Invoice. Then click **Accept**.

### Please download invoices before uploading

**Why:** India Compliance has no IMS data for this GSTIN yet.

**Fix:** click **Download Invoices** and set your actions. Then click **Upload Invoices**.

### An error occurred while uploading the data. Please try downloading the data again and re-uploading it.

**Why:** the GST Portal gave an error for the actions that you uploaded.

**Fix:** click **Sync and Reupload** in the message. India Compliance downloads the invoices again, then uploads your actions.

### A document is not in the IMS list {#a-document-is-not-in-the-ims-list .symptom}

**Why:** some documents do not come to IMS in India Compliance:

- An invoice under reverse charge, or with no ITC because of the place of supply or the time limit, goes directly into your GSTR-2B.
- A Bill of Entry shows only in IMS on the GST Portal.

**Fix:** if it is a Bill of Entry, take action on it in IMS on the GST Portal.

### A red dot shows in the GST Inward Supply column {#a-red-dot-shows-in-the-gst-inward-supply-column .symptom}

**Why:** the supplier saved the document but did not file it yet.

**Fix:** you can take action now. The ITC goes into your GSTR-2B after the supplier files the document. If the supplier changes the document first, the GST Portal clears your action. Download the list and take action again.

## GST Balance report

To see what the report shows, read [GST Balance](./miscellaneous_reports#gst-balance-report).

### Some transactions use GST accounts but have no Company GSTIN, so this report may be incorrect. Use Update GSTIN to fix them.

**Why:** an entry in a GST account has no GSTIN, so the summary does not include it.

**Fix:**

1. Click **Update GSTIN**. India Compliance lists the voucher types that have these entries.
2. Open each voucher type and set **Company GSTIN** on the entries.
3. Click **Update GSTIN** again, then click **Execute Patch**.
4. Make sure that **Company** is correct. Then click **Execute Patch** again.

If you have 1 GSTIN, the patch sets it on your Journal Entries for you. If you have more than 1 GSTIN, set it on each Journal Entry before you run the patch. The patch puts the same GSTIN on all the Journal Entries that you left empty.

### From Date cannot be greater than To Date

**Why:** **Show Summary** hides **From Date**, but the report still compares it with **To Date**.

**Fix:** untick **Show Summary** and set both dates. Then tick **Show Summary** again.

## ITC-04 and job work

To see how job work goes into ITC-04, read [Job work and ITC-04](../configuration/job_work).

### Please Select Original Document Reference for ITC-04 Reporting

**Why:** the Stock Entry or the Subcontracting Receipt has no link to the challan that sent the goods.

**Fix:** click **Fetch Original Document Reference**. If no row comes, add the Stock Entry that sent the goods in **Original Document References**.

### Some entries are skipped in Table 5A because Original Challan No is missing.

**Why:** a Subcontracting Receipt has no **Original Document References**.

**Fix:** cancel the receipt and amend it. Click **Fetch Original Document Reference**, then submit it. Then export the file again.

### Date range does not belong to any Quarterly, Half Yearly or Annual Returns.

**Why:** **From Date** and **To Date** are in 2 different financial years.

**Fix:** set the dates to 1 Apr and 30 Sep, to 1 Oct and 31 Mar, or to the full financial year.
