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

India Compliance creates the TDS categories, rates and payable account for your company, and deducts TDS on a purchase once the supplier crosses the threshold.

::: info Legal basis
Income Tax Act 2025, with section codes from the Income-tax Rules 2026. Applies to every deductor, for payments from FY 2026-27. Checked 15 Dec 2026.
:::

## Tax withholding categories

A new company in India gets 127 Tax Withholding Categories with the rates for FY 2026-27. Each is named after the payment and who receives it, such as **Professional Fees - Company**.

![Tax Withholding Categories created for a new company](./assets/tds_defaults.png)

A category you created before FY 2026-27 keeps its old section, such as 194J, next to the new one.

![A Tax Withholding Category with its rates and thresholds](./assets/creating_tax_witholding_category.png)

## TDS Payable account

India Compliance creates a **TDS Payable** account for your company and sets it on each category. To use another account, change it in the category's **Account Details**.

![TDS Payable account set on a Tax Withholding Category](./assets/tds_default_company_account.png)

## Apply TDS to a supplier

1. Set the supplier's **PAN**.
2. Set its **Tax Withholding Category**.

![Tax Withholding Category set on a Supplier](./assets/configure_tds_in_party.png)

Suppliers that share a PAN share one threshold.

## TDS in a Purchase Invoice

Check **Consider for Tax Withholding** on the Purchase Invoice (**Apply Tax Withholding Amount** before version 16). Once the supplier crosses the threshold, saving the invoice adds the TDS to **Purchase Taxes and Charges**.

![TDS added to the taxes of a Purchase Invoice](./assets/apply_tds_in_transactions.png)

## Reports

- **Tax Withholding Details-India**: the TDS on each transaction.
- **TDS Computation Summary-India**: TDS totals for each party and category.
