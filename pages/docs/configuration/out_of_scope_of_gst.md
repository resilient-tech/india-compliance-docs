---
description: "Keep GST off a sale or a purchase that GST does not cover, with the Out of Scope of GST tick box in India Compliance. See when India Compliance ticks it for you, and what your GST returns show."

og_title : Out of Scope of GST - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/out_of_scope_of_gst

unreleased: true

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Out of Scope of GST - India Compliance Documentation"
    description: "Keep GST off a sale or a purchase that GST does not cover, with the Out of Scope of GST tick box in India Compliance. See when India Compliance ticks it for you, and what your GST returns show."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/out_of_scope_of_gst"
---

# Out of Scope of GST

If GST does not cover a sale or a purchase, tick **Out of Scope of GST** on it. India Compliance then adds no GST, and your GST returns do not include the transaction.

For example, GST does not cover goods that go from one foreign country to another and do not enter India.
<small>Source: [Schedule III of the CGST Act, CBIC](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter21/scheduleiii_v1.00.html)</small>

![Ticking Out of Scope of GST on a Sales Invoice removes its IGST, and the reason shows after the save](./assets/out_of_scope_of_gst.webm)

## Mark a transaction as out of scope {#when-to-tick-it-yourself}

::: example
Resilient Tech buys 10 barcode scanners from Lumenport Devices Pte Ltd in Singapore. It sells them to Harbourline Logistics Ltd in London for £200, or ₹24,000 at ₹120 to the pound. The scanners go directly from Singapore to London.
:::

1. On the Sales Invoice, tick **Out of Scope of GST**. India Compliance removes the GST rows and the tax template.
2. Click **Save**. The reason, **Marked by User**, shows below the tick box.
3. Do the same on the Purchase Invoice for the scanners.

   ![Purchase Invoice from Lumenport Devices Pte Ltd with Out of Scope of GST ticked](./assets/out_of_scope_of_gst_purchase.png)

::: check
The Sales Invoice has no IGST, so its total changes from £236 to £200, or ₹24,000. GSTR-1 does not show it as an export. The Purchase Invoice needs no Bill of Entry, and you claim no ITC on it.
:::

## When India Compliance ticks it for you {#when-it-is-ticked-for-you}

India Compliance ticks it on these Sales Invoices and Purchase Invoices:

- **Opening invoices:** **Is Opening Entry** is **Yes**. These invoices keep their GST.
- **Invoices with your own GSTIN:** the customer or the supplier has the GSTIN of your company. An example is a branch with the same GSTIN.

![Opening invoice to Tanvi Agro Foods LLP with Out of Scope of GST ticked, for the reason Opening Entry](./assets/out_of_scope_of_gst_opening.png)

When you update India Compliance, it also ticks your old invoices of these 2 kinds.

## In your GST returns {#gst-returns}

GSTR-1, GSTR-3B and the other GST reports do not include these transactions.

You can still find the invoices in GSTR-1. On the **Books** tab, click **Document Issued**. The rows that start with **Excluded from Report** show them, for example **Excluded from Report (Out of Scope of GST)**. India Compliance does not send these rows to the GST Portal.

![Document Issued in GSTR-1 for April with the rows of an opening invoice and an out of scope invoice](./assets/out_of_scope_of_gst_document_issued.png)
