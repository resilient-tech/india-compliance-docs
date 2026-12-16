---
description: Learn how to make GST transactions using India Compliance, covering steps for creating Sales Invoices, selecting tax templates, and printing GST tax invoices with detailed item-wise tax breakup.

og_title : Making GST Transactions - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/sales_transaction

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Making GST Transactions - India Compliance Documentation"
    description: "Learn how to make GST transactions using India Compliance, covering steps for creating Sales Invoices, selecting tax templates, and printing GST tax invoices with detailed item-wise tax breakup."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/sales_transaction"
---

# Making GST Transactions
If you have set up the GSTIN of your Customers and Suppliers, and your tax template, you are ready to go for making GST Ready Invoices!

## Sales Invoice
1. Select the Customer and Item.
2. Check if the GSTIN of your Company and Customer have been correctly set.
3. Check if the HSN Number has been set correctly in the Item.
4. Check the tax template. India Compliance selects **Output GST In-state** or **Output GST Out-state** from the place of supply.
5. Save and Submit the Invoice.

![IGST at 18% filling in on a Sales Invoice for a customer in Karnataka](./assets/gst_on_service_invoice.webm "Resilient Tech bills a Mysuru customer ₹1,00,000 for implementation. The buyer is in another state, so IGST of ₹18,000 fills in.")

::: tip
For a sale that GST does not cover, such as goods bought and sold abroad, see [Out of Scope of GST](./out_of_scope_of_gst.md).
:::

### Printing GST Tax Invoice  
To print Tax Invoices as per GST guidelines, please select **GST Tax Invoice** print format. This print format includes company address, GSTIN numbers, HSN/SAC Code and item-wise tax breakup. While printing, select the correct value of the `Invoice Copy` field to mention whether it is for the Customer, Supplier or Transporter.

## GST Details
Item tax breakup for each item is shown in the GST Details section for the Item table. This ensures better performance, better print formats, and backwards compatibility for changes to GST Accounts.

![Item GST Details](./assets/item_gst_details.png)

## E-commerce Sales Transaction through E-commerce operators

To perform E-commerce Sales Transaction through E-commerce operators refer to the [blog](/blog/posts/post4.md) to learn how to conduct such transactions.
