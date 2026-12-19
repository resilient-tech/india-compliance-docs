---
description: Prepare GSTR-3B from your sales and purchases in ERPNext with India Compliance. Check each amount, compare it with the GST Portal, and file it there.

og_title : Prepare and file GSTR-3B - India Compliance App
og_url : https://docs.indiacompliance.app/docs/gst-reports/gstr3b

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Prepare and file GSTR-3B - India Compliance App"
    description: "Prepare GSTR-3B from your sales and purchases in ERPNext with India Compliance. Check each amount, compare it with the GST Portal, and file it there."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/gstr3b"
---

# Prepare and file GSTR-3B {#gstr-3b}

India Compliance prepares your <Term k="gstr-3b">GSTR-3B</Term> from your sales and purchases in ERPNext. You compare it with the GST Portal and file it there.

If you file every month, the due date is the 20th of the next month. If you file every quarter, the due date is the 22nd or 24th of the month after the quarter. It depends on your state.
<small>Source: [Form GSTR-3B FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/GSTR3B.htm)</small>

![GSTR-3B for November generated from the books, with the sales in 3.1(a), the reverse charge in 3.1(d), the ITC in Table 4 and the Download menu](./assets/gstr3b.webm "The example on this page is the GSTR-3B of Resilient Tech for November 2026.")

## Before you begin

- File [GSTR-1](./gstr1) for the period.
- [Match your bills with GSTR-2B](../purchase-reconciliation/reconciling_purchase).
- Accept or reject your bills in [IMS](./gst_ims).

## Generate, check and file {#gstr-3b-report}

:::: steps

### Select the period

Open **GSTR-3B** from the **GST India** workspace and click **Add GSTR 3B Report**. In **Month or Quarter**, select the month to file.

![New GSTR-3B with November selected in Month or Quarter](./assets/gstr3b_stills_new.webp)

- If you file every quarter, select the quarter, for example **Oct - Dec**.
- If you have more than one GSTIN, select the **Company GSTIN** too. Each GSTIN has its own GSTR-3B.

### Generate GSTR-3B

Click **Generate**. India Compliance fills the tables of GSTR-3B from the submitted documents of the period.

![Table 3.1 for November 2026 with ₹1,60,000 in row (a) and ₹45,000 in row (d)](./assets/gstr3b_stills_generated.webp)

If the period has thousands of invoices, tick **Enqueue Report** before you click **Generate**. The page loads again when GSTR-3B is ready.

### Check the amounts

Compare Table 3.1 with your sales, and Table 4 with the <Term>ITC</Term> on your bills.

![Table 4 with IGST ₹8,100 for import of services, ₹4,500 for all other ITC and net ITC of ₹12,600](./assets/gstr3b_stills_import.webp)

::: example
Resilient Tech has 2 invoices and 3 bills in November:

