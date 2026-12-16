---
description: Download the bills and credit notes that your suppliers reported in IMS, compare them with your books in ERPNext, then accept, reject or keep each one pending and upload your actions to the GST Portal.

og_title: Accept or reject supplier bills in IMS - India Compliance App
og_url: https://docs.indiacompliance.app/docs/gst-reports/gst_ims

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Accept or reject supplier bills in IMS - India Compliance App"
    description: "Download the bills and credit notes that your suppliers reported in IMS, compare them with your books in ERPNext, then accept, reject or keep each one pending and upload your actions to the GST Portal."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/gst_ims"
---

# Accept or reject supplier bills in IMS

The Invoice Management System (IMS) on the GST Portal lists the bills and credit notes that your suppliers report. You accept, reject or keep each one pending. India Compliance downloads the list, compares it with your books and uploads your actions.

Do this before the 14th of the next month. On that day, the GST Portal uses your actions to prepare your <Term>GSTR-2B</Term>, which shows the <Term>ITC</Term> you can claim. If you take no action on a document, the GST Portal accepts it.
<small>Source: [Invoice Management System FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/FAQ_IMS_Dashboard.htm)</small>

![The bill from Frappe Technologies accepted, the bill from Fulwari Furnishings rejected and the bill from Sonchafa Systems kept pending, then all uploaded](./assets/gst_ims.webm "The example on this page is the IMS list of Resilient Tech for July 2026. In the video, the credit note is accepted already.")

## Before you begin

- Submit the Purchase Invoices and debit notes of the month.
- Complete the [GST Returns API setup](../purchase-reconciliation/purchase_reconciliation_setup).

## Download, take action and upload {#review-transactions}

::: steps

### Download the list {#download-invoices-from-gstn}

Open **GST Invoice Management System**. In **GSTR-3B Period**, select the month of the <Term>GSTR-3B</Term> that you will file next. For July 2026, select `072026`. Then click **Download Invoices**.

![GSTR-3B Period with 072026 selected, and the Download Invoices button next to Export](./assets/gst_ims_stills_download.png)

- If you have more than one GSTIN, select the **Company GSTIN** first.
- If India Compliance asks for a login OTP, enter it. The GST Portal sends it to the registered mobile number and email of the GSTIN.
- To open your last download again, click **Show Invoices**.

When the download is complete, the list opens. It also has the bills that you kept pending in earlier months. You claim the ITC of the bills that you accept in the GSTR-3B of this period.

### Open a document

Open the **Document View** tab. Click the eye icon on the row of the document.

![Document View with the 4 documents of July, their Match Status and the eye icon on each row](./assets/gst_ims_stills_list.png)

**Match Status** compares the document with your books:

- **Exact Match:** it is the same in your books.
- **Mismatch:** it is in your books, but a detail is different, such as the tax or the bill number.
- **Only in 2A/2B:** it is not in your books.

### Accept, reject or keep it pending

Compare the document of the supplier under **2A / 2B** with your books under **Purchase**. Then click **Accept**, **Reject** or **Pending**.

![Detail view of bill FT/26-27/0298 from Frappe Technologies, with the same amounts under 2A / 2B and Purchase](./assets/gst_ims_stills_accept.png)

Do this for each document. Resilient Tech has 4 documents for July 2026:

