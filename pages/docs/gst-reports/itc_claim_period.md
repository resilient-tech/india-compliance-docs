---
description: The ITC claim period of a bill is the month whose GSTR-3B claims its ITC. See how India Compliance sets it, how to change it, and how to claim ITC in a later month.

og_title : ITC claim period - India Compliance App
og_url : https://docs.indiacompliance.app/docs/gst-reports/itc_claim_period

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "ITC claim period - India Compliance App"
    description: "The ITC claim period of a bill is the month whose GSTR-3B claims its ITC. See how India Compliance sets it, how to change it, and how to claim ITC in a later month."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/itc_claim_period"
---

# ITC claim period

The **ITC Claim Period** of a bill is the month whose [GSTR-3B](./gstr3b) claims its <Term>ITC</Term>. Each Purchase Invoice, Bill of Entry and ISD Recipient Invoice has one, in the format `MMYYYY`. India Compliance sets it for you. You can change it, also after you submit the bill.

If your supplier is registered under GST, you can claim the ITC only after the bill shows in your <Term>GSTR-2B</Term>. The last date is 30 November after the end of the financial year of the bill. If you file the annual return of that year before this date, you cannot claim the ITC after you file it.
<small>Source: [Circular 193/05/2023-GST](https://gstcouncil.gov.in/sites/default/files/2024-06/circular-cgst-193.pdf) and [Circular 237/31/2024-GST](https://cbic-gst.gov.in/pdf/circular-237-31-2024-GST.pdf), CBIC</small>

## How India Compliance sets it {#how-india-compliance-sets-itc-claim-period}

| When | ITC Claim Period |
| --- | --- |
| You save the bill | The month of the posting date |
| The [Purchase Reconciliation Tool](../purchase-reconciliation/reconciling_purchase) matches the bill with GSTR-2B | The month of the posting date or the month of GSTR-2B, whichever is later |
| You accept the bill in [IMS](./gst_ims) | The **GSTR-3B Period** that you selected in IMS |
| You reject the bill in IMS, or mark it as pending | **Deferred**: no GSTR-3B claims the ITC |

::: example
A bill with the posting date 3 Nov 2026 gets `112026`. If it first shows in the GSTR-2B of December, the match changes this to `122026`.
:::

If you change the posting date of a draft Purchase Invoice or Bill of Entry, its claim period changes too, unless it is **Deferred**. On an ISD Recipient Invoice, change the claim period yourself.

If the GSTR-3B of a month is filed, India Compliance does not move a bill out of that month.

## Change the ITC claim period

On a Purchase Invoice, open the **More Info** tab. Under **GST Details**, select the month in **ITC Claim Period**. Then click **Save**, or **Update** on a submitted bill. In the list, months with a filed GSTR-3B have a **Filed** label.

![Bill from Frappe Technologies Pvt Ltd with ITC Claim Period 112026 under GST Details](./assets/gstr3b_stills_claim_period.png)

To claim the ITC later, select **Deferred**. The bill then stays out of GSTR-3B. It gets a month again when you select one, when it matches with GSTR-2B, or when you accept it in IMS.

## Defer the ITC of a supplier that files every quarter {#quarterly-purchase-invoice-with-itc-deferred-to-next-month}

::: example
Anand Facility Services files GSTR-1 every quarter. Resilient Tech gets a bill for ₹10,000 from them in November, with CGST ₹900 and SGST ₹900. The bill shows only in the GSTR-2B of December, after Anand Facility Services files for October to December. So Resilient Tech cannot claim the ₹1,800 in November.
:::

1. Enter the bill in November. In **ITC Claim Period**, select **Deferred**. The GSTR-3B of November then leaves it out.

   ![Bill from Anand Facility Services with ITC Claim Period set to Deferred](./assets/gstr3b_stills_deferred.png)

2. In January, download the GSTR-2B of December and [reconcile your bills](../purchase-reconciliation/reconciling_purchase). The match changes the claim period to `122026`.
3. Generate the GSTR-3B of December. The ₹1,800 shows in 4(A)(5).

## Claim the ITC on reverse charge in the next month {#rcm-purchase-invoice-with-itc-claimed-in-a-different-month}

::: example
In November, Resilient Tech gets a bill from Cirrusfield Cloud Inc in the USA. The bill is for $500, or ₹45,000 at ₹90 to the dollar. It is under <Term k="rcm">reverse charge</Term>, with IGST ₹8,100. The GSTR-3B of November shows the ₹8,100 in 2 rows: 3.1(d) for the tax you owe, and 4(A)(2) for the ITC.
:::

If you want to claim the ITC only after you pay the tax, [change the ITC claim period](#change-the-itc-claim-period) to `122026`.

The tax stays in the month of the posting date:

| GSTR-3B of | 3.1(d), tax you owe | 4(A)(2), ITC |
| --- | --- | --- |
| November 2026 | ₹8,100 | Not included |
| December 2026 | Not included | ₹8,100 |

If **Filter By** in your [GSTR-3B](./gstr3b#where-each-figure-comes-from) is **Posting Date**, the tax and the ITC are both in November.

## If something goes wrong

::: details GSTR-3B is filed for Nov 2026.
**Why:** the ITC claim period of the bill is a month whose GSTR-3B is filed. India Compliance saves the bill, but that GSTR-3B does not include its ITC.

**Fix:** select the next month that you will file, or **Deferred**. See [Fix GST returns errors](./troubleshooting#gstr-3b-is-filed-for-nov-2026).
:::

::: details ITC Claim Period '13/2026' must be in MMYYYY format
**Why:** the value is not a month in the format `MMYYYY`, and it is not **Deferred**.

**Fix:** select the period from the list. See [Fix GST returns errors](./troubleshooting#itc-claim-period-13-2026-must-be-in-mmyyyy-format).
:::
