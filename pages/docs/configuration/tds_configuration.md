---
description: Configure TDS in ERPNext for Indian compliance by defining Tax Withholding Categories, setting up Tax Withholding Rates, linking TDS categories to suppliers, and applying TDS in Purchase Invoices.

og_title : TDS Configuration - ERPNext Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/tds_configuration

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "TDS Configuration - ERPNext Documentation"
    description: "Configure TDS in ERPNext for Indian compliance by defining Tax Withholding Categories, setting up Tax Withholding Rates, linking TDS categories to suppliers, and applying TDS in Purchase Invoices."
    
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/tds_configuration"
---

# TDS Configuration

India Compliance sets up TDS as per the Income Tax Act 2025 and the Income-tax Rules 2026, which apply from FY 2026-27 (checked 15 Dec 2026).

## Tax Withholding Categories

When you create a company in India, India Compliance creates 127 Tax Withholding Categories with rates for FY 2026-27. Each category is named after the payment and the deductee, such as **Professional Fees - Company**.

![tds_defaults](./assets/tds_defaults.png)

Each category has these fields under **Income Tax Details**:

- **Section**: the section and return code under the Income Tax Act 2025, such as `393(1) [Table: Sl. No. 6(iii).D(b)] - 1027` for professional fees.
- **Old Income Tax Section**: read-only. For a category created before FY 2026-27, it keeps the section under the Income Tax Act 1961, such as `194J`.
- **Entity**: **Individual**, **Company**, **Company Assessee** or **No PAN / Invalid PAN**.

To add a category, click **New** on the Tax Withholding Category list.

## Rates and Thresholds

Each row in **Rates** has a **From Date**, **To Date**, **Tax Withholding Rate**, **Transaction Threshold** and **Cumulative Threshold**. On version 15, the thresholds are **Single Transaction Threshold** and **Cumulative Transaction Threshold**.

![creating_tax_witholding_category](./assets/creating_tax_witholding_category.png)

## TDS Payable Account

India Compliance creates a **TDS Payable** account under **Duties and Taxes** for your company and sets it in **Account Details** of each category. Change it there if you use another account.

![tds_default_company_account](./assets/tds_default_company_account.png)

## Apply TDS to a Supplier

1. Open the Supplier and set its **PAN**.
2. Set the **Tax Withholding Category**.

![configure_tds_in_party](./assets/configure_tds_in_party.png)

Thresholds count all suppliers that share the same PAN.

## TDS in a Purchase Invoice

When you create a Purchase Invoice for this supplier, check **Consider for Tax Withholding**. On version 15, this is **Apply Tax Withholding Amount**. Once the threshold is crossed, the TDS is added to **Purchase Taxes and Charges** on save.

![apply_tds_in_transactions](./assets/apply_tds_in_transactions.png)

## Reports

- **Tax Withholding Details-India**: TDS on each transaction, with the new section, the old section and the entity.
- **TDS Computation Summary-India**: TDS totals for each party and category, with the same columns.
