---
description: Generate the IRN and QR code of a Sales Invoice in ERPNext with India Compliance, cancel an e-Invoice within 24 hours, and generate e-Invoices for reverse charge self-invoices.

og_title : Generate and cancel an e-Invoice - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/generating_e_invoice

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Generate and cancel an e-Invoice - India Compliance Documentation"
    description: "Generate the IRN and QR code of a Sales Invoice in ERPNext with India Compliance, cancel an e-Invoice within 24 hours, and generate e-Invoices for reverse charge self-invoices."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/generating_e_invoice"
---

# Generate and cancel an e-Invoice {#e-invoice}

India Compliance gets the <Term>IRN</Term> and the QR code of a Sales Invoice from the [e-Invoice portal](https://einvoice1.gst.gov.in/).

If [e-Invoicing applies to you](./gst_settings#e-invoice-settings), you must have an e-Invoice for each sale to a customer with a GSTIN, and for each export.
<small>Source: [Steps for e-Invoicing, GST Portal](https://tutorial.gst.gov.in/downloads/news/pamphlet_e_invoice_overview_updated_on_17_08_2023_approved_final.pdf)</small>

## Before you begin {#prerequisites}

- [Connect to the portals and turn on e-Invoicing](./gst_settings).

## Generate an e-Invoice {#generating-e-invoice}

Submit the Sales Invoice. India Compliance gets the IRN and the QR code from the portal, and the IRN shows on the invoice.

![Sales Invoice to Malnad Silkweave Pvt Ltd submitted, then its IRN](./assets/e_invoice_setup.webm "Resilient Tech bills Malnad Silkweave Pvt Ltd ₹1,00,000 and IGST ₹18,000.")

If an e-Waybill is due and the invoice has the transport details, India Compliance gets the e-Waybill at the same time. If some transport details are missing, [generate or update the e-Waybill](./generating_e_waybill) after the e-Invoice.

### Generate it yourself {#manual-trigger}

If the invoice has no IRN after you submit it, generate the e-Invoice from the menu. You need this when **Automatically Generate e-Invoice on Invoice Submission** is off, or when the e-Invoice failed.

1. Open the submitted Sales Invoice.
2. Click **e-Invoice > Generate**.

![e-Invoice menu of a Sales Invoice that has no IRN, with Generate at the top](./assets/e_invoice_menu_generate.webp)

If the menu has no **Generate**, click **e-Invoice > Applicability Status**. It shows why this invoice does not get an e-Invoice.

### If the e-Waybill came first {#e-waybill-first}

You can still generate the e-Invoice. India Compliance then gets only the IRN, because the invoice already has an e-Waybill.

For the next invoice, generate the e-Invoice first. India Compliance then gets the e-Waybill with it.

## Cancel an e-Invoice {#cancelling-e-invoice}

::: warning
You can cancel an e-Invoice within 24 hours of generating it.
:::

![e-Invoice of the Sales Invoice to Malnad Silkweave Pvt Ltd cancelled, so the invoice has no IRN](./assets/e_invoice_menu.webm)

1. On the Sales Invoice, click **e-Invoice > Cancel**.
2. Select the **Reason**. If you select **Others**, enter a **Remark** too.
3. Click **Cancel IRN**.

![Cancel e-Invoice dialog with the IRN and the reason Data Entry Mistake](./assets/e_invoice_menu_cancel.webp)

If the invoice has an e-Waybill too, the button is **Cancel IRN, e-Waybill**. India Compliance then cancels both.

### Cancel many invoices from the list {#cancel-from-the-list}

To cancel many invoices together, let India Compliance cancel the e-Invoice of each invoice that you cancel.

In **GST Settings**, tick **Automatically Cancel e-Invoice on Invoice Cancellation**. In **Default Reason for e-Invoice Cancellation**, select the reason that India Compliance sends to the e-Invoice portal.

![e-Invoice section of GST Settings with Automatically Cancel e-Invoice on Invoice Cancellation ticked and the reason Duplicate](./assets/e_invoice_list_cancel_settings.webp)

Then select the invoices in the **Sales Invoice** list, and click **Actions > Cancel**. India Compliance cancels the e-Invoice of each invoice, and the e-Waybill if there is one.

![2 Sales Invoices to Malnad Silkweave Pvt Ltd with their IRNs, cancelled from the list, and then the IRNs gone](./assets/e_invoice_list_cancel.webm "Resilient Tech raised 2 invoices to Malnad Silkweave Pvt Ltd a second time by mistake.")

The e-Invoice portal cancels an e-Invoice only within 24 hours. For an older e-Invoice, the invoice is cancelled, but its IRN stays active, with the e-Invoice status **Pending Cancellation**. To see what this means for GSTR-1, read [e-Invoice can only be cancelled upto 24 hours after it is generated](./troubleshooting#e-invoice-can-only-be-cancelled-upto-24-hours-after-it-is-generated).

If **Automatically Cancel e-Invoice on Invoice Cancellation** is off, the list cancels only the invoices. Within 24 hours, open each cancelled invoice and click **e-Invoice > Cancel**.

### After 24 hours {#cancel-after-24-hours}

An e-Invoice is a legal record, and you cannot cancel it after 24 hours. Keep the Sales Invoice, and make a [credit note or a debit note](../configuration/credit_and_debit_notes) for the difference.

To stop users from cancelling these invoices, turn on **Restrict Cancellation if e-Invoice not Cancellable** in **GST Settings**.

### If you cancelled it on the portal {#cancelled-on-the-portal}

India Compliance does not check the e-Invoice portal for cancelled e-Invoices, so update ERPNext yourself:

1. Cancel the Sales Invoice.
2. If the IRN still shows, click **e-Invoice > Mark as Cancelled**.
3. In **Cancelled On**, enter the date and time when you cancelled it. Then click **Update**.

If the e-Invoice is more than 24 hours old, **Restrict Cancellation if e-Invoice not Cancellable** stops step 1. Turn off this setting in **GST Settings**, cancel the invoice, then turn it on again.

## e-Invoice for reverse charge self-invoices {#e-invoice-for-reverse-charge-self-invoices}

A self-invoice is the invoice that you make for a purchase under reverse charge, because the supplier has no GSTIN. If e-Invoicing applies to you, a self-invoice must have an e-Invoice from 1 Jan 2027, in 2 cases:

- You buy from an unregistered supplier.
- You import services.

The e-Invoice portal accepts a self-invoice only if its date is 15 Dec 2026 or later.
<small>Source: [Advisory on e-Invoicing for reverse charge, GST Portal](https://services.gst.gov.in/services/advisoryandreleases/read/688)</small>

### Which Purchase Invoices need an e-Invoice {#which-purchase-invoices-need-an-e-invoice}

India Compliance generates the e-Invoice from a Purchase Invoice if all of these are true:

- **Is Reverse Charge** is ticked.
- The supplier has no GSTIN. This is an unregistered supplier, or an overseas supplier of services.
- The invoice is not an opening entry.
- The posting date is on or after both **e-Invoice Applicable From** and **e-Invoice from Purchase Invoice Applicable From** in [GST Settings](./gst_settings#e-invoice-settings).

### Before you submit {#before-you-start}

- Set a naming series for these Purchase Invoices. The invoice number can have at most 16 characters: letters, digits, dash (-) and slash (/). For example, `RCM/26-27/0001` is valid, but `ACC-PINV-2026-00001` is too long. You cannot save a self-invoice with an invalid number.
- Set the **Supplier Address**. If you import services, the e-Invoice shows the country of this address.

### Generate and cancel it {#generating-and-cancelling}

Submit the Purchase Invoice. India Compliance gets the IRN, as it does for a Sales Invoice. The **e-Invoice** menu, the settings and the 24 hours to cancel are the same too.

![Purchase Invoice from Cirrusfield Cloud Inc under reverse charge, submitted, then its IRN](./assets/e_invoice_reverse_charge.webm "Resilient Tech buys cloud storage from Cirrusfield Cloud Inc in San Francisco for $500, or ₹45,000 at ₹90 to the dollar. It pays IGST ₹8,100 under reverse charge.")

- The e-Invoice shows the supplier as the seller with the GSTIN `URP`, and your company as the buyer. `URP` means an unregistered person.
- The supply type is `RCMDOM` for an unregistered supplier, and `RCMIMP` for an import of services.
- If you return a self-invoice, the return gets its own e-Invoice as a credit note.
- India Compliance does not get an e-Waybill with this e-Invoice. If you need one, [generate the e-Waybill](./generating_e_waybill) from the Purchase Invoice.

## If something goes wrong

Find the message in [Fix e-Invoice and e-Waybill errors](./troubleshooting).
