---
description: Download the invoices and credit notes that your suppliers reported in IMS, compare them with your books in ERPNext, then accept, reject or keep each one pending and upload your actions to the GST Portal.

og_title: Accept or reject supplier invoices in IMS - India Compliance App
og_url: https://docs.indiacompliance.app/docs/gst-reports/gst_ims

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Accept or reject supplier invoices in IMS - India Compliance App"
    description: "Download the invoices and credit notes that your suppliers reported in IMS, compare them with your books in ERPNext, then accept, reject or keep each one pending and upload your actions to the GST Portal."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/gst_ims"
---

# Accept or reject supplier invoices in IMS

The Invoice Management System (IMS) on the GST Portal lists the invoices and credit notes that your suppliers report. India Compliance compares the list with your books and uploads your actions.

Do this before the 14th of the next month. On that day, the GST Portal prepares your <Term>GSTR-2B</Term> from your actions. It shows the <Term>ITC</Term> you can claim. If you take no action on a document, the GST Portal accepts it.
<small>Source: [Invoice Management System FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/FAQ_IMS_Dashboard.htm)</small>

![The invoice from Frappe Technologies accepted, the invoice from Fulwari Furnishings rejected and the invoice from Sonchafa Systems kept pending, then all uploaded](./assets/gst_ims.webm "The example on this page is the IMS list of Resilient Tech for July 2026. In the video, the credit note is accepted already.")

## Before you begin

Complete the [GST Returns API setup](../purchase-reconciliation/purchase_reconciliation_setup).

## Download, take action and upload {#review-transactions}

:::: steps

### Download the list {#download-invoices-from-gstn}

Open **GST Invoice Management System** and select your **Company GSTIN**. In **GSTR-3B Period**, select the month of the <Term>GSTR-3B</Term> that you will file next. Then click **Download Invoices**.

![GSTR-3B Period with 072026 selected, and the Download Invoices button next to Export](./assets/gst_ims_stills_download.webp)

The list includes the invoices that you kept pending in earlier months. To open your last download again, click **Show Invoices**.

### Open a document

Open the **Document View** tab. Click the eye icon on a row.

![Document View with the 4 documents of July, their Match Status and the eye icon on each row](./assets/gst_ims_stills_list.webp)

**Match Status** compares the document with your submitted Purchase Invoices:

- **Exact Match:** it is the same.
- **Suggested Match:** it is almost the same, such as a similar **Bill No**.
- **Mismatch:** a detail is different, such as the tax.
- **Only in 2A/2B:** it is not in your books.
- **Suggested Mark as Pending:** you booked it after the **GSTR-3B Period**. Keep it pending until that month.

### Accept, reject or keep it pending

Compare the document of the supplier under **2A / 2B** with your books under **Purchase**. Then click **Accept**, **Reject** or **Pending**.

![Detail view of invoice FT/26-27/0298 from Frappe Technologies, with the same amounts under 2A / 2B and Purchase](./assets/gst_ims_stills_accept.webp)

::: example
Resilient Tech has 4 documents for July 2026:

