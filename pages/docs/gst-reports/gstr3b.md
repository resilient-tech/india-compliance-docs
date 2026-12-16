---
description: Generate GSTR-3B in ERPNext with India Compliance, check each figure against the GST Portal's draft, and download it to file.

og_title : GSTR-3B - India Compliance App
og_url : https://docs.indiacompliance.app/docs/gst-reports/gstr3b

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "GSTR-3B - India Compliance App"
    description: "Generate GSTR-3B in ERPNext with India Compliance, check each figure against the GST Portal's draft, and download it to file."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/gstr3b"
---

# GSTR-3B

India Compliance fills your GSTR-3B from your books: sales and the <Term k="rcm">reverse charge</Term> you owe in Table 3.1, <Term>ITC</Term> in Table 4. Generate it each month before you file, check it against the GST Portal's draft, then copy the figures across.

::: info Legal basis
Every normal taxpayer files GSTR-3B under Section 39(1) of the CGST Act: by the 20th of the next month, or by the 22nd or 24th after the quarter for quarterly filers ([GST Portal FAQ](https://tutorial.gst.gov.in/userguide/returns/GSTR3B.htm)). Checked 15 Dec 2026.
:::

![Generating Resilient Tech's November GSTR-3B and opening the Download menu](./assets/gstr3b.webm "Resilient Tech's November: ₹1,60,000 of sales in 3.1(a), reverse charge in 3.1(d), and ₹11,700 of ITC in Table 4.")

In November 2026, Resilient Tech billed 2 clients and booked 3 bills. Here's where each one lands:

| November 2026 | Taxable value | GST | In GSTR-3B |
| --- | --- | --- | --- |
| Implementation for Tanvi Agro Foods, Ahmedabad | ₹1,00,000 | CGST ₹9,000, SGST ₹9,000 | 3.1(a) |
| Annual support for Malnad Silkweave, Mysuru | ₹60,000 | IGST ₹10,800 | 3.1(a) |
| Frappe Cloud hosting from Frappe Technologies, Mumbai | ₹25,000 | IGST ₹4,500 | 4(A)(5) |
| Cloud backup from Cirrusfield Cloud, San Francisco, under reverse charge | ₹40,000 | IGST ₹7,200 | 3.1(d) and 4(A)(2) |
| Office housekeeping from Anand Facility Services, Vadodara | ₹10,000 | CGST ₹900, SGST ₹900 | December: [its supplier files quarterly](./itc_claim_period#quarterly-purchase-invoice-with-itc-deferred-to-next-month) |

So 3.1(a) shows ₹1,60,000 with GST of ₹28,800, and net ITC in 4(C) is IGST ₹11,700.

## Generate, check and file {#gstr-3b-report}

::: steps

### Open a new GSTR-3B

In the **GST India** workspace, open **GSTR-3B** and add a new report. India Compliance fills in your company's GSTIN and last month. Filing quarterly? Pick the quarter in **Month or Quarter**.

![New GSTR-3B with Resilient Tech's GSTIN, 2026 and November filled in](./assets/gstr3b_stills_new.png)

### Generate

Click **Generate**, and India Compliance fills the GSTR-3B form from the period's submitted invoices.

![GSTR-3B form for GSTIN 24ABGFR8461H1ZY and period 112026, with Table 3.1 filled from November's invoices](./assets/gstr3b_stills_generated.png)

### Check it against the portal's draft {#check-before-you-file}

The GST Portal drafts Table 3.1 from the <Term k="gstr-1">GSTR-1</Term> you filed, and most of Table 4 from your <Term>GSTR-2B</Term>. Put the 2 side by side.

- **3.1(a) to (c) match your GSTR-1.** If they don't, an invoice was added, changed or cancelled after you filed it.
- **Table 4 matches GSTR-2B, less the bills you deferred.** Match your bills in the [Purchase Reconciliation Tool](/docs/purchase-reconciliation/reconciling_purchase) and act on them in [IMS](./gst_ims) before you generate, so each claim period is right.
- **Imports of services are yours to add.** They're not in GSTR-2B, so the portal's draft leaves out Cirrusfield's ₹7,200 in both 3.1(d) and 4(A)(2). You pay the 3.1(d) tax in cash, and the same ₹7,200 comes back as ITC.

  ![Table 4 with IGST ₹7,200 in 4(A)(2) and net ITC of ₹11,700 in 4(C)](./assets/gstr3b_stills_import.png)

A figure you can't explain? [Trace it to its bills](#gstr-3b-details-report).

### Download {#download}

Pick a format under **Download**. The Excel file is the GST Portal's GSTR-3B offline utility, with your figures in it.

![Download menu on November's GSTR-3B, offering JSON, Excel and PDF](./assets/gstr3b_stills_download.png)

### File on the GST Portal

Open November's GSTR-3B on the GST Portal and copy your figures across where they differ from the draft: for Resilient Tech, Cirrusfield's ₹7,200 in 3.1(d) and 4(A)(2). Then pay what's due and file.

:::

::: check
The portal's GSTR-3B for November shows the same figures as yours: ₹1,60,000 with GST of ₹28,800 in 3.1(a), and net ITC of IGST ₹11,700 in 4(C).
:::

::: details GSTR-3B Report for November 2026 already exists
**Why:** this GSTIN already has a report for that month. **Fix:** open it from the link in the message and click **Regenerate**.
:::

## Change it before you file {#regenerate}

Booked a late bill, or changed a [claim period](./itc_claim_period)? Open the month's report and click **Regenerate**. India Compliance reads your books again. A month with thousands of invoices takes a while: tick **Enqueue Report** before you generate, and the page reloads once the form is ready.

![Regenerate at the top right of November's GSTR-3B, with Enqueue Report under the year](./assets/gstr3b_stills_regenerate.png)

Changed an IMS action after GSTR-2B came out? Click **Regenerate 2B** on your GSTR-3B, and the GST Portal rebuilds your GSTR-2B for the month with the new actions.

![Regenerate 2B next to Download at the top of November's GSTR-3B](./assets/gstr3b_stills_regenerate_2b.png)

## Where each figure comes from {#where-each-figure-comes-from}

**Filter By** counts bills by their [ITC claim period](./itc_claim_period), the default, or their **Posting Date**. Sales, and the tax you owe under reverse charge in 3.1(d), always go by posting date.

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

## Trace a figure to its bills {#gstr-3b-details-report}

Open the **GSTR-3B Details** report with the same month and **Filter By** as your GSTR-3B. Pick table 4 or 5 in **Sub Section**, and it lists every bill behind that table, with the row each one lands in. For sales in Table 3.1, check [GSTR-1](./gstr1).

![GSTR-3B Details listing Frappe's and Cirrusfield's bills, with IGST totalling ₹11,700](./assets/gstr3b_details.png)
