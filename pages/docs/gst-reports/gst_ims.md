---
description: Accept, reject or keep pending the invoices your suppliers reported, from ERPNext, and upload your decisions to IMS on the GST Portal before you file GSTR-3B.

og_title: Accept or reject supplier invoices in IMS - India Compliance App
og_url: https://docs.indiacompliance.app/docs/gst-reports/gst_ims

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Accept or reject supplier invoices in IMS - India Compliance App"
    description: "Accept, reject or keep pending the invoices your suppliers reported, from ERPNext, and upload your decisions to IMS on the GST Portal before you file GSTR-3B."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/gst_ims"
---

# Accept or reject supplier invoices in IMS

The GST Portal's Invoice Management System (IMS) lists the bills and credit notes suppliers report against your GSTIN, and what you accept becomes your <Term>ITC</Term>. India Compliance brings the list into ERPNext, matches it with your books and uploads your decisions.

Do this before you file each <Term>GSTR-3B</Term>.

::: info Legal basis
Section 16(2)(aa) of the CGST Act 2017: you claim ITC on a bill only once it shows in your <Term>GSTR-2B</Term>. Since 14 Oct 2024, your IMS actions decide which bills show there, if you're a regular or casual taxpayer ([GST Portal FAQ](https://tutorial.gst.gov.in/userguide/returns/FAQ_IMS_Dashboard.htm)). From the October 2025 return, a credit note can wait 1 tax period, and you declare how much ITC it reduces ([GSTN FAQ, 17 Oct 2025](https://tutorial.gst.gov.in/downloads/news/creative_faq_on_gstr9_for_24_25_dt_15_oct_25_v6_final.pdf)). Checked 16 Dec 2026.
:::

![Accepting Frappe's bill, rejecting Fulwari's, keeping the laptops pending and uploading the decisions](./assets/gst_ims.webm "3 bills, 3 decisions. The credit note is already accepted: its case is below.")

Suppliers reported 3 bills and a credit note to Resilient Tech for July 2026. Here's what it decides, and why:

| July 2026 | GST | Decision | ITC in July |
| --- | --- | --- | --- |
| Frappe Cloud hosting from Frappe Technologies, ₹25,000 | IGST ₹4,500 | Accept: it matches the books | ₹4,500 |
| Office chairs from Fulwari Furnishings, ₹40,000 | IGST ₹7,200 | Reject: nobody ordered them | None |
| 2 laptops from Sonchafa Systems, ₹1,10,000 | IGST ₹19,800 | Pending: they arrive in August | None yet |
| Credit note from Rangrez Design Studio, ₹10,000 | IGST ₹1,800 | Accept, reducing only the ₹1,080 claimed | ₹1,080 less |

That's ₹3,420 of ITC. Do nothing, and the portal counts **No Action** as accepted: July's ITC becomes ₹29,700, chairs and laptops included.

## Before you begin

Set up API access to the GST Portal once: see [Setting up Purchase Reconciliation Tool](/docs/purchase-reconciliation/purchase_reconciliation_setup).

## Download, decide and upload {#review-transactions}

:::: steps

### Download the list {#download-invoices-from-gstn}

Open **GST Invoice Management System**, set **GSTR-3B Period** to the return you'll file next and click **Download Invoices**. **Show Invoices** opens your last download again.

![GSTR-3B Period set to 072026, with Download Invoices at the top right](./assets/gst_ims_stills_download.png)

The list also holds bills you kept pending in earlier months. The period decides which GSTR-3B claims the bills you accept.

### Decide on each document

In **Document View**, click the eye on a row to see both sides, then pick the action from the cases below.

![Document View with Frappe as Exact Match, Sonchafa and Fulwari as Only in 2A/2B, and Rangrez as Mismatch](./assets/gst_ims_stills_list.png "Only Frappe's bill matches exactly. The other 3 need a look.")

To accept every exact match together, tick **Exact Match** in **Match Summary** and click **Actions > Accept**.

### Upload your decisions {#upload-to-gstn}

Started a few days ago? Download once more, so you don't miss new bills: the decisions you've made stay. Then click **Upload Invoices** and wait for "Uploaded Invoices Successfully".

![2 documents Accepted, 1 Pending and 1 Rejected, with Upload Invoices at the top right](./assets/gst_ims_stills_upload.png)

::: details GSTN Sync Required: An error occurred while uploading the data.
**Why:** the portal didn't take one or more of your decisions. **Fix:** click **Sync and Reupload**. India Compliance downloads the list again, then uploads your decisions.
:::

### Regenerate GSTR-2B if it's past the 14th

