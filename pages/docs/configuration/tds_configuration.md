---
description: Set up TDS in ERPNext with India Compliance. Pick a supplier's Tax Withholding Category, book their bills, and TDS is deducted from the bill that crosses the threshold.

og_title : Deduct TDS on purchases - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/tds_configuration

changes:
  - v: 16
    text: Tax Withholding Entries on a Purchase Invoice list each bill its TDS covers, with the amount.

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Deduct TDS on purchases - India Compliance Documentation"
    description: "Set up TDS in ERPNext with India Compliance. Pick a supplier's Tax Withholding Category, book their bills, and TDS is deducted from the bill that crosses the threshold."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/tds_configuration"
---

# Deduct TDS on purchases

Tell India Compliance which kind of payment a supplier gets, and it deducts the right TDS on their bills, starting with the one that crosses the threshold. The sections, rates and thresholds for the year are already in.

You set this up once for each supplier you deduct TDS from.

::: info Legal basis
Section 393(1) of the [Income Tax Act 2025](https://egazette.gov.in/WriteReadData/2025/265620.pdf), in force from 1 Apr 2026. Companies, firms (LLPs included), trusts, societies and government bodies deduct TDS when they credit or pay a resident contractor, whichever comes first. So does an individual or HUF whose turnover last year was over ₹1 crore, or ₹50 lakh in a profession. Table Sl. No. 6(i) sets 1% for an individual or HUF and 2% for anyone else, once a single sum is over ₹30,000 or the year's total is over ₹1,00,000. Checked 16 Dec 2026.
:::

![Booking Chirag's ₹95,000 bill, and TDS of ₹1,200 filling in on save](./assets/tds_configuration.webm "Chirag's bills reach ₹1,20,000 this year, so TDS covers both of them.")

In August 2026, Chirag Chauhan wires Resilient Tech's new office. He's an individual contractor, so his TDS is 1%. It starts once a single bill reaches ₹30,000, or his bills for the year reach ₹1,00,000. The Act starts only above these limits, so on a bill of exactly ₹30,000 you'll see TDS it doesn't ask for.

| Chirag's bill | Amount | Billed this year | TDS |
| --- | --- | --- | --- |
| 3 Aug 2026 | ₹25,000 | ₹25,000 | None, [under both limits](#below-the-threshold) |
| 17 Aug 2026 | ₹95,000 | ₹1,20,000 | [₹1,200](#tds-in-a-purchase-invoice), 1% of both bills |

## Set up the supplier {#apply-tds-to-a-supplier}

::: steps

### Find their category {#tax-withholding-categories}

A **Tax Withholding Category** is named after the payment and who gets it. Chirag's is **Payment to Contractors (Individual / HUF) - Individual**.

![Contractor category for individuals with section 393(1), a rate of 1 and thresholds of ₹1,00,000 and ₹30,000](./assets/tds_configuration_stills_category.png)

- **The contractor is a company or a firm?** Use **Payment to Contractors (Others) - Company**, at 2%.
- **They haven't given you a PAN?** Use the **No PAN / Invalid PAN** category for the same payment, at 20%.
- **Your site has older ones, such as TDS - 194C - Individual?** Keep using them. India Compliance has added the new section and this year's rates.

### Set it on the supplier

On Chirag's Supplier, fill in **PAN** and **Tax Withholding Category**. The threshold is counted by PAN, so 2 suppliers with the same PAN share one.

![Chirag's Supplier with PAN AQTPC8950E and the contractor category for individuals](./assets/tds_configuration_stills_supplier.png)

:::

## When a bill stays under the threshold {#below-the-threshold}

Pick Chirag on a new **Purchase Invoice**, and **Consider for Tax Withholding** (**Apply Tax Withholding Amount** before version 16) is ticked for you.

![Chirag's bill of 3 Aug 2026 with Consider for Tax Withholding ticked](./assets/tds_configuration_stills_tick.png)

Enter the 1st bill, ₹25,000, and save. There's no TDS yet, so you owe him all of it.

![Chirag's ₹25,000 bill with no taxes and a grand total of ₹25,000](./assets/tds_configuration_stills_below_threshold.png)

Leave the box ticked all the same. It's how this bill counts towards his ₹1,00,000.

## When a bill crosses the threshold {#tds-in-a-purchase-invoice}

Two weeks later Chirag bills ₹95,000, and his total for the year reaches ₹1,20,000. Save the bill, and TDS of ₹1,200 shows in **Purchase Taxes and Charges**. You pay him ₹93,800.

![Chirag's ₹95,000 bill with ₹1,200 deducted to TDS Payable, leaving ₹93,800](./assets/tds_configuration_stills_over_threshold.png)

Why ₹1,200 and not ₹950? The 1st bill went through without TDS, so this one picks up its ₹250 too. **Tax Withholding Entries**, further down the invoice, shows both (version 16 onwards).

![Tax Withholding Entries with ₹950 on the ₹95,000 bill and ₹250 on the ₹25,000 bill](./assets/tds_configuration_stills_entries.png)

From here on, each bill of his this year carries 1%, however small.

- **A bill of ₹30,000 or more, with the year still under ₹1,00,000?** It picks up the earlier bills too. Had Chirag's 2nd bill been ₹40,000, its TDS would be ₹650, 1% of both bills.
- **Another supplier shares his PAN?** TDS on that supplier's earlier bills comes with their own next bill, not his (version 16 onwards).
- **The supplier charges GST?** TDS is on the amount before GST.

::: details No Tax Withholding data found for the current posting date.
**Why:** the category has no rate for the bill's posting date, such as a date before 1 Apr 2026. **Fix:** check the date. If it's right, add a row for that year under **Rates** in the category.
:::

::: details No Tax withholding account set for Company … in Tax Withholding Category …
**Why:** the category doesn't know which account holds this company's TDS. **Fix:** add the company and its **TDS Payable** account under **Accounts** in the category.
:::

## Where the TDS waits {#tds-payable-account}

Until you deposit it, the TDS sits in **TDS Payable**. India Compliance creates that account for your company and sets it on each category. Prefer another account? Change it in the category.

![TDS Payable set as Resilient Tech's account on the contractor category](./assets/tds_configuration_stills_account.png)

## Check what you deducted {#reports}

**Tax Withholding Details-India** lists the TDS bill by bill.

![Tax Withholding Details-India for August with ₹950 and ₹250 on Chirag's 2 bills, a total of ₹1,200](./assets/tds_configuration_stills_details.png)

The section and PAN your TDS return asks for are in the columns to the left of these.

**TDS Computation Summary-India** adds it up for each supplier and category, so you know what to deposit for the month.

![TDS Computation Summary-India for August with ₹1,20,000 of Chirag's bills and ₹1,200 of TDS](./assets/tds_configuration_stills_summary.png)

Has your contractor brought a certificate for a lower rate? See [Use a lower deduction certificate](../miscellaneous/lower_deduction_certificate).
