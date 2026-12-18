---
description: Make a GST Sales Invoice in ERPNext. India Compliance adds CGST and SGST or IGST from the place of supply. Then print the GST tax invoice and see the GST of each item.

og_title : Make a GST sales invoice - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/sales_transaction

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Make a GST sales invoice - India Compliance Documentation"
    description: "Make a GST Sales Invoice in ERPNext. India Compliance adds CGST and SGST or IGST from the place of supply. Then print the GST tax invoice and see the GST of each item."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/sales_transaction"
---

# Make a GST sales invoice

Select a customer and an item on a Sales Invoice. India Compliance then adds the GST.

![IGST at 18% filling in on a Sales Invoice for a customer in Karnataka](./assets/gst_on_service_invoice.webm "The example on this page: Resilient Tech, in Gujarat, bills Malnad Silkweave Pvt Ltd, in Karnataka, for ₹1,00,000.")

## Before you begin

- Complete the [GST setup](./gst_setup).

## Make the invoice {#sales-invoice}

::: steps

### Select the customer

On a new **Sales Invoice**, select the **Customer**. Then open the **Address & Contact** tab. Check the GSTIN of the customer and the **Place of Supply**.

![Address & Contact tab with the GSTIN of Malnad Silkweave Pvt Ltd and the Place of Supply 29-Karnataka](./assets/gst_on_service_invoice_customer.png)

If your company has more than one GSTIN, select the address of the right one in **Company Address Name**.

### Add the items

On the **Details** tab, select the item. Enter the quantity and the rate. India Compliance selects a tax template from the place of supply, and adds the GST.

| Place of supply | Template | GST on ₹1,00,000 at 18% |
| --- | --- | --- |
| Your state | Output GST In-state | CGST ₹9,000 + SGST ₹9,000 |
| Another state | Output GST Out-state | IGST ₹18,000 |

![Sales Taxes and Charges with the template Output GST Out-state and IGST of ₹18,000 at 18%](./assets/gst_on_service_invoice_taxes.png)

If the item has no HSN/SAC code, [add the code to the item](./gst_setup#hsn-codes).

### Save and submit

Click **Save**, then click **Submit**.

:::

::: check
The invoice to Malnad Silkweave Pvt Ltd has IGST of ₹18,000. Its total is ₹1,18,000.
:::

If a message stops you, find it in [Fix GST errors on invoices](../miscellaneous/transaction_validations). If you find a wrong address after you submit, see [The address on a submitted invoice is wrong](../miscellaneous/transaction_validations#wrong-address-on-submitted-invoice).

## Print the tax invoice {#printing-gst-tax-invoice}

1. On the invoice, click the printer icon.
2. In **Print Format**, select **GST Tax Invoice**.
3. Click **Print**.

![GST Tax Invoice from Resilient Tech to Malnad Silkweave Pvt Ltd with both GSTINs, the SAC 998314, IGST of ₹18,000 and the total in words](./assets/sales_transaction_stills_print.png)

Your address prints in the letter head at the top. If it is missing, select a **Letter Head** in the print view. To add your bank details or a UPI QR code, [fill in the print options](./gst_setup#print-format).

## See the GST of one item {#gst-details}

Save the invoice, then open the row of the item. The **GST Details** section shows the rate and the amount of each type of GST.

![GST Details section of ERPNext Implementation with IGST of ₹18,000 at 18%](./assets/gst_on_service_invoice_item.png)

India Compliance saves these amounts in the invoice, and your GST returns use them. If you change your GST accounts later, the GST on old invoices does not change.

## Other kinds of sale {#e-commerce-sales-transaction-through-e-commerce-operators}

- If the customer is abroad or is an SEZ unit, see [Export or sell to an SEZ unit](./exports_and_sez).
- If you sell through an e-commerce operator, see [how to report e-commerce sales in GSTR-1](/blog/posts/e-commerce-in-gstr-1.md).
- If GST does not cover the sale, such as goods that you buy and sell abroad, see [Out of Scope of GST](./out_of_scope_of_gst).
- To reduce or raise the value of an invoice after you submit it, make a [credit note or a debit note](./credit_and_debit_notes).