The portal makes July's GSTR-2B on 14 Aug from the decisions it has by then, if June's GSTR-3B is filed. Uploaded later? [Regenerate GSTR-2B](./gstr3b#regenerate) so it counts them.

::::

::: check
July's GSTR-2B comes to ₹3,420 of ITC, and lists Fulwari's bill as rejected.
:::

## Accept a bill that matches

Accept Frappe's bill, and its ₹4,500 goes into July's GSTR-2B. India Compliance also sets the bill's [ITC Claim Period](./itc_claim_period) to July, so your GSTR-3B in ERPNext claims it too.

![Detail view of Frappe's bill FT/26-27/0298 with the same amounts in both columns, and Accept ringed](./assets/gst_ims_stills_accept.png)

You can accept only what's in your books. Is the bill yours but still **Only in 2A/2B**? Click **Create** to book it, or **Link** it to the purchase invoice you have. If the amounts differ, [settle the mismatch](/docs/purchase-reconciliation/reconciling_purchase#when-the-amounts-differ) first.

## Reject a bill that isn't yours

Fulwari Furnishings typed the wrong GSTIN on its bill for chairs. Reject the bill, and its ₹7,200 stays out of July's ITC. Write to Fulwari too, so they correct the GSTIN in their next GSTR-1.

![Detail view of Fulwari Furnishings' bill for ₹40,000 with no purchase beside it, and Reject ringed](./assets/gst_ims_stills_reject.png)

Not sure a bill is wrong? Keep it pending. A rejected bill leaves IMS once you file that month's GSTR-3B, and you can claim it only after the supplier reports it again.

## Keep a bill pending until you can claim it

You get ITC only on goods you've received (Section 16(2)(b)), and Sonchafa Systems' laptops arrive in August. Mark the bill **Pending**. It waits in the list, and its ₹19,800 stays out of July's GSTR-2B.

![Detail view of Sonchafa Systems' bill for ₹1,10,000 dated 30 Jul 2026, and Pending ringed](./assets/gst_ims_stills_pending.png)

Once the laptops arrive, book the bill and accept it with **GSTR-3B Period** set to August. The last date to claim this one is 30 Nov 2027, or the day you file 2026-27's annual return if that's earlier.

Already booked the bill? **Pending** and **Reject** also move its claim period to Deferred, so your GSTR-3B in ERPNext leaves it out. A bill you booked in a later month shows as **Suggested Mark as Pending**.

## Accept a credit note, but reduce only the ITC you claimed

In June, Rangrez Design Studio billed ₹10,000 for a brochure. Resilient Tech agreed to ₹6,000 and claimed IGST of ₹1,080. The job fell through in July: Resilient Tech booked a debit note for ₹6,000, but Rangrez reported a credit note for all ₹10,000. Accept it in full, and the portal takes back ₹1,800, which is ₹720 too much.

So when a credit note's tax differs from your debit note's by more than ₹1, India Compliance asks how much ITC to reduce. Type the ₹1,080 you claimed, or 0 if you claimed none. Say why in **Remarks**, because the portal needs a reason for anything less than the full tax, and click **Confirm & Apply**. You get the same question on a bill the supplier amended.

![Declare ITC Reduction for Rangrez's credit note, with Declared IGST at 1080 and a remark](./assets/gst_ims_stills_credit_note.png "B is the tax in your books, S is what Rangrez reported.")

::: warning Type the amount yourself
On a credit note, **Use books value (all)** and **Use supplier value (all)** both save 0, and the portal then takes back none of the ITC you claimed.
:::

Need time to check with the supplier? A credit note can stay pending for 1 more return: July's until 20 Sep 2026, when August's GSTR-3B is due. The same goes for an amendment that lowers a bill you've already claimed. After that, the portal counts them as accepted.

Reject a credit note only if it isn't yours: the portal adds its tax back to what the supplier owes.

::: details Some invoices are not allowed to be marked as Pending.
**Why:** the portal has closed **Pending** for them, as it does once a credit note has waited its 1 return. **Fix:** accept or reject them.
:::

## Change a decision

Pick another action and upload again, any time until you file that month's GSTR-3B.

- **Undo Pending or Reject with Accept.** **No Action** leaves a booked bill's claim period at Deferred, so the portal counts its ITC and your GSTR-3B in ERPNext doesn't.
- **Decide in one place.** Act on the portal on a bill that's already in your list, and the next download doesn't bring that action in. Your next upload then replaces it, even with **No Action**.

## If a bill is missing or has a red dot

- **Reverse charge bills** skip IMS and go straight to your GSTR-2B. So do bills whose ITC is barred by place of supply or the time limit.
- **Bills of Entry** show only in IMS on the portal. Act on them there.
- **A red dot beside GST Inward Supply** means the supplier hasn't filed that bill yet. You can decide now, but its ITC waits until they file. If they change the bill first, the portal clears your decision: download, check it and upload again.
