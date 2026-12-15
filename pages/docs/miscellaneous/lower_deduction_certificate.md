---
description: Learn to create and use Lower Deduction Certificates in ERPNext for TDS rate confirmation. Explore prerequisites, step-by-step certificate creation, and usage in purchase invoices.
og_title : Lower Deduction Certificates in ERPNext
og_url : https://docs.indiacompliance.app/docs/miscellaneous/lower_deduction_certificate

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Lower Deduction Certificates in ERPNext - Documentation"
    description: "Learn to create and use Lower Deduction Certificates in ERPNext for TDS rate confirmation. Explore prerequisites, step-by-step certificate creation, and usage in purchase invoices."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/miscellaneous/lower_deduction_certificate"
---

# Lower Deduction Certificate

A Lower Deduction Certificate lets you deduct TDS from a supplier at the lower or nil rate in the supplier's certificate, instead of the rate in the Tax Withholding Category.

## Prerequisites

Before you create a Lower Deduction Certificate, set up:

- The Supplier, with its **PAN**.
- The Tax Withholding Category. See [TDS Configuration](../configuration/tds_configuration.md).

## How to create a Lower Deduction Certificate

1. Go to the Lower Deduction Certificate list and click **New**.
2. Enter the details from the certificate: its number, the Tax Withholding Category, the supplier, the dates it is valid for, the rate and the limit.
3. Save.

![lower-deduction-certificate](./assets/lower_deduction_certificate.png)

## Using Lower Deduction Certificate

### Use in Purchase Invoice

In this example, the supplier's Tax Withholding Category has a rate of 5%, and the certificate allows 1%.

![tax-withholding-category](./assets/tax_withholding_category.png)

Set the same Tax Withholding Category on the Supplier. On the Purchase Invoice, check **Consider for Tax Withholding** (**Apply Tax Withholding Amount** before version 16).

![supplier-with-tax-withholding-category](./assets/supplier_with_tax_withholding_category.png)

Create an invoice for ₹20,000 and save it. TDS of ₹200 is added to **Purchase Taxes and Charges**: 1%, the rate in the certificate, instead of 5%. The certificate applies until its limit is used up, on invoices dated within its validity, for every supplier with the same PAN.

![lower-tax-withholding-in-purchase-invoice](./assets/lower_tax_withholding_in_purchase_invoice.png)
