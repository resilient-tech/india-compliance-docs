---
description: Generate GSTR-3B in ERPNext with India Compliance, see where each figure in Tables 3.1, 4 and 5 comes from, check it against the GST Portal's draft, and pick the month that claims each bill's ITC.

og_title : GSTR-3B - India Compliance App
og_url : https://docs.indiacompliance.app/docs/gst-reports/gstr3b

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "GSTR-3B - India Compliance App"
    description: "Generate GSTR-3B in ERPNext with India Compliance, see where each figure in Tables 3.1, 4 and 5 comes from, check it against the GST Portal's draft, and pick the month that claims each bill's ITC."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/gstr3b"
---

# GSTR-3B

India Compliance fills your GSTR-3B from your books: sales and the <Term k="rcm">reverse charge</Term> you owe in Table 3.1, <Term>ITC</Term> in Table 4. Generate it each month before you file, check it against the GST Portal's draft, then copy the figures across.

::: info Legal basis
Every normal taxpayer files GSTR-3B under Section 39(1) of the CGST Act: by the 20th of the next month, or by the 22nd or 24th after the quarter for quarterly filers ([GST Portal FAQ](https://tutorial.gst.gov.in/userguide/returns/GSTR3B.htm)). Section 16(2)(aa), from 1 Jan 2022: you claim ITC on a bill once your supplier has reported it and it shows in your GSTR-2B. Section 16(4): no ITC after 30 November following the financial year, or after that year's annual return if you file it earlier ([Circular 237/31/2024-GST](https://cbic-gst.gov.in/pdf/circular-237-31-2024-GST.pdf)). Checked 15 Dec 2026.
:::

![Generating Resilient Tech's November GSTR-3B and opening the Download menu](./assets/gstr3b.webm "Resilient Tech's November: ₹1,60,000 of sales in 3.1(a), reverse charge in 3.1(d), and ₹11,700 of ITC in Table 4.")

In November 2026, Resilient Tech billed 2 clients and booked 3 bills. Here's where each one lands:

| November 2026 | Taxable value | GST | In GSTR-3B |
| --- | --- | --- | --- |
| Implementation for Tanvi Agro Foods, Ahmedabad | ₹1,00,000 | CGST ₹9,000, SGST ₹9,000 | 3.1(a) |
| Annual support for Malnad Silkweave, Mysuru | ₹60,000 | IGST ₹10,800 | 3.1(a) |
| Frappe Cloud hosting from Frappe Technologies, Mumbai | ₹25,000 | IGST ₹4,500 | 4(A)(5) |
| Cloud backup from Cirrusfield Cloud, San Francisco, under reverse charge | ₹40,000 | IGST ₹7,200 | 3.1(d) and 4(A)(2) |
| Office housekeeping from Anand Facility Services, Vadodara | ₹10,000 | CGST ₹900, SGST ₹900 | December: [its supplier files quarterly](#quarterly-purchase-invoice-with-itc-deferred-to-next-month) |

So 3.1(a) shows ₹1,60,000 with GST of ₹28,800. Net ITC in 4(C) is IGST ₹11,700: ₹4,500 on Frappe's bill and ₹7,200 on Cirrusfield's.

## Generate GSTR-3B {#gstr-3b-report}

::: steps

### Open a new GSTR-3B

In the **GST India** workspace, open **GSTR-3B** and add a new report. India Compliance fills in your company's GSTIN and last month. Filing quarterly? Pick the quarter in **Month or Quarter**.

![New GSTR-3B with Resilient Tech's GSTIN, 2026 and November filled in](./assets/gstr3b_stills_new.png)

### Generate

Click **Generate**, and India Compliance fills the GSTR-3B form from the period's submitted invoices.

![GSTR-3B form for GSTIN 24ABGFR8461H1ZY and period 112026, with Table 3.1 filled from November's invoices](./assets/gstr3b_stills_generated.png)

### Download

Pick a format under **Download**. The Excel file is the GST Portal's GSTR-3B offline utility, with your figures in it.

![Download menu on November's GSTR-3B, offering JSON, Excel and PDF](./assets/gstr3b_stills_download.png)

:::

::: details GSTR-3B Report for November 2026 already exists
**Why:** this GSTIN already has a report for that month. **Fix:** open it from the link in the message and click **Regenerate**.
:::

Booked a late bill, or changed a claim period? Open the month's report and click **Regenerate**. India Compliance reads your books again. A month with thousands of invoices takes a while: tick **Enqueue Report** before you generate, and the page reloads once the form is ready.

![Regenerate at the top right of November's GSTR-3B, with Enqueue Report under the year](./assets/gstr3b_stills_regenerate.png)

## Where each figure comes from {#where-each-figure-comes-from}

**Filter By** decides which bills count. **ITC Claim Period**, the default, takes the bills whose [ITC claim period](#itc-claim-period) is the month; **Posting Date** takes the bills posted in it. Sales, and the tax you owe under reverse charge in 3.1(d), always go by posting date.

- **Received an advance?** 3.1(a) adds its GST to your Sales Invoices, less advances you adjusted against invoices.

  ![Row 3.1(a) of November's GSTR-3B: ₹1,60,000 taxable, IGST ₹10,800, CGST ₹9,000 and SGST ₹9,000](./assets/gstr3b_stills_advance.png)

- **Sold to an unregistered buyer, a composition dealer or a UIN holder in another state?** The sale counts in 3.1(a), and 3.2 shows it again by state.

  ![Table 3.2 with a row each for unregistered persons, composition dealers and UIN holders](./assets/gstr3b_stills_unregistered.png)

- **Nil-rated, exempted or non-GST?** A sale with that item tax template lands in 3.1(c) or (e).

  ![Nil-rated and exempted sales row in Table 3.1, with non-GST sales 2 rows below](./assets/gstr3b_stills_nil_sale.png)

  A purchase of such items, or from a composition supplier, lands in Table 5.

  ![Table 5 with a row for composition, exempt and nil-rated purchases and a row for non-GST purchases](./assets/gstr3b_stills_nil_purchase.png)

- **Can't claim ITC on an item?** Items marked **Is Ineligible for Input Tax Credit**, like Resilient Tech's Team Lunch, show their GST in 4(A) and again in 4(B), with your **Reversal Of ITC** journal entries.

  ![Team Lunch item with Is Ineligible for Input Tax Credit ticked on its Tax tab](./assets/gstr3b_stills_ineligible.png)

- **Claiming back a reversal?** Your **Reclaim of ITC Reversal** journal entries land in 4(D)(1).

  ![Journal Entry with Entry Type set to Reclaim of ITC Reversal](./assets/gstr3b_stills_reclaim.png)

- **Place of supply in another state?** The bill lands in 4(D)(2).

  ![Row 4(D)(2) of November's GSTR-3B, for ITC restricted by place of supply rules](./assets/gstr3b_stills_pos.png)

## Check it before you file {#check-before-you-file}

The GST Portal drafts your GSTR-3B too: Table 3.1 from the <Term k="gstr-1">GSTR-1</Term> you filed, and most of Table 4 from your <Term>GSTR-2B</Term>. Put the 2 side by side before you copy a figure across.

- **3.1(a) to (c) match your GSTR-1.** If they don't, an invoice was added, changed or cancelled after you filed it.
- **Table 4 matches GSTR-2B, less the bills you deferred.** Match your bills in the [Purchase Reconciliation Tool](/docs/purchase-reconciliation/reconciling_purchase) and act on them in [IMS](./gst_ims) before you generate, so each claim period is right.
- **Imports of services are yours to add.** They're not in GSTR-2B, so the portal's draft leaves out Cirrusfield's ₹7,200 in both 3.1(d) and 4(A)(2). Enter both figures from your report. You pay the 3.1(d) tax in cash, and the same ₹7,200 comes back as ITC.

  ![Table 4 with IGST ₹7,200 in 4(A)(2) and net ITC of ₹11,700 in 4(C)](./assets/gstr3b_stills_import.png)

- **Changed an IMS action after GSTR-2B came out?** Click **Regenerate 2B** on your GSTR-3B, and the GST Portal rebuilds your GSTR-2B for the month with the new actions.

  ![Regenerate 2B next to Download at the top of November's GSTR-3B](./assets/gstr3b_stills_regenerate_2b.png)

### Trace a figure to its bills {#gstr-3b-details-report}

Open the **GSTR-3B Details** report with the same month and **Filter By** as your GSTR-3B. Pick table 4 or 5 in **Sub Section**, and it lists every bill behind that table, with the row each one lands in. For sales in Table 3.1, check [GSTR-1](./gstr1).

![GSTR-3B Details listing Frappe's and Cirrusfield's bills, with IGST totalling ₹11,700](./assets/gstr3b_details.png)

## ITC claim period {#itc-claim-period}

Each Purchase Invoice, Bill of Entry and ISD Recipient Invoice has an **ITC Claim Period**: the month whose GSTR-3B claims its ITC, written `MMYYYY`. Set it to **Deferred** to keep a bill out of every month until you're ready to claim it. You can change it after you submit the bill.

### How India Compliance sets it {#how-india-compliance-sets-itc-claim-period}

1. **When you save the bill,** it takes the posting month: Frappe's bill, posted 3 Nov 2026, gets `112026`. Change the posting date on a draft and the period follows, unless it's Deferred.

   ![Frappe Technologies' bill with ITC Claim Period 112026 under GST Details on the More Info tab](./assets/gstr3b_stills_claim_period.png)

2. **When the Purchase Reconciliation Tool matches the bill with GSTR-2B,** it takes the later of the posting month and the GSTR-2B month. A November bill that first shows in December's GSTR-2B moves to `122026`.
3. **When you act on the bill in IMS,** it takes the IMS **GSTR-3B Period** if you **Accept**, and goes to Deferred if you pick **Reject** or **Pending**.

India Compliance never moves a bill out of a month you've already filed. In the list of periods, filed months carry a **Filed** badge.

::: details GSTR-3B is filed for Nov 2026.
**Why:** you picked a month whose GSTR-3B is already filed. India Compliance still saves the bill, but that return can't take more ITC. **Fix:** set the next month you'll file, or **Deferred**.
:::

::: details ITC Claim Period '13/2026' must be in MMYYYY format
**Why:** the period is neither a month written `MMYYYY` nor **Deferred**. **Fix:** pick it from the list.
:::

### A supplier who files quarterly {#quarterly-purchase-invoice-with-itc-deferred-to-next-month}

Anand Facility Services cleans Resilient Tech's office and files its GSTR-1 once a quarter. Its November bill, ₹10,000 with CGST ₹900 and SGST ₹900, shows up only in December's GSTR-2B, after Anand files for October to December. Claim the ₹1,800 in November, and you'd be claiming ITC your GSTR-2B doesn't show yet.

1. Book the bill in November and set **ITC Claim Period** to **Deferred**, so November's GSTR-3B leaves it out.

   ![Anand Facility Services' bill with ITC Claim Period set to Deferred](./assets/gstr3b_stills_deferred.png)

2. In January, download December's GSTR-2B and reconcile. The match sets the period to `122026`.
3. Generate December's GSTR-3B, and the ₹1,800 shows in 4(A)(5).

### Reverse charge claimed the next month {#rcm-purchase-invoice-with-itc-claimed-in-a-different-month}

Cirrusfield's ₹7,200 shows twice in November: as tax you owe in 3.1(d), and as ITC in 4(A)(2). Want to claim the ITC only after you've paid the tax? Set the bill's **ITC Claim Period** to `122026` and click **Update**.

![Cirrusfield Cloud's bill with ITC Claim Period changed to 122026, before Update](./assets/gstr3b_stills_rcm.png)

The tax stays with the posting month:

| GSTR-3B for | 3.1(d), tax you owe | 4(A)(2), ITC |
| --- | --- | --- |
| November 2026 | ₹7,200 | Not included |
| December 2026 | Not included | ₹7,200 |

With **Filter By** at **Posting Date**, both stay in November.
