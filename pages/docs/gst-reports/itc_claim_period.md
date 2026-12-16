---
description: How India Compliance sets the ITC claim period, the month whose GSTR-3B claims a bill's ITC, with a quarterly supplier and reverse charge claimed the next month.

og_title : ITC claim period - India Compliance App
og_url : https://docs.indiacompliance.app/docs/gst-reports/itc_claim_period

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "ITC claim period - India Compliance App"
    description: "How India Compliance sets the ITC claim period, the month whose GSTR-3B claims a bill's ITC, with a quarterly supplier and reverse charge claimed the next month."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/itc_claim_period"
---

# ITC claim period

Each Purchase Invoice, Bill of Entry and ISD Recipient Invoice has an **ITC Claim Period**: the month whose [GSTR-3B](./gstr3b) claims its <Term>ITC</Term>, written `MMYYYY`. India Compliance sets it for you, and you can change it, even after you submit the bill.

::: info Legal basis
Section 16(2)(aa) of the CGST Act, from 1 Jan 2022: you claim ITC on a bill once your supplier has reported it and it shows in your <Term>GSTR-2B</Term>. Section 16(4): no ITC after 30 November following the financial year, or after that year's annual return if you file it earlier ([Circular 237/31/2024-GST](https://cbic-gst.gov.in/pdf/circular-237-31-2024-GST.pdf)). Checked 15 Dec 2026.
:::

## How India Compliance sets it {#how-india-compliance-sets-itc-claim-period}

1. **When you save the bill,** it takes the posting month: Frappe's bill for Frappe Cloud hosting, posted 3 Nov 2026, gets `112026`. Change the posting date on a draft Purchase Invoice or Bill of Entry and the period follows, unless it's Deferred. On an ISD Recipient Invoice, change the period yourself.

   ![Frappe Technologies' bill with ITC Claim Period 112026 under GST Details on the More Info tab](./assets/gstr3b_stills_claim_period.png)

2. **When the [Purchase Reconciliation Tool](/docs/purchase-reconciliation/reconciling_purchase) matches the bill with GSTR-2B,** it takes the later of the posting month and the GSTR-2B month. A November bill that first shows in December's GSTR-2B moves to `122026`.
3. **When you act on the bill in [IMS](./gst_ims),** it takes the IMS **GSTR-3B Period** if you **Accept**, and goes to Deferred if you pick **Reject** or **Pending**.

Set it to **Deferred** yourself to keep a bill out of every month until you're ready to claim it. India Compliance never moves a bill out of a month you've already filed. In the list of periods, filed months carry a **Filed** badge.

::: details GSTR-3B is filed for Nov 2026.
**Why:** you picked a month whose GSTR-3B is already filed. India Compliance still saves the bill, but that return can't take more ITC. **Fix:** set the next month you'll file, or **Deferred**.
:::

::: details ITC Claim Period '13/2026' must be in MMYYYY format
**Why:** the period is neither a month written `MMYYYY` nor **Deferred**. **Fix:** pick it from the list.
:::

## A supplier who files quarterly {#quarterly-purchase-invoice-with-itc-deferred-to-next-month}

Anand Facility Services cleans Resilient Tech's office and files its GSTR-1 once a quarter. Its November bill, ₹10,000 with CGST ₹900 and SGST ₹900, shows up only in December's GSTR-2B, after Anand files for October to December. Claim the ₹1,800 in November, and you'd be claiming ITC your GSTR-2B doesn't show yet.

1. Book the bill in November and set **ITC Claim Period** to **Deferred**, so November's GSTR-3B leaves it out.

   ![Anand Facility Services' bill with ITC Claim Period set to Deferred](./assets/gstr3b_stills_deferred.png)

2. In January, download December's GSTR-2B and reconcile. The match sets the period to `122026`.
3. Generate December's GSTR-3B, and the ₹1,800 shows in 4(A)(5).

## Reverse charge claimed the next month {#rcm-purchase-invoice-with-itc-claimed-in-a-different-month}

Resilient Tech's November bill from Cirrusfield Cloud, San Francisco, is for cloud backup under <Term k="rcm">reverse charge</Term>: ₹40,000 with IGST ₹7,200. The ₹7,200 shows twice in November's GSTR-3B: as tax you owe in 3.1(d), and as ITC in 4(A)(2). Want to claim the ITC only after you've paid the tax? Set the bill's **ITC Claim Period** to `122026` and click **Update**.

![Cirrusfield Cloud's bill with ITC Claim Period changed to 122026, before Update](./assets/gstr3b_stills_rcm.png)

The tax stays with the posting month:

| GSTR-3B for | 3.1(d), tax you owe | 4(A)(2), ITC |
| --- | --- | --- |
| November 2026 | ₹7,200 | Not included |
| December 2026 | Not included | ₹7,200 |

With **Filter By** at **Posting Date** on your [GSTR-3B](./gstr3b#where-each-figure-comes-from), both stay in November.
