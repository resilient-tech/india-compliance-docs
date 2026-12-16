---
description: "Set up GST in ERPNext with India Compliance in 4 steps, once, before your first invoice: the company GSTIN and address, HSN/SAC codes on items, GSTINs on customers and suppliers, and the GST Settings your business needs."

og_title : Set up GST in ERPNext - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/gst_setup

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Set up GST in ERPNext - India Compliance Documentation"
    description: "Set up GST in ERPNext with India Compliance in 4 steps, once, before your first invoice: the company GSTIN and address, HSN/SAC codes on items, GSTINs on customers and suppliers, and the GST Settings your business needs."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/gst_setup"
---

# Set up GST

India Compliance creates your GST accounts and tax templates on its own, so you only do these steps, once, before your first invoice. [How India Compliance picks GST](./how_gst_is_applied) shows what it created, and how to change it.

:::: steps

### Add the company's GSTIN and address {#company-gstin-and-address}

Enter the company's <Term>GSTIN</Term> in the setup wizard, or later on the company. India Compliance fills **PAN** and **GST Category** from it.

![Company with its GSTIN, the PAN and GST Category filled from it](./assets/gst_setup_company.png)

Every invoice takes your GSTIN from the company's address. If the setup wizard skipped it, add the address with the GSTIN and the **State/Province** it belongs to.

::: details First 2 digits of GSTIN should match with State Number
**Why:** the address's state doesn't match the GSTIN's. **Fix:** pick the GSTIN's state. Resilient Tech's GSTIN starts with 24, so its address is in Gujarat.
:::

### Add an HSN/SAC code to each item you sell {#hsn-codes}

In the item's **HSN/SAC** field, type the code or a word from its description, and pick from the 18,000+ built-in codes.

![ERPNext Implementation item with SAC 998314](./assets/gst_setup_item.png)

The code prints on the invoice and groups your sales in GSTR-1. An item with no code takes its item group's.

**Validate HSN/SAC Code in Sales Items and Transactions** in **GST Settings**, on by default, stops an item for sale without a code, and a sale whose code is shorter than **Minimum HSN/SAC Code Digits**: 6. Set it to 4 if last year's aggregate turnover was ₹5 crore or less.

::: info Legal basis
Rule 46 of the CGST Rules 2017, with [Notification 78/2020-Central Tax](https://gstcouncil.gov.in/sites/default/files/2024-05/notfctn-78-central-tax-english-2020.pdf), for tax invoices from 1 Apr 2021: 4 digits of HSN up to ₹5 crore aggregate turnover in the previous financial year, 6 above it, and no code needed on an invoice to an unregistered buyer up to ₹5 crore. Checked 15 Dec 2026.
:::

::: details HSN/SAC must exist and should be 6 or 8 digits long for the following row numbers
**Why:** an item on the sale has no code, or a shorter one. **Fix:** set the code on the item row, or on the item for next time, and submit again.
:::

### Add GSTINs to customers and suppliers {#customers-and-suppliers}

Enter the GSTIN on each customer and supplier, and on their addresses. The state on the address decides the GST on each transaction.

![Address of Tanvi Agro Foods LLP in Ahmedabad, Gujarat, with its GSTIN](./assets/gst_setup_address.png)

[GSTIN verification](/docs/miscellaneous/gstin_verification) checks a GSTIN against the GST Portal.

### Turn on the GST Settings you need {#general-settings}

On the **General** tab of **GST Settings**, turn on what your business does.

![GST Settings General tab with Enable SEZ / Overseas Transactions ticked](./assets/gst_setup_settings.png "Resilient Tech has a client in London, so it turns on SEZ and overseas transactions.")

| If you | Turn on |
| --- | --- |
| Export, import or sell to an SEZ unit | **Enable SEZ / Overseas Transactions** |
| Have sales where your buyer pays the GST | **Enable Reverse Charge in Sales Transactions** |
| Sell through an e-commerce operator | **Enable Sales through E-commerce Operators** |
| Want each GST amount in whole rupees, on rupee invoices | **Round Off GST Values** |
| Pay reverse charge on bills from unregistered suppliers | **Enable Reverse Charge for Purchase from Unregistered Supplier** |

Keep **Require Vendor Document Reference for GST Purchases or Receipts** on, so purchase reconciliation can match each registered supplier's bill by its **Supplier Invoice No**.

::: details GST Category cannot be set to Overseas since it is disabled in GST Settings
**Why:** **Enable SEZ / Overseas Transactions** is off. **Fix:** turn it on, then save the transaction again.
:::

### Optional: fill in the print options {#print-format}

The **GST Tax Invoice** print format prints what you add on the company's **Print Options** tab. A **UPI ID** in **Bank Details** prints a QR code on unpaid invoices, and an MSME, LLPIN or LUT number in **Registration Details** prints beside your GSTIN.

![Company Print Options tab with Enable Physical Signature, Bank Details and Registration Details](./assets/gst_setup_print_options.png)

Tick **Enable Physical Signature** to leave room to sign. Without it, the invoice says no signature is required.

::::

## Check it works {#check}

Make a Sales Invoice to a customer in your state, without picking a template or a rate. Resilient Tech bills Tanvi Agro Foods in Ahmedabad ₹1,00,000 for ERPNext implementation.

![Sales Invoice to Tanvi Agro Foods LLP for ERPNext Implementation, with CGST and SGST at 9%](./assets/gst_setup_invoice.png "Both are in Gujarat, so CGST ₹9,000 and SGST ₹9,000 fill in, a total of ₹1,18,000.")
