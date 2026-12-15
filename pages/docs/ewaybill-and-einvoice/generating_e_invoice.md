---
description: Learn to efficiently generate and cancel e-Invoices in ERPNext for Indian tax compliance. Follow step-by-step processes for automatic and manual e-Invoice generation, along with cancellation procedures.

og_title : e-Invoice Generation and Cancellation
og_url : https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/generating_e_invoice

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "e-Invoice Generation and Cancellation - ERPNext Documentation"
    description: "Learn to efficiently generate and cancel e-Invoices in ERPNext for Indian tax compliance. Follow step-by-step processes for automatic and manual e-Invoice generation, along with cancellation procedures."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/generating_e_invoice"
---

# e-Invoice

e-Invoice is an electronic invoice required to be generated on [e-Invoice Portal](https://einvoice1.gst.gov.in/) for all invoices except for supplies made to unregistered customers. To comply with the same, India Compliance offers an easy, quick and reliable solution to generate e-Invoice.

## Prerequisites
- [GSP credentials in ERPNext](gst_settings#gsp-credentials)
- [India Compliance Account](../getting-started/india_compliance_account#account-creation)
- API should be enabled under GST Settings.
- [e-Invoice Configuration](gst_settings#e-invoice-settings)

## Generating e-Invoice

e-Invoice would be generated automatically on submission of Invoice if it applies to you. After the generation IRN will be updated on the invoice and QR will be generated.

### Manual Trigger

In case you would like to manually trigger the generation, you can do so after the submission of the Invoice. e-invoice menu options will come up. Once you click on the Generate button, e-Invoice generation will be triggered.

![Generating e-Invoice](./assets/generating_e_invoice.gif)

## Cancelling e-Invoice

You can cancel e-Invoice from the e-Invoice menu options within 24 hours of its generation.

**Click on e-Invoice menu --> Click Cancel button --> Give reasons for cancellation in the dialog --> and confirm to cancel the e-Invoice.**

![Cancelling e-Invoice](./assets/cancelling_e_invoice.gif)

## e-Invoice for Reverse Charge Self-Invoices

From 1 January 2027, a self-invoice for a reverse charge purchase needs an e-Invoice. This applies when you buy from an unregistered supplier, or when you import services. The e-Invoice portal accepts these e-Invoices from 15 December 2026.

India Compliance generates the e-Invoice from the Purchase Invoice.

### Which Purchase Invoices Need an e-Invoice

A Purchase Invoice needs an e-Invoice when all of these are true:

- **Is Reverse Charge** is checked.
- The supplier has no GSTIN: an unregistered supplier, or an overseas supplier of services.
- The invoice is not an opening entry.
- The posting date is on or after **e-Invoice from Purchase Invoice Applicable From** in [GST Settings](gst_settings#e-invoice-settings).

In sandbox mode, the posting date is not checked, so you can test any self-invoice. Delete these test invoices before you switch to production.

The e-Invoice shows the supplier as the seller with GSTIN `URP`, and your company as the buyer. The supply type is `RCMDOM` for an unregistered supplier and `RCMIMP` for import of services.

### Before You Start

- Set a naming series for these Purchase Invoices. The invoice number can have at most 16 characters: letters, digits, dash (-) and slash (/). For example, `RCM/26-27/0001` is valid, but `ACC-PINV-2026-00001` is too long. A self-invoice with an invalid number cannot be saved.
- Set the **Supplier Address**. For import of services, the country of this address goes on the e-Invoice.

### Generating and Cancelling

A self-invoice follows the same e-Invoice settings as a Sales Invoice:

- The e-Invoice is generated on submission if **Automatically Generate e-Invoice on Invoice Submission** is enabled. Otherwise, use **e-Invoice > Generate** after submission.
- If the e-Invoice portal is down and **Enable Retry e-Invoice/e-Waybill Generation** is enabled, the generation is retried.
- You can cancel the e-Invoice within 24 hours from the **e-Invoice** menu, as for a Sales Invoice.

A return of a self-invoice gets its own e-Invoice as a credit note.

::: tip
The e-Waybill is not generated with this e-Invoice. Generate it from the Purchase Invoice as before. See [Generating e-Waybill](generating_e_waybill).
:::