| Document | GSTR-3B row | Taxable value | GST |
| --- | --- | --- | --- |
| Invoice to Tanvi Agro Foods LLP | 3.1(a) | ₹1,00,000 | CGST ₹9,000 + SGST ₹9,000 |
| Invoice to Malnad Silkweave Pvt Ltd | 3.1(a) | ₹60,000 | IGST ₹10,800 |
| Bill from Cirrusfield Cloud Inc in the USA, under <Term k="rcm">reverse charge</Term> | 3.1(d) and 4(A)(2) | ₹45,000 ($500 at ₹90) | IGST ₹8,100 |
| Bill from Frappe Technologies Pvt Ltd | 4(A)(5) | ₹25,000 | IGST ₹4,500 |
| Bill from Anand Facility Services, a supplier that files every quarter | None. Its ITC is [deferred to December](./itc_claim_period#quarterly-purchase-invoice-with-itc-deferred-to-next-month). | ₹10,000 | CGST ₹900 + SGST ₹900 |

The total in 3.1(a) is ₹1,60,000, with GST of ₹28,800. The net ITC in 4(C) is IGST ₹12,600. The reverse charge of ₹8,100 shows in 2 rows: as tax you owe in 3.1(d), and as ITC in 4(A)(2).
:::

If you cannot explain an amount, [find its bills](#gstr-3b-details-report).

### Compare with the GST Portal {#check-before-you-file}

Open the GSTR-3B of the period on the GST Portal. The GST Portal takes your sales from GSTR-1, and most of your ITC from <Term>GSTR-2B</Term>. Compare its amounts with yours:

- If your sales in Table 3.1 are different, you added, changed or cancelled an invoice after you filed GSTR-1. Correct it in GSTR-1A on the GST Portal, and file GSTR-1A. The GST Portal then updates its GSTR-3B.
- If you deferred a bill that is in GSTR-2B, your ITC in Table 4 is lower than on the GST Portal.
- If you import services, the GST Portal does not show them, because they are not in GSTR-2B. For Resilient Tech, the bill from Cirrusfield Cloud Inc is missing in 3.1(d) and 4(A)(2).

<small>Source: [GSTR-1A FAQs](https://tutorial.gst.gov.in/userguide/returns/FAQs_Creation_of_Outward_Supplies_Return_in_GSTR-1A.htm) and [GSTR-2B FAQs](https://tutorial.gst.gov.in/userguide/returns/FAQ_gstr2b.htm), GST Portal</small>

### Download GSTR-3B {#download}

Click **Download**, then click **JSON**, **Excel** or **PDF**. The Excel file is the GSTR-3B offline utility of the GST Portal, with your amounts in it.

![Download menu of the GSTR-3B for November with JSON, Excel and PDF](./assets/gstr3b_stills_download.webp)

### File on the GST Portal

1. In the GSTR-3B on the GST Portal, enter the amounts that are missing or different.

   ::: example
   Resilient Tech enters the bill from Cirrusfield Cloud Inc: ₹45,000 with IGST ₹8,100 in 3.1(d), and IGST ₹8,100 in 4(A)(2).
   :::

2. Pay the tax. You [pay the tax in 3.1(d) in cash](../configuration/reverse_charge#pay).
3. File GSTR-3B.

::::

::: check
The GSTR-3B on the GST Portal has the same amounts as yours.
:::

## If something goes wrong

::: details GSTR-3B Report for November 2026 already exists
**Why:** this GSTIN already has a GSTR-3B for the period.

**Fix:** open it from the link in the message and click **Regenerate**. See [Fix GST returns errors](./troubleshooting#gstr-3b-report-for-november-2026-already-exists).
:::

## Change GSTR-3B before you file {#regenerate}

- If you change an invoice, a bill or an [ITC claim period](./itc_claim_period) after you generate GSTR-3B, open the GSTR-3B of the period. Then click **Regenerate**.
- If you upload an action from IMS after the GST Portal makes your GSTR-2B, click **Regenerate 2B**. The GST Portal makes GSTR-2B for the period again, with the new actions. You need [API access](../purchase-reconciliation/purchase_reconciliation_setup) for this. Then click **Regenerate**.

## Find the row of a document {#where-each-figure-comes-from}

India Compliance counts a bill in its [ITC claim period](./itc_claim_period). To count bills by posting date, select **Posting Date** in **Filter By**. Sales, Journal Entries and the tax in 3.1(d) always use the posting date.

This table shows where you find other documents in GSTR-3B:

| Document | GSTR-3B row |
| --- | --- |
| Export, or sale to an SEZ | 3.1(b) |
| Sale of a nil-rated or exempted item | 3.1(c). On the screen, this row also has the letter (b). |
| Sale of a non-GST item | 3.1(e) |
| Advance from a customer | 3.1(a), less the advances that you adjust against invoices |
| Sale to an unregistered customer, a composition dealer or a UIN holder in another state | 3.1(a), and again in 3.2 for each state |
| Bill of Entry for an [import of goods](../configuration/import_and_bill_of_entry#returns) | 4(A)(1) |
| Purchase of a nil-rated, exempted or non-GST item | Table 5 |
| Purchase from a composition dealer | Table 5 |
| Bill for an item with **Is Ineligible for Input Tax Credit** ticked | 4(A), and again in 4(B) |
| Journal Entry with the entry type **Reversal Of ITC** | 4(B) |
| Journal Entry with the entry type **Reclaim of ITC Reversal** | 4(A)(5), and again in 4(D)(1) |
| Bill with the place of supply in another state | 4(D)(2) |

## Find the bills in an amount {#gstr-3b-details-report}

Open the **GSTR-3B Details** report. Select the same period and **Filter By** as in your GSTR-3B. In **Sub Section**, select the table: 4 or 5. The report shows each bill in that table. For Table 4, **Eligibility for ITC** shows the row of the bill.

![GSTR-3B Details with the bills for ₹4,500 and ₹8,100, and the total IGST of ₹12,600](./assets/gstr3b_details.webp)

For the sales in Table 3.1, check [GSTR-1](./gstr1).
