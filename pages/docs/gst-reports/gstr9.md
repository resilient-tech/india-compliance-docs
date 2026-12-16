---
description: Fill GSTR-9, the GST annual return, from India Compliance reports in ERPNext. Which report fills each table, what to pick in it, and how to handle notes, last year's ITC and reversals.

og_title: GSTR-9 annual return - India Compliance App
og_url: https://docs.indiacompliance.app/docs/gst-reports/gstr9

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "GSTR-9 annual return - India Compliance App"
    description: "Fill GSTR-9, the GST annual return, from India Compliance reports in ERPNext. Which report fills each table, what to pick in it, and how to handle notes, last year's ITC and reversals."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/gst-reports/gstr9"
---

# GSTR-9 annual return

India Compliance doesn't generate GSTR-9, but its reports hold the figures. Keep this page open beside the form: the table below tells you which report fills each row, and what to pick in it.

GSTR-9 for FY 2025-26 is due by 31 December 2026.

::: info Legal basis
Section 44 of the CGST Act and Rule 80 of the CGST Rules: every normal taxpayer files GSTR-9 for each GSTIN by 31 December after the year ends ([GST Portal FAQ](https://tutorial.gst.gov.in/userguide/returns/FAQs_gstr9.htm)). You're exempt if your turnover for the year, across all your GSTINs, is up to ₹2 crore ([Notification 15/2025-Central Tax](https://taxinformation.cbic.gov.in/view-pdf/1010465/ENG/Notifications)). Table numbers follow the form for FY 2025-26, with the changes in Notifications [13/2025](https://taxinformation.cbic.gov.in/view-pdf/1010462/ENG/Notifications) and [05/2026](https://tutorial.gst.gov.in/einvoice/files/Notification_No._05_2026.pdf). Where the form leaves a case open, this page follows [GSTN's FAQ](https://tutorial.gst.gov.in/downloads/news/combined_faq_on_gstr_9_and_9c_17122025.pdf). Checked 16 Dec 2026.
:::

## Which report fills each table {#which-report-fills-which-table}

| Row | What goes in it | Report, and what to pick in it |
| --- | --- | --- |
| 4A | Sales to unregistered buyers, less their notes | GST Sales Register: **B2C (Large)** and **B2C (Others)**, [less B2CL notes](#notes) |
| 4B | Sales to registered buyers | GST Sales Register: **B2B Regular** |
| 4C | Exports with tax | GST Sales Register: **Export With Payment of Tax** |
| 4D | SEZ sales with tax | GST Sales Register: **SEZ With Payment of Tax** |
| 4E | Deemed exports | GST Sales Register: **Deemed Exports** |
| 4F | Advances you paid tax on, not invoiced by 31 March | GST Advance Detail: [GST not yet adjusted](#advances) |
| 4G | Purchases under reverse charge | GST Tax Rate-wise Summary: [**Purchase Reverse Charge**](#reverse-charge) |
| 4I, 4J | Credit and debit notes on 4B to 4E | GST Sales Register: [split them by sale](#notes) |
| 4K, 4L | Amendments to 4B to 4E | Your [GSTR-1s](./gstr1) |
| 5A | Exports without tax | GST Sales Register: **Export Without Payment of Tax** |
| 5B | SEZ sales without tax | GST Sales Register: **SEZ Without Payment of Tax** |
| 5C | Sales where the buyer pays the tax | GST Sales Register: **B2B Reverse Charge** |
| 5C1 | Sales where the e-commerce operator pays the tax | GST Sales Register: **Liable to pay tax u/s 9(5)** |
| 5D, 5E, 5F | Exempted, nil-rated and non-GST sales | GST Tax Rate-wise Summary: [**Sales Invoice**](#exempt-sales) |
| 5H, 5I | Credit and debit notes on 5A to 5C | GST Sales Register: [split them by sale](#notes) |
| 5J, 5K | Amendments to 5A and 5B | Your GSTR-1s |
| 6A1 | ITC on last year's bills, claimed this year | GST Purchase Register: [bills from before 1 April 2025](#last-years-itc) |
| 6B to 6G | ITC on this year's bills | Summary of ITC Availed: [rows A to F](#table-6) |
| 6H | ITC you reversed, then reclaimed | GST Purchase Register: [**Reclaim of ITC Reversal**](#reclaimed) |
| 7A to 7H | ITC you reversed | GST Purchase Register: [split by reason](#table-7) |
| 8C | This year's ITC, first claimed after 31 March | GST Purchase Register: [April to October 2026](#after-march) |
| 8E, 8F | ITC you didn't claim, and ITC you can't | [Purchase Reconciliation Tool](#table-8) |
| 8G | IGST paid on imported goods | Bill of Entry Summary: [the IGST column](#table-8) |
| 8H1 | ITC on this year's imports, claimed after 31 March | GST Purchase Register: [April to October 2026](#after-march) |
| 10, 11 | This year's sales, added or reduced after 31 March | [GSTR-1s for April to October 2026](#tables-9-to-11) |
| 12, 13 | This year's ITC, reversed or claimed after 31 March | GST Purchase Register: [April to October 2026](#after-march) |
| 17 | Sales by HSN code | [HSN-wise-summary of outward supplies](#hsn-wise-summary-of-outward-and-inward-supplies) |
| 18, optional | Purchases by HSN code | [HSN-wise-summary of inward supplies](#hsn-wise-summary-of-outward-and-inward-supplies) |

The GST Portal fills in tables 4, 5, 6A, 8A and 9 from your GSTR-1s, GSTR-3Bs and GSTR-2Bs. Check those against the reports, and enter the rest. It also works out the totals, and the late fee in 19 if you file after the due date.

No report covers 4G1 (for e-commerce operators), 6K to 6M, 14, 15 and 16. You can skip 15 and 16 for FY 2025-26.

## Set every report the same way {#filters}

- **Dates:** the full year, 01-04-2025 to 31-03-2026.
- **Company GSTIN:** one at a time, since you file one GSTR-9 for each.
- **Filter By:** ITC Claim Period, where a report has it. Your bills then count in the months you [claimed them](./itc_claim_period) in GSTR-3B.

On version 15, open **GST Sales Register Beta** and **GST Purchase Register Beta**: the registers without Beta in their name have no Overview.

The pictures below show demo companies' 2026-27.

## Tables 4 and 5: your sales {#tables-4-and-5}

![GST Sales Register for a full year by GSTR-1 category, with B2B Regular at ₹17,76,050 and a total of ₹24,84,550](./assets/gstr9_sales_register_overview.png "Each row goes in one place in table 4 or 5.")

Open the [GST Sales Register](./miscellaneous_reports#gst-sales-register-report) and set **Summary By** to **Overview**. Here, the ₹17,76,050 of B2B sales goes in 4B, the ₹1,80,000 SEZ sale in 4D, and the ₹2,20,000 export without tax in 5A.

### 4F: advances {#advances}

![GST Advance Detail for a full year with Show Summary ticked: Malnad Silkweave's advance, with GST Paid ₹18,000 and GST Allocated ₹9,000](./assets/gstr9_advance_detail.png "₹9,000 of this GST isn't on an invoice yet, so it goes in 4F.")

In GST Advance Detail, tick **Show For Period** to get the **From Date**, and **Show Summary** for one row per advance. Skip rows with no **GST Paid**: those advances came in before April. For the rest, the tax in 4F is **GST Paid** less **GST Allocated**. For the taxable value, divide that tax by the GST rate: here, ₹9,000 at 18% is ₹50,000. Don't work it out from **Paid Amount**, which can include the GST, as it does here.

This report has no GSTIN filter. If your company has more than one, open each Payment Entry to see whose advance it is.

### 4G: purchases under reverse charge {#reverse-charge}

![GST Tax Rate-wise Summary of purchases under reverse charge: ₹40,000 at 18%, with IGST ₹7,200](./assets/gstr9_reverse_charge.png "The total goes in 4G: ₹40,000, with IGST ₹7,200.")

4G sits with your sales because you pay this tax yourself. In GST Tax Rate-wise Summary, set **Voucher Type** to **Purchase Reverse Charge**. Services you import count too: the ₹40,000 here is Resilient Tech's cloud backup, billed from San Francisco.

### 4I, 4J, 5H, 5I: credit and debit notes {#notes}

![GST Sales Register by item, with a Credit/Debit Notes (Registered) row whose Invoice Type is Regular B2B](./assets/gstr9_note_type.png "This credit note was for a B2B sale, so it goes in 4I, with IGST ₹3,600.")

Where a note goes depends on the sale behind it. Set **Summary By** to **Summary by Item**, pick **Credit/Debit Notes (Registered)** in **Invoice Category**, and read **Invoice Type**. Then do the same for **Credit/Debit Notes (Unregistered)**, which holds exports and large B2C sales. Enter a credit note without its minus sign.

1. **Regular B2B**, **SEZ supplies with payment**, **Deemed Exp** or **EXPWP**: 4I for a credit note, 4J for a debit note.
2. **SEZ supplies without payment**, **EXPWOP**, or any note with **Is Reverse Charge** ticked: 5H for a credit note, 5I for a debit note. The form also lets you net these off 5A to 5C.
3. **B2CL**: take a credit note off 4A, and add a debit note to it. Notes on your smaller B2C sales are already netted in **B2C (Others)**.

### 5D, 5E, 5F: exempted, nil-rated and non-GST sales {#exempt-sales}

![GST Tax Rate-wise Summary of sales with 18%, Zero-Rated and Exempted rows, totalling ₹24,84,550](./assets/gstr9_tax_rate_wise_summary.png "The ₹45,000 of exempted sales goes in 5D.")

The GST Sales Register puts all 3 in one row. The report you used for 4G splits them, with **Voucher Type** set to **Sales Invoice**: **Exempted** goes in 5D, **Nil-Rated** in 5E and **Non-GST** in 5F. They're already net of their notes, which the form allows.

## Table 6: ITC you claimed {#table-6}

![Summary of ITC Availed with rows A to F, each split into inputs, capital goods and input services](./assets/gstr9_summary_of_itc_availed.png "Row A goes in 6B, row B in 6C, and so on to row F in 6G.")

Start by comparing 6A with **ITC Available** in the [GST Purchase Register](./miscellaneous_reports#gst-purchase-register-report). 6A is what you claimed in GSTR-3B, so a gap means a bill or its claim period changed after you filed.

Summary of ITC Availed has GSTR-9's own rows, one letter behind. It reads the split from your items: **Is Fixed Asset** makes it capital goods, a code starting with 99 makes it an input service, and the rest are inputs. Capital goods need their own line in the form. In 6B to 6D, you can enter input services with inputs.

Stayed at a hotel in another state? You can't claim that CGST and SGST, and your GSTR-3B doesn't, but this report counts it. Open the GST Purchase Register's **Overview** and take the tax in **ITC restricted due to PoS rules** off 6B, or off 6C or 6D if the bill is under reverse charge.

### 6A1: last year's ITC {#last-years-itc}

![GST Purchase Register by invoice, with each bill's Posting Date, oldest first](./assets/gstr9_by_invoice.png "The oldest bill here is from May, so this company has nothing to take out.")

A March 2025 bill you claimed in April 2025 is in this year's GSTR-3B, so it's in 6A. Its ITC belongs to last year, so it goes in 6A1 and comes off 6B to 6G.

Find these bills in the GST Purchase Register, with **Summary By** set to **Summary by Invoice**. The oldest come first in each group. Count a bill once, under its ITC group such as **All Other ITC**: one with blocked ITC shows again as a reversal. Check the bills posted in April to October 2025 as well: if **Supplier Invoice Date** on the Purchase Invoice is before 1 April 2025, it's last year's too.

For reverse charge, including services you import, go by **Posting Date** alone. The year you pay that tax decides, and India Compliance puts it in the month you post the bill. So a March 2025 bill posted in April 2025 stays in this year's 4G and in 6C, 6D or 6F.

### 6H: ITC you reclaimed {#reclaimed}

ITC you reversed and claimed back in the year goes in 6H: the **Reclaim of ITC Reversal** row of the GST Purchase Register. A reclaim of ITC you reversed in an earlier year goes in 6H only if you reversed it under Rule 37 or 37A, for a bill you hadn't paid or a supplier who hadn't filed GSTR-3B. Any other goes in 6A1.

::: check
6J shows 0: rows 6B to 6H add up to the year's ITC in 6A2.
:::

## Table 7: ITC you reversed {#table-7}

![GST Purchase Register overview with ITC Available, ITC Reversed at CGST and SGST ₹4,650 each, and Net ITC Available](./assets/gstr9_purchase_register_overview.png "₹4,650 each of CGST and SGST to split between 7C, 7D and 7E.")

The report has 2 rows for reversals, and GSTR-9 wants one for each reason. Set **Summary By** to **Summary by Invoice** and go by **Voucher Type**.

![GST Purchase Register by invoice, filtered to reversals under Rules 42 and 43 and Section 17(5), showing a Purchase Invoice](./assets/gstr9_reversal.png "This one is a Purchase Invoice, so its tax goes in 7E.")

A Purchase Invoice, Bill of Entry or ISD Recipient Invoice goes in 7E: ITC that Section 17(5) blocks. For a Journal Entry, open it and go by its reason:

| Why you reversed it | Row |
| --- | --- |
| You hadn't paid the bill in 180 days (Rule 37) | 7A |
| The supplier didn't file GSTR-3B (Rule 37A) | 7A1 |
| You're a bank that claims 50% (Rule 38) | 7A2 |
| An ISD took credit back (Rule 39) | 7B |
| Inputs or services used for exempt sales (Rule 42) | 7C |
| Capital goods used for exempt sales (Rule 43) | 7D |
| Any other reason | 7H |

Leave out reversals of last year's ITC: table 7 takes this year's only.

## Tables 8C, 8H1, 12 and 13: ITC after 31 March {#after-march}

Some of this year's ITC reached your GSTR-3B only in the next year. Run the GST Purchase Register once more, with **Summary by Invoice** and the dates 01-04-2026 to 31-10-2026. October's is the last GSTR-3B that counts, filed by 30 November.

Take only what belongs to 2025-26: bills posted by 31 March 2026, bills whose **Supplier Invoice Date** is by then, and Journal Entries for either.

| Invoice Sub Category | Goes in |
| --- | --- |
| **All Other ITC**, without its Journal Entries | 8C and 13 |
| **Import Of Goods** | 8H1 and 13 |
| **ITC on Reverse Charge**, **Import Of Service** | 13, only if posted by 31 March 2026 |
| **Input Service Distributor** | 13 |
| **As per rules 42 & 43 of CGST Rules and section 17(5)**, **Others** | 12 |
| **Reclaim of ITC Reversal** | 13, except under Rule 37 or 37A: that waits for next year's 6H |

Those Journal Entries are your reclaims. They show again under **Reclaim of ITC Reversal**, so count them there.

## The rest of table 8 {#table-8}

![Bill of Entry Summary for a full year, with Input Tax IGST totalling ₹16,200](./assets/gstr9_bill_of_entry.png "IGST paid on imports, for 8G: ₹16,200.")

For 8G, run Bill of Entry Summary for 2025-26 and take the IGST column. It covers every GSTIN of your company: if you have more than one, open each Bill of Entry to see whose it is. The portal fills in 8B from 6B, and 8H from 6E.

8D is the gap between your GSTR-2B and what you claimed. The [Purchase Reconciliation Tool](/docs/purchase-reconciliation/reconciling_purchase) shows the bills behind it: enter what you didn't claim in 8E, and what you can't claim in 8F.

## Tables 9 to 11: tax paid, and changes after 31 March {#tables-9-to-11}

Table 9 comes from your GSTR-3Bs. Compare it with your books in [GST Balance](./miscellaneous_reports#gst-balance-report). For 10 and 11, use your [GSTR-1s](./gstr1) for April to October 2026: sales of 2025-26 you added or raised go in 10, and those you reduced go in 11.

## Tables 17 and 18: HSN summary {#hsn-wise-summary-of-outward-and-inward-supplies}

![HSN-wise summary of outward supplies with 11 rows by HSN code and rate, totalling ₹24,84,550](./assets/gstr9_hsn_outward.png "The total matches the GST Sales Register: ₹24,84,550.")

HSN-wise-summary of outward supplies has table 17's rows, by code and rate. If last year's turnover was up to ₹5 crore, only B2B sales are compulsory here: tick **Bifurcate HSN Summary** and take the B2B rows.

![HSN-wise summary of inward supplies, with UQC as NA for services and NOS for goods](./assets/gstr9_hsn_inward.png "Change NA to OTH-Others in the form.")

HSN-wise-summary of inward supplies does the same for table 18. In both tables, the form doesn't accept **NA** as the unit for a service: pick **OTH-Others**, with 0 as the quantity.

Update India Compliance before you use this one. Before versions 15.33.2 and 16.11.2, it counted a bill with blocked ITC twice.

## If you file GSTR-9C too {#gst-account-wise-summary}

![GST Account-wise Summary of purchases with total ITC of ₹6,55,680 and eligible ITC of ₹6,53,580](./assets/gstr9_account_wise_summary.png "Each expense account with its ITC, as table 14 asks.")

With turnover above ₹5 crore, you file GSTR-9C along with GSTR-9 ([Circular 246/03/2025-GST](https://cbic-gst.gov.in/pdf/cir-cgst-246-03-2025.pdf)). GST Tax Rate-wise Summary gives the rate-wise figures for its table 9. GST Account-wise Summary, with **Voucher Type** set to **Purchase**, gives table 14, which is optional for FY 2025-26.
