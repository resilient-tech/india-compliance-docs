---
description: FAQs on e-Invoice and e-Waybill.

og_title : FAQs for India compliance
og_url :  https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/faqs

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "FAQs for India compliance"

    description: "FAQs on e-Invoice and e-Waybill."

    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/faqs"
---

# FAQs

### e-Invoice and e-Waybill both are applicable to us. How do these settings interact with each other?

We have a seamless integration for you where both are applicable to you. Following points shall help you understand the same in detail.

- India Compliance sets `Automatically Generate e-Waybill on Invoice Submission` for you. It is enabled when both `Automatically Generate e-Invoice on Invoice Submission` and `Generate e-Waybill with e-Invoice` are enabled.

- While generating an e-Invoice, e-Waybill shall be generated automatically if applicable and required fields (Transport Details) are present. In case, data is not available, and e-Waybill is not generated or only Part A of e-Waybill is generated, you shall be able to generate or update e-Waybill from e-Waybill menu items.

- For cancellation of e-Invoice, e-Waybill needs to be cancelled first. We have got you covered here too. While you cancel the e-Invoice, and if the e-Waybill is available and valid, both e-Invoice and e-Waybill will be cancelled simultaneously.

### What if we generate e-Waybill before the e-Invoice?

e-Invoice has been designed to automate your GSTR-1 and e-Waybill process. You should first create e-Invoice and then generate e-Waybill only if it's not generated along with e-Invoice.

### What should we do if the validity of e-Invoice has expired and still we would like to cancel it?

e-Invoice is a legal record. Cancelling your invoice (although e-Invoice is not cancellable) for updates errors or returns is not a good practice in such cases.

Adjust the difference with a credit or debit note over and above this invoice. To block such cancellations, enable **Restrict Cancellation if e-Invoice not Cancellable** in GST Settings.

### We cancelled the e-Invoice on the portal. How do we update ERPNext?

India Compliance doesn't check the portal for cancelled e-Invoices, so cancel the invoice in ERPNext too. If its IRN is still there, click **Mark as Cancelled** in the **e-Invoice** menu and enter when you cancelled it.

Once the e-Invoice is 24 hours old, **Restrict Cancellation if e-Invoice not Cancellable** in **GST Settings** blocks this. Turn it off, cancel, and turn it on again.

### Can we generate e-Invoice for an invoice that contains only Nil-Rated or Exempted items?

Yes, if the invoice is otherwise eligible for e-Invoice, India Compliance can
generate e-Invoice even when all items are Nil-Rated, Exempted, or Non-GST —
depending on the **Nil / Exempted / Non-GST Items in e-Invoice** setting in
GST Settings (defaults to **Do Not Generate**).

How those items are reported depends on this setting:

- **Do Not Generate** — e-Invoice will not be generated for such invoices.
- **Generate with Other Charges** — taxable value is reported as item-level
  Other Charges.
- **Generate with Taxable Values** — taxable value is reported in the item
  details.
