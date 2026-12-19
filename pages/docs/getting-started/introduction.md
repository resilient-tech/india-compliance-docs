---
description: "India Compliance adds Indian GST and TDS to ERPNext: GST on invoices, e-Invoices, e-Waybills, GST returns and matching purchases with GSTR-2B. Start here to install it and set it up."
og_title : Introduction to India Compliance
og_url : https://docs.indiacompliance.app/docs/getting-started/introduction

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Introduction to India Compliance"
    description: "India Compliance adds Indian GST and TDS to ERPNext: GST on invoices, e-Invoices, e-Waybills, GST returns and matching purchases with GSTR-2B. Start here to install it and set it up."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/getting-started/introduction"
  - "@context": "https://schema.org"
    "@type": "SoftwareApplication"
    applicationCategory: "Business"
    name: "India Compliance"
    description: "A free app for ERPNext that adds GST to invoices, generates e-Invoices and e-Waybills, and prepares GST returns."
    url: "https://docs.indiacompliance.app"
    operatingSystem: "Cross-Platform"
    license: "https://opensource.org/licenses/GPL"
---

# Introduction

India Compliance is a free, open-source app that adds Indian GST and TDS to [ERPNext](https://github.com/frappe/erpnext). It puts the GST on your invoices and bills, and prepares your GST returns from the same books.

## Start here {#where-to-go-next}

Do these in order:

::: cards

1. [Install India Compliance](/docs/getting-started/installation)
   Add the app to your ERPNext site.
2. [Set up GST](/docs/configuration/gst_setup)
   Add your GSTINs and HSN codes, and turn on the GST settings that you need.
3. [Make your first sale](/docs/configuration/sales_transaction)
   Bill a customer. India Compliance adds the GST.
4. [Connect to the GST Portal](/docs/purchase-reconciliation/purchase_reconciliation_setup)
   You need it for GSTR-1, GSTR-3B, IMS and purchase reconciliation. Open an [India Compliance Account](/docs/getting-started/india_compliance_account) first, unless your site is on Frappe Cloud.

:::

## What you can do {#key-features}

### Sales

| To do this | Read |
| --- | --- |
| Generate or cancel an e-Invoice, with its <Term>IRN</Term> and QR code | [Generate an e-Invoice](../ewaybill-and-einvoice/generating_e_invoice) |
| Get an e-Waybill when you move goods | [Generate an e-Waybill](../ewaybill-and-einvoice/generating_e_waybill) |
| Update the vehicle number of an e-Waybill, extend it or cancel it | [Update, extend or print an e-Waybill](../ewaybill-and-einvoice/generating_e_waybill#change-an-e-waybill) |
| Make a credit note or a debit note | [Credit notes and debit notes](../configuration/credit_and_debit_notes) |
| Make an export invoice, or sell to an SEZ unit | [Export or sell to an SEZ unit](../configuration/exports_and_sez) |

### Purchases

| To do this | Read |
| --- | --- |
| Pay the GST on a bill under <Term k="rcm">reverse charge</Term> | [Reverse charge](../configuration/reverse_charge) |
| Record an import of goods and its Bill of Entry | [Import goods with a Bill of Entry](../configuration/import_and_bill_of_entry) |
| Deduct TDS on the bill of a supplier | [Deduct TDS on purchases](../configuration/tds_configuration) |

### Returns

| To do this | Read |
| --- | --- |
| Prepare, upload and file GSTR-1 | [GSTR-1](../gst-reports/gstr1) |
| Prepare GSTR-3B, then file it on the GST Portal | [GSTR-3B](../gst-reports/gstr3b) |
| Fill GSTR-9 from your reports | [GSTR-9](../gst-reports/gstr9) |

### Reconciliation

| To do this | Read |
| --- | --- |
| Match your purchases with GSTR-2B before you claim <Term>ITC</Term> | [Reconcile purchases](../purchase-reconciliation/reconciling_purchase) |
| Accept or reject your suppliers' invoices in IMS | [Invoice Management System](../gst-reports/gst_ims) |

### Reports and checks

| To do this | Read |
| --- | --- |
| Find a report, for example missing e-Invoices or GST balances | [Find the right GST report](../gst-reports/miscellaneous_reports) |
| Fill in the name and address of a customer or supplier from the GSTIN | [GSTIN verification](../miscellaneous/gstin_verification) |
| See which features use paid API credits | [India Compliance Account](./india_compliance_account) |

### Troubleshooting

| If you see | Read |
| --- | --- |
| A GST error on an invoice | [GST errors on invoices](../miscellaneous/transaction_validations) |
| An error from the e-Invoice or e-Waybill portal | [e-Invoice and e-Waybill errors](../ewaybill-and-einvoice/troubleshooting) |
| An error when you prepare, file or reconcile a return | [GST returns errors](../gst-reports/troubleshooting) |

Resilient Tech builds India Compliance on the [Frappe Framework](https://github.com/frappe/frappe), which also runs ERPNext.
