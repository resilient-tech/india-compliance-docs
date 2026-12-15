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

Tick it for a supply GST doesn't cover. Say you buy goods from a supplier abroad and sell them to a customer abroad, and the goods never enter India.

Tick it on both the Purchase Invoice and the Sales Invoice. The purchase then needs no Bill of Entry and claims no ITC, and the sale isn't reported as an export.

![Ticking Out of Scope of GST on a Sales Invoice and saving it](./assets/out_of_scope_of_gst.gif)

## When it's ticked for you {#when-it-is-ticked-for-you}

India Compliance ticks it on Sales and Purchase Invoices in two cases:

- **Opening invoices**, with **Is Opening Entry** set to Yes. These keep the GST they were booked with.
- **Same GSTIN**: the customer or supplier has your company's GSTIN, for example a branch registered under your own GSTIN.

![Opening invoice ticked Out of Scope of GST by India Compliance](./assets/out_of_scope_opening_entry.png)

::: info
When you update India Compliance, your past opening and same-GSTIN invoices are ticked too.
:::

## GST returns

India Compliance leaves out-of-scope transactions out of GSTR-1, GSTR-3B and the other GST reports.

You'll still find these invoices in GSTR-1's **Document Issued**, on **Excluded from Report** rows such as **Excluded from Report (Out of Scope of GST)**. Those rows never go to the GST Portal.

![GSTR-1 Document Issued details with the excluded invoices](./assets/out_of_scope_gstr1_document_issued.png)
