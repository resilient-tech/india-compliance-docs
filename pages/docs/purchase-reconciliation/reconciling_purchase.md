---
description: Explore ERPNext's Advanced Purchase Reconciliation Tool, streamlining GST purchase reconciliation. Share insightful mismatch reports with vendors for accurate records and compliance.

og_title : Advanced Purchase Reconciliation Tool
og_url : https://docs.indiacompliance.app/docs/purchase-reconciliation/reconciling_purchase

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Advanced Purchase Reconciliation Tool - ERPNext Documentation"
    description: "Explore ERPNext's Advanced Purchase Reconciliation Tool, streamlining GST purchase reconciliation. Share insightful mismatch reports with vendors for accurate records and compliance."

    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/purchase-reconciliation/reconciling_purchase"
---


# Advanced Purchase Reconciliation Tool

As per GST laws, a business is required to file GSTR-3B after taking into consideration the input tax credit available as per GSTR-2B. 

Moreover, there are rules that share the responsibility of the business to ensure suppliers have filed GSTR-3B as well. This is where the Advanced Purchase Reconciliation Tool comes in.

## Feature Highlights

- Dual reconciliation: Reconcile both 2A and 2B in one go.
- Advanced algorithm: Complex yet performant algorithm ensuring even PAN level matching for accuracy.
- One-click report: Download and share your report with vendors in a click.
- Easy purchase creation: Quickly generate missing purchases to maximize your input credits.
- Click Less, Do More: Bulk actions to help you narrow down to unreconciled entries.
- Secure: End-to-end encryption with GST Portal to ensure your data is safe.

<div style="position: relative; padding-bottom: 56.25%; height: 0;">
    <iframe style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"  src="//www.youtube.com/embed/hDRGq0dlP_c?autoplay=1&amp;feature=oembed&amp;wmode=opaque" frameborder="0" allowfullscreen>
    </iframe>
</div>

## Download GSTR2A and GSTR2B

Click **Download 2A/2B** in the Purchase Reconciliation Tool. When you actually try downloading, an encrypted session will be initialized between GST Portal and your site. You will receive OTP, which you can enter and proceed with download.

There could be instances where because of too many records, the GST portal would queue your request for GSTR2A. In such cases download would be retried every few minutes until the file is available for download.

On download following records are created:
- *GST Inward Supply:* This is the invoice level record that is created for each invoice in GSTR2A and GSTR2B
- *GSTR Import Log:* This helps in tracking the monthly download status for GSTR2A and GSTR2B

## Upload GSTR2A and GSTR2B

This option is only visible if APIs are disabled for your site. You can download JSON files manually from the GST Portal and upload them here for reconciliation. A similar GST Inward Supply and GSTR Import Log will be created for the uploaded files.

## What is fundamental difference between GSTR2A and GSTR2B? Should I download both?

GSTR2B is a **static record** for new Input Credit available since the generation of last GSTR2B. Invoice in current GSTR2B may relate to any previous period. Only the invoices for which GSTR1 is filed by the supplier are available in GSTR2B.

GSTR2A is a **dynamic record**. This will give information about invoices as on the date.

eg: If your supplier files the GSTR1 of April 2023 on 20th May 2023, then the invoices will be available in GSTR2A (of April 2023) after 20th May 2023. However the same will be available in GSTR2B of May 2023 since GSTR2B of April 2023 was already generated on 14th May 2023.

### Why is GSTR2B Important?
As required by GST laws, this should be used as a base for filing GSTR3B.

### Why is GSTR2A Important?
This gives a lot more valuable information about invoices than that available in GSTR2B.
- Live GSTIN Status as on the date of download.
- GSTR3B Filing Status of the Invoice.
- Invoices already uploaded as of the date to GSTR-1 (even though it may not be filled yet).

This additional information could be useful while releasing the vendor payments.

Hence usually GSTR2B is only downloaded once a month, but GSTR2A for the current fiscal year is downloaded every few days.

## Reconciliation

### Understanding which documents shall be considered for reconciliation {#understaning-which-documents-shall-be-considered-for-reconciliation}
- **Period:** Pick a period such as `Last Month` or `This Quarter`, or pick `Custom` and enter a **From Date** and **To Date**. The tool shows GSTR2A/2B documents of the return periods in this range and purchases posted in this range.
- **GST Return:** Pick `GSTR 2B` or `Both GSTR 2A & 2B`.
- Click **Generate**.

#### Choosing a period {#recomended-filters-and-how-to-change-them}
- To find a match for a GSTR2A/2B document, the tool also searches unmatched purchases posted from the start of the previous fiscal year.
- In case you have too many records, use a short period such as `This Quarter` or `Last Month`. Unmatched purchases of the previous and current fiscal year are still matched.

### Bulk Actions
Objective: Purchase Reconciliation Tool is a single doctype and your last reconciliation status is never saved. Instead matching of invoices or actions performed for each individual transaction is saved in GST Inward Supply. This information is then recompiled with newly available information and presented to you in Purchase Reconciliation Tool.

- **Accept:** You can accept matched transactions. Rows that are **Only in 2A/2B** or **Only in Books** are skipped.

- **Ignore:** You can ignore few transactions if they are not financially important for you and you don't expect a match in the future. eg: Incorrectly showing in GSTR2A/2B or transactions of transporter where accuracy is less important because you already pay tax on reverse charge basis. Ignore applies only to rows that are **Only in 2A/2B** or **Only in Books**.

- **Pending:** You can mark few transactions as pending if you expect a match in the future. eg: Transactions of vendors who have not yet filed GSTR1 for the period. Pending does not apply to **Only in Books** rows.

Bulk actions can be performed in any of the tabs and it would then be applied to all transactions within the group of match or supplier applied.

Ignored transactions are hidden. Check **Include Ignored** to show them again.

![Bulk Actions in Purchase Reconciliation Tool](./assets/bulk_actions_in_purchase_reconciliation_tool.png)

### Quick Filter
You can quickly filter out transactions based on

- Match Status: from match summary tab --> By clicking on Match summary
- Supplier GSTIN: from a supplier or document view --> By clicking on Supplier GSTIN

![Click to Filter Match Summary](./assets/click_to_filter_match_summary.png)

### Processing Individual Transactions
Once you have narrowed down to unreconciled transactions, you can process them individually.

- Match Available: You can unlink the match if you think the match is incorrect. This will then be available for reconciliation again. Or you can accept the match if you think the match is correct.

![Perform Actions where Match is Available](./assets/perform_actions_where_match_is_available.png)

- Only in 2A/2B: You can **create** a purchase for the transaction if you think the transaction is missing in your books. This will then be reconciled automatically. You can also link this with an existing purchase in your books.
- Only in Books: You can link the transaction with an existing GSTR2A/2B record (GST Inward Supply) or Ignore it if you think the transaction is not important for you.

![Perform Actions for Missing in Purchase](./assets/perform_actions_for_missing_in_purchase.png)

### Copy Details from GSTR2A/2B {#copy-details-from-gstr2a-2b}

Copy the Bill No and Bill Date reported in GSTR2A/2B to your matched purchase.

- **Detail View:** Select Bill No and/or Bill Date and click **Copy**.
- **Bulk:** Select transactions, click **Actions > Copy Data**, choose the
  fields and click **Apply**.

![Copy Details from GSTR2A/2B](./assets/copy_2a_2b_data.gif)

### Sharing Reports with Vendors
Finally, you can download the report and share it with your vendors. This report will contain all the transactions that are missing in your books and the transactions that are missing in GSTR2A/2B. This comes preformatted and highlights the important differences to you.

![Sample Export Report](./assets/sample_export_report.png)