| Document | IGST | Action | ITC for July |
| --- | --- | --- | --- |
| Bill of ₹25,000 from Frappe Technologies for Frappe Cloud hosting | ₹4,500 | [Accept](#accept-a-bill-that-matches-your-books): it matches the books | ₹4,500 |
| Bill of ₹40,000 from Fulwari Furnishings for office chairs | ₹7,200 | [Reject](#reject-a-bill-that-is-not-yours): Resilient Tech did not order them | None |
| Bill of ₹1,10,000 from Sonchafa Systems for 2 laptops | ₹19,800 | [Pending](#keep-a-bill-pending-until-you-can-claim-it): the laptops arrive in August | None |
| Credit note of ₹10,000 from Rangrez Design Studio | ₹1,800 | [Accept](#accept-a-credit-note): reduce only the ₹1,080 that Resilient Tech claimed | -₹1,080 |
| **Total** | | | ₹3,420 |

If Resilient Tech takes no action, the GST Portal accepts all 4 documents. The ITC for July is then ₹29,700, with the chairs and the laptops.

To accept every **Exact Match** together, tick **Exact Match** in the **Match Summary** tab. Then click **Actions > Accept**.

### Upload your actions {#upload-to-gstn}

If you downloaded the list some days ago, click **Download Invoices** again. India Compliance adds the new documents and keeps your actions.

Click **Upload Invoices**. Wait for the message "Uploaded Invoices Successfully".

![2 documents Accepted, 1 Pending and 1 Rejected, with Upload Invoices at the top right](./assets/gst_ims_stills_upload.png)

- If you upload on or after the 14th, [regenerate GSTR-2B](./gstr3b#regenerate), so that it includes your actions.
- If you did not file the GSTR-3B of the month before, the GST Portal does not prepare GSTR-2B on the 14th. File that GSTR-3B first. Then generate GSTR-2B from IMS on the GST Portal.

:::

::: check
The GSTR-2B of July shows ITC of ₹3,420. It shows the bill from Fulwari Furnishings as rejected.
:::

## Accept a bill that matches your books

When you accept the bill from Frappe Technologies, its ITC of ₹4,500 goes into the GSTR-2B of July. India Compliance also sets the [ITC Claim Period](./itc_claim_period) of your Purchase Invoice to July. Your GSTR-3B in ERPNext then claims the same ITC.

If a bill is yours but shows **Only in 2A/2B**, you cannot accept it yet. Open the bill:

- If the bill is not in your books, click **Create**. Add the items and submit the Purchase Invoice.
- If the bill is in your books, select the Purchase Invoice in **Document Name** and click **Link**.

If the amounts are different, [correct the mismatch](../purchase-reconciliation/reconciling_purchase#when-the-amounts-differ) before you accept the bill.

## Reject a bill that is not yours

Fulwari Furnishings entered the wrong GSTIN on its bill for office chairs. Resilient Tech rejects the bill, so the ITC of ₹7,200 stays out of the GSTR-2B of July.

![Detail view of the bill from Fulwari Furnishings for ₹40,000, with nothing under Purchase](./assets/gst_ims_stills_reject.png)

Tell the supplier too, so that they correct the GSTIN in their next GSTR-1.

If you are not sure that a bill is wrong, keep it pending. When you file the GSTR-3B of the month, the GST Portal removes the rejected bills from IMS. You can then claim the ITC of a rejected bill only after the supplier reports it again.

## Keep a bill pending until you can claim it

You can claim ITC on goods only after you receive them. The last date to claim it is 30 November after the end of the financial year of the bill. If you file the annual return of that year earlier, that day is the last date.
<small>Source: [Eligibility and conditions for taking input tax credit, CBIC](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter5/section16_v1.00.html)</small>

The laptops from Sonchafa Systems arrive in August, so Resilient Tech keeps the bill pending. The bill stays in the list. Its ITC of ₹19,800 stays out of the GSTR-2B of July. The last date to claim it is 30 Nov 2027.

After the laptops arrive, Resilient Tech accepts the bill:

1. Submit the Purchase Invoice for the bill.
2. In **GSTR-3B Period**, select `082026` and click **Download Invoices**.
3. Accept the bill and upload your actions.

If the bill is in your books already, **Pending** or **Reject** also changes its **ITC Claim Period** to **Deferred**. Your GSTR-3B in ERPNext then does not claim the ITC.

If the date of your Purchase Invoice is after the **GSTR-3B Period**, the **Match Status** is **Suggested Mark as Pending**. Keep the bill pending until that month.

## Accept a credit note and reduce only the ITC that you claimed {#accept-a-credit-note}

When you accept a credit note, the GST Portal reduces your ITC by the full tax on it. If you claimed less ITC than that, you can declare the amount to reduce.
<small>Source: [FAQs on new changes in IMS from October 2025, GST Portal](https://tutorial.gst.gov.in/downloads/news/creative_faq_on_gstr9_for_24_25_dt_15_oct_25_v6_final.pdf)</small>

In June, Rangrez Design Studio billed ₹10,000 for a brochure. Resilient Tech agreed to pay ₹6,000 and claimed IGST of ₹1,080. In July, the work was cancelled. Resilient Tech submitted a debit note for ₹6,000, but the supplier reported a credit note for ₹10,000. The IGST on the credit note is ₹1,800. This is ₹720 more than the ITC that Resilient Tech claimed.

If the tax on the credit note and on your debit note differs by more than ₹1, **Declare ITC Reduction** opens when you click **Accept**:

1. Enter the ITC that you claimed. Resilient Tech enters 1080 in **Declared IGST**. If you claimed no ITC, enter 0.
2. In **Remarks**, enter the reason. The GST Portal needs a reason if you reduce less than the full tax.
3. Click **Confirm & Apply**.

![Declare ITC Reduction for the credit note from Rangrez Design Studio, with 1080 in Declared IGST and a remark](./assets/gst_ims_stills_credit_note.png "B is the tax in your books. S is the tax that the supplier reported.")

::: warning Enter the amount yourself
On a credit note, do not click **Use books value (all)** or **Use supplier value (all)**. Both buttons save 0. The GST Portal then does not reduce the ITC that you claimed.
:::

**Declare ITC Reduction** also opens when you accept a bill that the supplier amended, if its tax is different from your books.

If you need time to ask the supplier, keep the credit note pending. You can do this for 1 more return only. A credit note of July can stay pending until 20 Sep 2026, the due date of the GSTR-3B of August. If you take no action by then, the GST Portal accepts it. An amendment that reduces a bill has the same limit, if you claimed the ITC of that bill already.

Reject a credit note only if it is not yours. If you reject it, the GST Portal adds its tax to the GST that the supplier must pay.

## If something goes wrong

::: details An error occurred while uploading the data. Please try downloading the data again and re-uploading it.
**Why:** the GST Portal returned an error for one or more of your actions.

**Fix:** click **Sync and Reupload**. India Compliance downloads the list again, then uploads your actions.
:::

::: details Some invoices cannot be Accepted. Please ensure they are linked to a purchase.
**Why:** these documents are not in your books. Their **Match Status** is **Only in 2A/2B**.

**Fix:** [create or link the Purchase Invoice](#accept-a-bill-that-matches-your-books). Then accept the document.
:::

::: details Some invoices are not allowed to be marked as Pending.
**Why:** the GST Portal does not allow **Pending** for these documents. For example, a credit note was pending for 1 return already.

**Fix:** accept or reject these documents.
:::

::: details A document is not in the list
- **A bill under reverse charge** goes directly into your GSTR-2B.
- **A bill with no ITC** because of the place of supply or the time limit also goes directly into your GSTR-2B.
- **A Bill of Entry** shows only in IMS on the GST Portal. Take action on it there.
- **Your GSTIN** has an IMS list only if you are a regular or casual taxpayer.
:::

::: details A red dot shows in the GST Inward Supply column
**Why:** the supplier saved the document but did not file it yet. You can take action now. The ITC goes into your GSTR-2B only after the supplier files the document.

**Fix:** if the supplier changes the document before they file it, the GST Portal clears your action. Download the list again, check the document and upload your action again.
:::

## Change an action

You can change an action until you file the GSTR-3B of the month. Click the new action, then click **Upload Invoices** again.

- To undo **Pending** or **Reject** on a bill in your books, click **Accept**. Do not click **No Action**. With **No Action**, the GST Portal accepts the bill, but its **ITC Claim Period** stays at **Deferred**. Your GSTR-3B in ERPNext then does not claim the ITC.
- Take all your actions in ERPNext. If you take action on the GST Portal on a document that is in your list already, India Compliance does not download that action. Your next upload replaces it, even with **No Action**.