| Document | IGST | Action | ITC for July |
| --- | --- | --- | --- |
| Invoice of ₹25,000 from Frappe Technologies | ₹4,500 | [Accept](#accept-an-invoice-that-matches-your-books): it matches the books | ₹4,500 |
| Invoice of ₹40,000 from Fulwari Furnishings for office chairs | ₹7,200 | [Reject](#reject-an-invoice-that-is-not-yours): nobody ordered them | None |
| Invoice of ₹1,10,000 from Sonchafa Systems for 2 laptops | ₹19,800 | [Pending](#keep-an-invoice-pending-until-you-can-claim-it): the laptops arrive in August | None |
| Credit note of ₹10,000 from Rangrez Design Studio | ₹1,800 | [Accept](#accept-a-credit-note): reduce only the ₹1,080 claimed | -₹1,080 |
| **Total** | | | ₹3,420 |
:::

To accept every **Exact Match** together, tick **Exact Match** in the **Match Summary** tab. Then click **Actions > Accept**.

### Upload your actions {#upload-to-gstn}

If you downloaded the list some days ago, click **Download Invoices** again. India Compliance adds the new documents and keeps your actions.

Click **Upload Invoices**. Wait for the message "Uploaded Invoices Successfully".

![2 documents Accepted, 1 Pending and 1 Rejected, with Upload Invoices at the top right](./assets/gst_ims_stills_upload.webp)

- If you upload on or after the 14th, [regenerate GSTR-2B](./gstr3b#regenerate) to include your actions.
- If the GSTR-3B of the month before is not filed, file it first. Then generate GSTR-2B in IMS on the GST Portal.

::::

::: check
The GSTR-2B of July shows ITC of ₹3,420.
:::

## Accept an invoice that matches your books

When you accept an invoice, India Compliance sets its [ITC Claim Period](./itc_claim_period) to the **GSTR-3B Period**. Your GSTR-3B in ERPNext then claims the ITC.

If a document is yours but shows **Only in 2A/2B**, open it first:

- If it is not in your books, click **Create**. Add the items and submit the Purchase Invoice.
- If it is in your books, select the Purchase Invoice in **Document Name** and click **Link**.

If an amount is different, [correct the mismatch](../purchase-reconciliation/reconciling_purchase#when-the-amounts-differ) before you accept. If only the **Bill No** or **Bill Date** is different, [copy it from the supplier](../purchase-reconciliation/reconciling_purchase#copy-details-from-gstr2a-2b).

## Reject an invoice that is not yours

::: warning
If you are not sure, keep the invoice pending. After you file the GSTR-3B, you can claim a rejected invoice only if the supplier reports it again.
:::

::: example
Fulwari Furnishings entered the wrong GSTIN, so Resilient Tech rejects its invoice.

![Detail view of the invoice from Fulwari Furnishings for ₹40,000, with nothing under Purchase](./assets/gst_ims_stills_reject.webp)
:::

Tell the supplier too, so that they correct the GSTIN in their next GSTR-1.

## Keep an invoice pending until you can claim it

You can claim ITC on goods only after you receive them. The last date is 30 November after the financial year of the invoice, or the day you file the annual return of that year, if it is earlier.
<small>Source: [Eligibility and conditions for taking input tax credit, CBIC](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter5/section16_v1.00.html)</small>

::: example
The laptops from Sonchafa Systems arrive in August, so Resilient Tech keeps the invoice pending. The last date for its ITC is 30 Nov 2027.
:::

After the laptops arrive, submit the Purchase Invoice. Then download the list for August, accept the invoice and upload your actions.

If the invoice is in your books already, **Pending** or **Reject** changes its **ITC Claim Period** to **Deferred**. Your GSTR-3B in ERPNext then does not claim it.

## Accept a credit note and reduce only the ITC that you claimed {#accept-a-credit-note}

When you accept a credit note, the GST Portal reduces your ITC by its full tax. If you claimed less ITC, declare the amount to reduce.
<small>Source: [FAQs on new changes in IMS from October 2025, GST Portal](https://tutorial.gst.gov.in/downloads/news/creative_faq_on_gstr9_for_24_25_dt_15_oct_25_v6_final.pdf)</small>

::: example
In June, Rangrez Design Studio sent an invoice of ₹10,000. Resilient Tech agreed to pay ₹6,000 and claimed IGST of ₹1,080. In July, the work was cancelled. Resilient Tech submitted a [debit note](../configuration/credit_and_debit_notes#supplier-credit-note) for ₹6,000, but the supplier reported a credit note for ₹10,000.
:::

If the tax on a credit note differs from your debit note by more than ₹1, **Declare ITC Reduction** opens when you click **Accept**. It also opens for an invoice that the supplier amended, if the tax differs from your books.

1. Enter the ITC that you claimed, such as 1080 in **Declared IGST**. If you claimed no ITC, enter 0.
2. In **Remarks**, enter the reason. The GST Portal needs it if you reduce less than the full tax.
3. Click **Confirm & Apply**.

![Declare ITC Reduction for the credit note from Rangrez Design Studio, with 1080 in Declared IGST and a remark](./assets/gst_ims_stills_credit_note.webp "B is the tax in your books. S is the tax that the supplier reported.")

::: warning Enter the amount yourself
On a credit note, do not click **Use books value (all)** or **Use supplier value (all)**. Both buttons save 0, so the GST Portal does not reduce the ITC that you claimed.
:::

You can keep a credit note pending for 1 more return only. For July, the last day is 20 Sep 2026, the due date of the GSTR-3B of August. After that, the GST Portal accepts it. An amendment that reduces an invoice has the same limit, if you claimed the ITC of that invoice already.

Reject a credit note only if it is not yours, because the supplier must then pay its tax.

## If something goes wrong

::: details An error occurred while uploading the data. Please try downloading the data again and re-uploading it.
**Fix:** click **Sync and Reupload**. See [Fix GST returns errors](./troubleshooting#an-error-occurred-while-uploading-the-data-please-try-downloading-the-data-again-and-re-uploading-it).
:::

::: details Some invoices cannot be Accepted. Please ensure they are linked to a purchase.
**Fix:** [create or link the Purchase Invoice](#accept-an-invoice-that-matches-your-books). Then accept it. See [Fix GST returns errors](./troubleshooting#some-invoices-cannot-be-accepted-please-ensure-they-are-linked-to-a-purchase).
:::

::: details Some invoices are not allowed to be marked as Pending.
**Fix:** accept or reject these invoices. See [Fix GST returns errors](./troubleshooting#some-invoices-are-not-allowed-to-be-marked-as-pending).
:::

::: details A document is not in the list
**Fix:** if it is a Bill of Entry, take action on it in IMS on the GST Portal. See [Fix GST returns errors](./troubleshooting#a-document-is-not-in-the-ims-list).
:::

::: details A red dot shows in the GST Inward Supply column
**Fix:** you can take action now. See [Fix GST returns errors](./troubleshooting#a-red-dot-shows-in-the-gst-inward-supply-column).
:::

## Change an action

You can change an action until you file the GSTR-3B. Click the new action, then click **Upload Invoices** again.

- To undo **Pending** or **Reject** on an invoice in your books, click **Accept**, not **No Action**. With **No Action**, the GST Portal accepts the invoice, but its **ITC Claim Period** stays at **Deferred**.
- Take all your actions in ERPNext. If you take action on the GST Portal on a document in your list, your next upload replaces it, even with **No Action**.
