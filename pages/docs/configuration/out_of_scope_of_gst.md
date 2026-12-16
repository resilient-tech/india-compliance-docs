---
description: Learn how to keep a sales or purchase transaction out of GST with the Out of Scope of GST checkbox in India Compliance, when it is ticked for you, and how such transactions are left out of your GST returns.

og_title : Out of Scope of GST - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/out_of_scope_of_gst

unreleased: true

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Out of Scope of GST - India Compliance Documentation"
    description: "Learn how to keep a sales or purchase transaction out of GST with the Out of Scope of GST checkbox in India Compliance, when it is ticked for you, and how such transactions are left out of your GST returns."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/out_of_scope_of_gst"
---

# Out of Scope of GST

Tick **Out of Scope of GST** on a sales or purchase transaction to keep GST off it and leave it out of your GST returns.

## When to tick it yourself

Tick it for a supply GST doesn't cover. Say Resilient Tech buys 10 barcode scanners from Lumenport Devices in Singapore and sells them to Harbourline Logistics in London for ₹25,000. The scanners ship straight to London and never enter India.

![Ticking Out of Scope of GST on a Sales Invoice clears its IGST, and saving shows the reason](./assets/out_of_scope_of_gst.webm "The ₹4,500 of IGST comes off, so the invoice total drops from ₹29,500 to ₹25,000.")

On the Sales Invoice:

1. Tick **Out of Scope of GST**. The GST rows and the tax template clear.
2. Click **Save**. The reason, **Marked by User**, shows under the checkbox.

The sale isn't reported as an export.

Tick it on the Purchase Invoice too. The purchase then needs no Bill of Entry and claims no ITC.

![Purchase Invoice from Lumenport Devices with Out of Scope of GST ticked](./assets/out_of_scope_of_gst_purchase.png)

## When it's ticked for you {#when-it-is-ticked-for-you}

India Compliance ticks it on Sales and Purchase Invoices in two cases:

- **Opening invoices**, with **Is Opening Entry** set to Yes. These keep the GST they were booked with.
- **Same GSTIN**: the customer or supplier has your company's GSTIN, for example a branch registered under your own GSTIN.

![Opening invoice ticked Out of Scope of GST by India Compliance](./assets/out_of_scope_opening_entry.png)

::: info
When you update India Compliance, your past opening and same-GSTIN invoices are ticked too.
:::

## GST returns

India Compliance keeps out-of-scope transactions out of GSTR-1, GSTR-3B and the other GST reports.

You'll still find these invoices in GSTR-1's **Document Issued**, on **Excluded from Report** rows such as **Excluded from Report (Out of Scope of GST)**. Those rows never go to the GST Portal.

![GSTR-1 Document Issued details with the excluded invoices](./assets/out_of_scope_gstr1_document_issued.png)
