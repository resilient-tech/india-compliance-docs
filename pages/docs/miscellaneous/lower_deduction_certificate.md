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

Got a contractor's certificate for a lower or nil TDS rate? Record it, and you deduct TDS from their bills at that rate, not the rate in the Tax Withholding Category.

## Before you begin {#prerequisites}

Set these up first:

- The Supplier, with its **PAN**.
- The Tax Withholding Category. See [TDS Configuration](../configuration/tds_configuration.md).

## Record the certificate {#how-to-create-a-lower-deduction-certificate}

1. Go to the Lower Deduction Certificate list and click **New**.
2. Copy in the certificate's details: its number, the Tax Withholding Category, the supplier, its validity dates, the rate and the limit.
3. Save.

![The certificate's supplier and validity](./assets/lower_deduction_certificate.png)

## Use the certificate {#using-lower-deduction-certificate}

### On a Purchase Invoice {#use-in-purchase-invoice}

Say the contractor's Tax Withholding Category has a rate of 5%, and their certificate allows 1%.

![The category's rate and thresholds](./assets/tax_withholding_category.png)

Set the same Tax Withholding Category on the Supplier. On their Purchase Invoice, tick **Consider for Tax Withholding** (**Apply Tax Withholding Amount** before version 16).

![Supplier with the matching category](./assets/supplier_with_tax_withholding_category.png)

Book their ₹20,000 bill and save it. TDS of ₹200 lands in **Purchase Taxes and Charges**: 1%, the rate in the certificate, not 5%. It applies until its limit is used up, on invoices dated within its validity, for every supplier with the same PAN.

![TDS at the certificate's rate](./assets/lower_tax_withholding_in_purchase_invoice.png)
