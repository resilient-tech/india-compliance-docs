---
description: Deduct TDS in ERPNext with India Compliance. Select a Tax Withholding Category for each supplier, and India Compliance deducts the TDS when their bills cross the threshold.

og_title : Deduct TDS on purchases - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/tds_configuration

changes:
  - v: 16
    text: Tax Withholding Entries on a Purchase Invoice show the TDS of each bill.

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Deduct TDS on purchases - India Compliance Documentation"
    description: "Deduct TDS in ERPNext with India Compliance. Select a Tax Withholding Category for each supplier, and India Compliance deducts the TDS when their bills cross the threshold."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/tds_configuration"
---

# Deduct TDS on purchases

India Compliance deducts TDS when you enter the bill of a supplier. It already has the TDS rates and thresholds of the year.

You must deduct TDS from a contractor resident in India if 1 bill is more than ₹30,000. You must also deduct it if their bills of the year are more than ₹1,00,000. If you are an individual or HUF, this applies only if your turnover last year was more than ₹1 crore, or ₹50 lakh in a profession.
<small>Source: [Section 393](https://www.incometaxindia.gov.in/w/section-393-5) and [Section 402](https://www.incometaxindia.gov.in/w/section-402-6), Income Tax Department</small>

![Entering Chirag Chauhan's ₹95,000 bill, and TDS of ₹1,200 filling in on save](./assets/tds_configuration.webm "The example on this page is Chirag Chauhan, an individual contractor who wires the new office of Resilient Tech.")

## Set up the supplier {#apply-tds-to-a-supplier}

Do this one time for each supplier.

::: steps

### Find the category {#tax-withholding-categories}

Open the **Tax Withholding Category** list. The name of each category shows the type of payment and the type of supplier. For a contractor, use one of these:

| Contractor | Tax Withholding Category | TDS |
| --- | --- | --- |
| Individual or HUF | Payment to Contractors (Individual / HUF) - Individual | 1% |
| Company, firm or any other | Payment to Contractors (Others) - Company | 2% |
| Individual or HUF, without a PAN | Payment to Contractors (Individual / HUF) - No PAN / Invalid PAN | 20% |
| Company, firm or any other, without a PAN | Payment to Contractors (Others) - No PAN / Invalid PAN | 20% |

![Contractor category for individuals with a rate of 1% and thresholds of ₹1,00,000 and ₹30,000](./assets/tds_configuration_stills_category.webp)

If your site has older categories, such as **TDS - 194C - Individual**, continue to use them. India Compliance has added the new section and the rates of this year to them.

### Set the category on the supplier

Open the **Tax** tab of the Supplier. Enter the **PAN** and select the **Tax Withholding Category**.

![Tax tab of Chirag Chauhan with his PAN and the contractor category for individuals](./assets/tds_configuration_stills_supplier.webp)

- If 2 suppliers have the same PAN, they share the thresholds.
- If the supplier has a certificate for a lower rate, [record the lower deduction certificate](../miscellaneous/lower_deduction_certificate) too.

:::

## Enter a bill {#tds-in-a-purchase-invoice}

:::: steps

### Select the supplier

Open a new **Purchase Invoice** and select the supplier. India Compliance ticks **Consider for Tax Withholding** for you. Before version 16, this box is **Apply Tax Withholding Amount**.

![Chirag Chauhan's bill of 3 Aug 2026 with Consider for Tax Withholding ticked](./assets/tds_configuration_stills_tick.webp)

Keep the box ticked, also when there is no TDS yet. The bill then counts in the total of the year.

### Save the bill and check the TDS

Enter the items and click **Save**. If the bill crosses a threshold, India Compliance adds the TDS to **Purchase Taxes and Charges**.

![Chirag Chauhan's ₹95,000 bill with ₹1,200 deducted to TDS Payable, leaving ₹93,800](./assets/tds_configuration_stills_over_threshold.webp)

::: example
Chirag Chauhan has 2 bills in August 2026:

| Bill | Amount | Total of the year | TDS | You pay |
| --- | --- | --- | --- | --- |
| 3 Aug 2026 | ₹25,000 | ₹25,000 | None | ₹25,000 |
| 17 Aug 2026 | ₹95,000 | ₹1,20,000 | ₹1,200 | ₹93,800 |

The 1st bill is under both thresholds, so it has no TDS. The 2nd bill crosses the threshold of ₹1,00,000. Its TDS is 1% of both bills.
:::

In version 16 onwards, **Tax Withholding Entries** on the same invoice shows the TDS of each bill.

![Tax Withholding Entries with ₹950 for the ₹95,000 bill and ₹250 for the ₹25,000 bill](./assets/tds_configuration_stills_entries.webp)

- After the first TDS, India Compliance deducts TDS on every bill of the year, even on a small one.
- If 1 bill is ₹30,000 or more, its TDS also includes the earlier bills of the year. For example, if the 2nd bill is ₹40,000, its TDS is ₹650. This is 1% of both bills.
- If a bill is exactly ₹30,000, or the total is exactly ₹1,00,000, ERPNext deducts TDS. The law asks for TDS only above these amounts.
- If another supplier has the same PAN, this bill does not include the TDS on their earlier bills. India Compliance deducts it from their own next bill (version 16 onwards).
- If the bill has GST, the TDS is on the amount before GST.

### Submit the bill

Click **Submit**. India Compliance counts only submitted bills in the total of the year.

::::

## Check the TDS of the month {#reports}

1. Open **Tax Withholding Details-India** and select the dates of the month. It shows the TDS on each bill, with the section and the PAN for your TDS return.

   ![Tax Withholding Details-India for August 2026 with ₹950 and ₹250 on the 2 bills, a total of ₹1,200](./assets/tds_configuration_stills_details.webp)

2. Open **TDS Computation Summary-India** for the same dates. It shows the total for each supplier and category. This is the TDS to deposit for the month.

   ![TDS Computation Summary-India for August 2026 with bills of ₹1,20,000 and TDS of ₹1,200](./assets/tds_configuration_stills_summary.webp)

## If something goes wrong

::: details No Tax Withholding data found for the current posting date.
**Why:** the category has no rate for the posting date of the bill, for example a date before 1 Apr 2026.

**Fix:** check the **Posting Date**. If it is correct, open the category and add a row for that year under **Rates**.
:::

::: details No Tax withholding account set for Company … in Tax Withholding Category …
**Why:** the category has no TDS account for this company.

**Fix:** open the category. Under **Accounts**, add the company and its **TDS Payable** account.
:::

## Change the TDS account {#tds-payable-account}

India Compliance creates a **TDS Payable** account for your company and sets it on each category. The TDS stays in this account until you deposit it.

To use another account, open the category and change the account under **Accounts**.
