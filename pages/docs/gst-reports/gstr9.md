---
description: Fill GSTR-9, the GST annual return, from India Compliance reports in ERPNext. Which report to use for each row for FY 2025-26, with credit notes, last year's ITC and reversals.

og_title: Fill GSTR-9 from your reports - India Compliance App
og_url: https://docs.indiacompliance.app/docs/gst-reports/gstr9

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Fill GSTR-9 from your reports - India Compliance App"
    description: "Fill GSTR-9, the GST annual return, from India Compliance reports in ERPNext. Which report to use for each row for FY 2025-26, with credit notes, last year's ITC and reversals."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/gstr9"
---

# Fill GSTR-9 from your reports

India Compliance does not generate GSTR-9, but its reports have the amounts. Keep this page open next to the form. It tells you which report to use for each row.

GSTR-9 for FY 2025-26 is due by 31 December 2026. File one for each GSTIN. If your turnover for the year, across all your GSTINs, is up to ₹2 crore, you do not need to file it.
<small>Source: [GSTR-9 FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/FAQs_gstr9.htm) and [Notification 15/2025-Central Tax, CBIC](https://taxinformation.cbic.gov.in/view-pdf/1010465/ENG/Notifications)</small>

## Set the filters in each report {#filters}

- Enter the dates 01-04-2025 to 31-03-2026.
- In **Company GSTIN**, select one GSTIN.
- If the report has **Filter By**, select **ITC Claim Period**. The report then counts each bill in the month you [claimed its ITC](./itc_claim_period) in GSTR-3B.

If you use version 15, open **GST Sales Register Beta** and **GST Purchase Register Beta**. The registers without Beta in the name do not have an **Overview**.

The pictures on this page show the reports of Resilient Tech for 2026-27.

## Fill tables 4 and 5 from the GST Sales Register {#tables-4-and-5}

The GST Portal fills in these tables from your GSTR-1 and GSTR-3B. Compare them with your books.

Open the [GST Sales Register](./miscellaneous_reports#gst-sales-register-report). In **Summary By**, select **Overview**.

![GST Sales Register for a full year, with one row for each type of sale](./assets/gstr9_sales_register_overview.webp)

| GSTR-9 | Row in the report |
| --- | --- |
| 4A | **B2C (Large)** and **B2C (Others)**, after the [**B2CL** notes](#notes) |
| 4B | **B2B Regular** |
| 4C | **Export With Payment of Tax** |
| 4D | **SEZ With Payment of Tax** |
| 4E | **Deemed Exports** |
| 5A | **Export Without Payment of Tax** |
| 5B | **SEZ Without Payment of Tax** |
| 5C | **B2B Reverse Charge** |
| 5C1 | **Liable to pay tax u/s 9(5)**, for sales where the e-commerce operator pays the tax |

For 4K, 4L, 5J and 5K, use the amendments in your [GSTR-1s](./gstr1).

### 4F: advances without an invoice {#advances}

1. Open **GST Advance Detail**. Tick **Show For Period** and **Show Summary**, then enter the dates.
2. Ignore the rows with no amount in **GST Paid**. You received those advances before 1 April 2025.
3. Subtract **GST Allocated** from **GST Paid**. This is the tax for 4F.
4. Divide this tax by the GST rate. This is the taxable value for 4F.

![GST Advance Detail for a full year: an advance from Malnad Silkweave with GST Paid ₹18,000 and GST Allocated ₹9,000](./assets/gstr9_advance_detail.webp)

::: example
In the picture, the tax is ₹18,000 - ₹9,000 = ₹9,000. At 18%, the taxable value is ₹50,000.
:::

Do not use **Paid Amount** for the taxable value, because it can include the GST.

This report has no GSTIN filter. If your company has more than one GSTIN, open each Payment Entry to find the GSTIN of the advance.

### 4G, 5D, 5E and 5F: reverse charge and exempt sales {#reverse-charge}

Open **GST Tax Rate-wise Summary**. Run it once for each **Voucher Type** in this table.

| GSTR-9 | Voucher Type | Row in the report |
| --- | --- | --- |
| 4G | **Purchase Reverse Charge** | **Total** |
| 5D | **Sales Invoice** | **Exempted** |
| 5E | **Sales Invoice** | **Nil-Rated** |
| 5F | **Sales Invoice** | **Non-GST** |

![GST Tax Rate-wise Summary with Purchase Reverse Charge selected: a total of ₹40,000 with IGST ₹7,200](./assets/gstr9_reverse_charge.webp)

4G includes the services that you import. The amounts for 5D, 5E and 5F are after credit and debit notes. GSTR-9 accepts this.

### 4I, 4J, 5H and 5I: credit and debit notes {#notes}

1. Open the GST Sales Register again. In **Summary By**, select **Summary by Item**.
2. In **Invoice Category**, select **Credit/Debit Notes (Registered)**.
3. For each note, use the first line that matches in the table below. **Invoice Type** is near the right end of the report. If the report has no **Is Reverse Charge** column, skip the first line.
4. In **Invoice Category**, select **Credit/Debit Notes (Unregistered)** and do step 3 again. This category has the notes on exports and on large B2C sales.

![GST Sales Register by item, with a credit note whose Invoice Type is Regular B2B](./assets/gstr9_note_type.webp)

| In the report | Credit note | Debit note |
| --- | --- | --- |
| **Is Reverse Charge** is ticked | 5H | 5I |
| **Invoice Type** is **SEZ supplies without payment** or **EXPWOP** | 5H | 5I |
| **Invoice Type** is **Regular B2B**, **SEZ supplies with payment**, **Deemed Exp** or **EXPWP** | 4I | 4J |
| **Invoice Type** is **B2CL** | Subtract it from 4A | Add it to 4A |

Enter credit notes in 4I and 5H without the minus sign. **B2C (Others)** already includes the notes on smaller B2C sales.

## Fill table 6 from Summary of ITC Availed {#table-6}

The GST Portal fills in 6A with the <Term>ITC</Term> that you claimed in GSTR-3B. Compare it with your books first.

Open the [GST Purchase Register](./miscellaneous_reports#gst-purchase-register-report). In **Summary By**, select **Overview**. If **ITC Available** is different from 6A, find the bill or the claim period that changed after you filed GSTR-3B.

![Overview of the GST Purchase Register for a full year, with ITC Available, ITC Reversed and Ineligible ITC](./assets/gstr9_purchase_register_overview.webp)

### 6B to 6G: ITC on this year's bills {#this-years-itc}

Open **Summary of ITC Availed**. Enter row A in 6B, row B in 6C, and so on, to row F in 6G.

![Summary of ITC Availed with rows A to F, and row A split into inputs, capital goods and input services](./assets/gstr9_summary_of_itc_availed.webp)

Enter **Capital Goods** separately. In 6B to 6D, you can add **Input Services** to **Inputs**.

The report uses **Is Fixed Asset** on the item to find capital goods, and an HSN/SAC code that starts with 99 to find services.

### 6B to 6D: ITC restricted by place of supply {#place-of-supply}

If you stay at a hotel in another state, you cannot claim its CGST and SGST. GSTR-3B leaves out this ITC, but Summary of ITC Availed includes it.

In the **Overview** of the GST Purchase Register, find **ITC restricted due to PoS rules**. Subtract this tax from 6B. If the bill is under <Term k="rcm">reverse charge</Term>, subtract it from 6C or 6D.

### 6A1: ITC on last year's bills {#last-years-itc}

If you claimed the ITC on a March 2025 bill in April 2025, 6A includes it. Enter this ITC in 6A1, and subtract it from 6B to 6G.

1. In the GST Purchase Register, select **Summary by Invoice** in **Summary By**. Each group starts with its oldest bill.
2. Find the bills with a **Posting Date** before 1 April 2025.
3. Find the bills that you posted late. In the Purchase Invoice list, filter for your **Company GSTIN**, a **Posting Date** from April to October 2025 and a **Supplier Invoice Date** before 1 April 2025. If these bills are in the report, include them too.

![GST Purchase Register by invoice, with the oldest bill first](./assets/gstr9_by_invoice.webp)

A bill with blocked ITC shows 2 times: in its ITC group, such as **All Other ITC**, and as a reversal. Count it only in its ITC group.

If a bill is under reverse charge, use only its **Posting Date**. You pay this tax for the month of the **Posting Date**, and the year you pay it decides the row. For example, if you post a March 2025 bill in April 2025, it stays in 4G, and in 6C, 6D or 6F.

### 6H: ITC you reversed and claimed again {#reclaimed}

In the **Overview** of the GST Purchase Register, find **Reclaim of ITC Reversal**. Enter this ITC in 6H.

If you reversed the ITC in an earlier year, the reason decides the row:

- If you did not pay the supplier in 180 days, or the supplier did not file GSTR-3B, enter it in 6H.
- For any other reason, enter it in 6A1.

<small>Source: [FAQ on GSTR-9 and GSTR-9C for FY 2024-25, GSTN](https://tutorial.gst.gov.in/downloads/news/combined_faq_on_gstr_9_and_9c_17122025.pdf)</small>

::: check
6J shows 0. The total of 6B to 6H is the same as 6A2.
:::

## Fill table 7 from the GST Purchase Register {#table-7}

Table 7 is for the ITC of 2025-26 that you reversed. Leave out the reversals of last year's ITC.

1. In **Summary By**, select **Summary by Invoice**.
2. In **Invoice Sub Category**, select **As per rules 42 & 43 of CGST Rules and section 17(5)** and **Others**.
3. If the **Voucher Type** is Purchase Invoice, Bill of Entry or ISD Recipient Invoice, add its tax to 7E. This is blocked ITC.
4. If the **Voucher Type** is Journal Entry, open it. Find the reason for the reversal in this table.

| GSTR-9 | Why you reversed the ITC |
| --- | --- |
| 7A | You did not pay the bill in 180 days (Rule 37) |
| 7A1 | The supplier did not file GSTR-3B (Rule 37A) |
| 7A2 | You are a bank that claims 50% of its ITC (Rule 38) |
| 7B | An <Term>ISD</Term> took credit back (Rule 39) |
| 7C | You used inputs or services for exempt sales (Rule 42) |
| 7D | You used capital goods for exempt sales (Rule 43) |
| 7H | Any other reason |

## Fill 8C, 8H1, 12 and 13 from next year's ITC {#after-march}

These rows are for the ITC of 2025-26 that you claimed or reversed after 31 March 2026. The last GSTR-3B that counts is the one for October 2026, if you filed it by 30 November 2026.
<small>Source: [Notification 13/2025-Central Tax, CBIC](https://taxinformation.cbic.gov.in/view-pdf/1010462/ENG/Notifications) and [FAQ on GSTR-9 and GSTR-9C for FY 2024-25, GSTN](https://tutorial.gst.gov.in/downloads/news/combined_faq_on_gstr_9_and_9c_17122025.pdf)</small>

1. In the GST Purchase Register, enter the dates 01-04-2026 to 31-10-2026.
2. In **Summary By**, select **Summary by Invoice**.
3. Find the bills with a **Posting Date** up to 31 March 2026, and the Journal Entries for the ITC of 2025-26.
4. Find the bills that you posted late, [as you did for 6A1](#last-years-itc). Use a **Posting Date** from April to October 2026 and a **Supplier Invoice Date** before 1 April 2026.
5. Add the tax of each one to the rows in this table.

| Invoice Sub Category | GSTR-9 |
| --- | --- |
| **All Other ITC**, without the Journal Entries | 8C and 13 |
| **Import Of Goods** | 8H1 and 13 |
| **ITC on Reverse Charge** and **Import Of Service**, only if posted by 31 March 2026 | 13 |
| **Input Service Distributor** | 13 |
| **Reclaim of ITC Reversal** | 13 |
| **As per rules 42 & 43 of CGST Rules and section 17(5)** and **Others** | 12 |

A Journal Entry that claims ITC again shows 2 times: in **All Other ITC** and in **Reclaim of ITC Reversal**. Count it only in **Reclaim of ITC Reversal**.

If you reversed the ITC for an unpaid bill, or because the supplier did not file GSTR-3B, leave the reclaim out of 13. It goes in 6H of next year's GSTR-9.

## Fill 8E, 8F and 8G {#table-8}

The GST Portal fills in 8A from your <Term>GSTR-2B</Term>, 8B from 6B and 8H from 6E.

- **8E and 8F:** 8D is the difference between your GSTR-2B and the ITC that you claimed. Use the [Purchase Reconciliation Tool](../purchase-reconciliation/reconciling_purchase) to find the bills behind it. Enter the ITC that you did not claim in 8E. Enter the ITC that you cannot claim in 8F.
- **8G:** Open **Bill of Entry Summary** and use the total of the IGST column. This report has no GSTIN filter. If your company has more than one GSTIN, open each Bill of Entry to find its GSTIN.

## Compare table 9, then fill tables 10 and 11 {#tables-9-to-11}

The GST Portal fills in table 9 from your GSTR-3Bs. Compare it with your books in [GST Balance](./miscellaneous_reports#gst-balance-report).

For tables 10 and 11, use your [GSTR-1s](./gstr1) for April to October 2026. If you added a sale of 2025-26 or increased its value, enter it in 10. If you decreased its value, enter it in 11.

## Fill tables 17 and 18 from the HSN reports {#hsn-wise-summary-of-outward-and-inward-supplies}

**Table 17:** Open **HSN-wise-summary of outward supplies**. If your turnover in 2024-25 was up to ₹5 crore, only the B2B sales are compulsory. Tick **Bifurcate HSN Summary** and use the B2B rows.

**Table 18 (optional):** Update India Compliance to version 15.33.2, 16.11.2 or later. Earlier versions count a bill with blocked ITC 2 times. Then open **HSN-wise-summary of inward supplies**.

If **UQC** is **NA**, the row is a service. GSTR-9 does not accept **NA**. Select **OTH-Others** in the form, and enter 0 as the quantity.

![HSN-wise-summary of inward supplies for a full year, with NA as the UQC of a service](./assets/gstr9_hsn_inward.webp)

## Fill the other rows {#other-rows}

- India Compliance has no report for 4G1, 6K to 6M, and 14. 4G1 is only for e-commerce operators.
- For FY 2025-26, you can skip 15 and 16.
- The GST Portal calculates the totals, and the late fee in 19.

<small>Source: GSTR-9 for FY 2025-26, in Notifications [13/2025](https://taxinformation.cbic.gov.in/view-pdf/1010462/ENG/Notifications) and [05/2026-Central Tax](https://taxinformation.cbic.gov.in/view-pdf/1010782/ENG/Notifications)</small>

## If your turnover is above ₹5 crore, fill GSTR-9C {#gst-account-wise-summary}

You file GSTR-9C with GSTR-9.
<small>Source: [Circular 246/03/2025-GST, CBIC](https://cbic-gst.gov.in/pdf/cir-cgst-246-03-2025.pdf)</small>

- **Table 9:** Use GST Tax Rate-wise Summary for the amounts at each rate.
- **Table 14:** Open **GST Account-wise Summary**. In **Voucher Type**, select **Purchase**. This table is optional for FY 2025-26.
