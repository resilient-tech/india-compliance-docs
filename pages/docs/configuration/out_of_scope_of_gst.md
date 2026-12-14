---
description: Learn how to keep a sales or purchase document out of GST with the Out of Scope of GST checkbox in India Compliance, when it is ticked for you, and what it changes on the document and in your GST returns.

og_title : Out of Scope of GST - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/out_of_scope_of_gst

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Out of Scope of GST - India Compliance Documentation"
    description: "Learn how to keep a sales or purchase document out of GST with the Out of Scope of GST checkbox in India Compliance, when it is ticked for you, and what it changes on the document and in your GST returns."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/out_of_scope_of_gst"
---

# Out of Scope of GST

Some sales and purchases should stay out of GST altogether. Tick **Out of Scope of GST** on such a document, and India Compliance keeps GST off it and leaves it out of your GST returns.

The checkbox is at the top of the **Details** tab of the Quotation, Sales Order, Delivery Note, Sales Invoice, Supplier Quotation, Purchase Order, Purchase Receipt and Purchase Invoice. Once the document is saved, **Out of Scope Reason** below it shows why:

- **Marked by User**: you ticked it yourself.
- **Opening Entry** or **Same GSTIN**: India Compliance ticked it for you.

## When to Tick It Yourself

Tick it for a supply that GST does not cover. For example, you buy goods from a supplier abroad and sell them to a customer abroad, and the goods are shipped straight to the customer without ever entering India.

1. Create the Sales Invoice for the customer abroad as usual.
2. Tick **Out of Scope of GST**. The tax template and the GST rows are cleared.
3. Save. **Out of Scope Reason** shows **Marked by User**, and the items show GST Treatment **Out of Scope**.
4. Submit the invoice.

Here, an invoice to a customer abroad was first made as an export with IGST. Ticking the box clears the IGST, and saving sets the reason:

![Ticking Out of Scope of GST on a Sales Invoice and saving it](./assets/out_of_scope_of_gst.gif)

The sale is not treated as an export: no e-Invoice is needed, and it is not reported in GSTR-1.

Tick it on the Purchase Invoice from the supplier abroad as well. The purchase is not treated as an import: no Bill of Entry is needed, and no ITC is claimed.

To bring GST back, untick it before you submit.

## When It Is Ticked for You

India Compliance ticks it on Sales and Purchase Invoices in two cases:

- **Opening invoices**: when you start using ERPNext, you enter the unpaid invoices from your old books with **Is Opening Entry** set to Yes. These keep the GST they were booked with, but stay out of your GST returns.
- **Same GSTIN**: the customer or supplier has the same GSTIN as your company, for example when you bill a branch registered under your own GSTIN. GST cannot be charged on such invoices.

![Opening invoice ticked Out of Scope of GST by India Compliance](./assets/out_of_scope_opening_entry.png)

You cannot untick it here. If the reason stops applying, for example you set **Is Opening Entry** back to No, the tick goes away when you save.

::: info
When you update India Compliance, your past opening and same-GSTIN invoices are ticked too.
:::

## What Changes on the Document

A document out of scope of GST carries no GST. The tax template and the GST rows are cleared, and the items show GST Treatment **Out of Scope**.

![Items with GST Treatment Out of Scope, and no taxes](./assets/out_of_scope_items_and_taxes.png)

**Is Reverse Charge** and **Is Export With Payment of GST** are unticked and greyed out, as there is no GST to pay.

![Out of Scope of GST ticked, with its reason and the greyed-out export checkbox](./assets/out_of_scope_marked_by_user.png)

Also:

- e-Invoice and e-Waybill are **Not Applicable**.
- A Purchase Invoice claims no ITC, needs no Bill of Entry, and is left out of the Purchase Reconciliation Tool.

Opening invoices are the exception: they keep the GST and reverse charge they were booked with.

## GST Returns

Documents out of scope of GST are left out of GSTR-1, GSTR-3B and the other GST reports.

In GSTR-1, the **Document Issued** details list out-of-scope invoices on a separate row, **Excluded from Report (Out of Scope of GST)**, so you can see what was left out. Opening and same-GSTIN invoices get their own **Excluded from Report** rows. These rows are not sent to the GST Portal.

![GSTR-1 Document Issued details with the excluded invoices](./assets/out_of_scope_gstr1_document_issued.png)

## Next Documents and Returns

The tick carries over to the documents you make next. Tick it on a Quotation, and the Sales Order, Delivery Note and Sales Invoice made from it are out of scope too. On the purchase side, it flows from the Supplier Quotation to the Purchase Order, Purchase Receipt and Purchase Invoice.

A credit note or other return follows its original. If the customer returns goods from an out-of-scope invoice, the credit note is out of scope too, and you cannot change it there.

## After Submit

A submitted document cannot move into or out of scope. If an edit after submit would do that, such as changing the customer's address to one with your company's GSTIN, it is refused. Cancel and amend the document instead.
