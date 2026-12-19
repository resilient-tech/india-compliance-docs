---
pageClass: error-list
outline: 2
description: "Correct the GST on an invoice, and fix each GST error that shows when you save or submit one: item tax templates, GST accounts, HSN/SAC codes, GSTINs, place of supply and invoice numbers."
og_title : Fix GST errors on invoices - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/miscellaneous/transaction_validations

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Fix GST errors on invoices - India Compliance Documentation"
    description: "Correct the GST on an invoice, and fix each GST error that shows when you save or submit one: item tax templates, GST accounts, HSN/SAC codes, GSTINs, place of supply and invoice numbers."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/miscellaneous/transaction_validations"
---

# Fix GST errors on invoices

If an invoice shows a GST error, copy the message below its title. Open the search at the top of the page and paste the message. If there is no message but the GST is wrong, start with [the GST rate](#the-gst-rate-of-an-item-is-too-high-or-too-low).

| Section | Read it when |
| --- | --- |
| [Item tax templates](#item-tax-templates) | The GST rate is wrong, or the message names a template |
| [GST rows on the invoice](#gst-rows-on-the-invoice) | The taxes table has no GST, or wrong amounts |
| [GST accounts](#gst-accounts) | A GST row has the wrong tax or account |
| [HSN/SAC codes](#hsn-code) | The HSN/SAC code is too short or missing |
| [GSTIN and place of supply](#gstin-and-place-of-supply) | The message names a GSTIN, a GST category, an address or Bill No, or a submitted invoice has the wrong address |
| [Invoice numbers](#invoice-numbers) | The invoice number is longer than 16 characters |

Orders, receipts and delivery notes show the same messages. For a message about an address, an e-Invoice or an e-Waybill, see [Fix e-Invoice and e-Waybill errors](../ewaybill-and-einvoice/troubleshooting). For a message about a filed period, see [Fix GST returns errors](../gst-reports/troubleshooting#gstr-3b-and-filed-periods).

## Item tax templates

### The GST rate of an item is too high or too low {.symptom}

India Compliance shows no message for this. For example, Resilient Tech sells 100 event T-shirts for ₹40,000. The GST rate for T-shirts is 5%, so the correct GST is ₹2,000. The invoice has ₹7,200, which is 18%.

![Sales Invoice for 100 T-shirts at ₹400, with SGST and CGST of ₹3,600 each](./assets/gst_errors_wrong_amount.webp)

**Why:** the item row has no item tax template, or it has the wrong one.

**Fix:** open the item row and look at **Item Tax Template**.

![Row of the T-shirts with an empty Item Tax Template](./assets/gst_errors_row.webp)

- If the field is empty, as for the T-shirts, no template of the item fits this invoice. [Find the reason](#erpnext-does-not-select-the-item-tax-template).
- If the field has a template for another rate, correct the template under **Taxes** on the item. If the item has no rows there, correct its item group. Then save the invoice. ERPNext changes the template on the invoice.
- If the field has the right template, [the template does not have all the GST accounts](#missing-gst-account).

If the rate for an HSN code changes, you can [update all the items with that code](../configuration/how_gst_is_applied#rate-change) at once.

If you already submitted the invoice, cancel it and amend it. Then correct the new draft. If its e-Invoice is [more than 24 hours old](../ewaybill-and-einvoice/troubleshooting#e-invoice-can-only-be-cancelled-upto-24-hours-after-it-is-generated), create a credit note and a new invoice.

### ERPNext does not select the item tax template {.symptom}

**Why:** no template under **Taxes** fits the invoice. ERPNext looks on the item first, then on its item group, then on the groups above that group. If no template fits, the item gets the rate of the invoice's own tax template.

A template fits only when all of these are true:

- The **Tax Category** is the same on the template's row and on the invoice, or it is empty on both.
- **Valid From** is not after the date of the invoice. On a purchase, it is not after the date of the supplier's invoice. If 2 rows fit, ERPNext uses the row with the later date.
- The price is between **Minimum Net Rate** and **Maximum Net Rate**, if the row has a maximum.
- The template is enabled, and it belongs to the company of the invoice.

The template of the T-shirts has the **Tax Category** In-State, but the invoice has no tax category.

![Taxes table of the T-shirt with the GST 5% template and the Tax Category In-State](./assets/gst_errors_item_taxes.webp)

**Fix:**

1. On the **Tax** tab of the item, correct the row under **Taxes**. Then save the item. For the T-shirts, clear the **Tax Category**.
2. On the invoice, open the item row and select the template in **Item Tax Template**.

The GST on the T-shirts changes to ₹2,000. Check the **Amount** in the taxes table, not the **Tax Rate**. The **Tax Rate** still shows the 9% of the invoice's own tax template.

You do not need a tax category to separate in-state and out-state supplies. India Compliance uses the **Place of Supply** for that. If the invoice has a tax category that you do not need, clear it on the invoice, on the customer or supplier, and on their address. If you need the tax category, add a row with it under **Taxes** on the item.

### Item Row #1: GST Account Output Tax CGST - RT is missing in Item Tax Template GST 5% Apparel - RT {#missing-gst-account}

**Why:** the item tax template has no rate for a GST account on the invoice. For that account, the item gets the rate of the invoice's own tax template. You can still save the invoice, but its GST is wrong.

For example, this template for hoodies has only the IGST account. An invoice in Gujarat uses SGST and CGST, so it charges 18% on the hoodies.

![Item tax template with only an IGST row, and the Fetch GST Accounts button](./assets/gst_errors_fetch_accounts.webp)

**Fix:** open the item tax template and click **Fetch GST Accounts**. It adds each missing account at the right rate. Save the template. ERPNext corrects the invoice the next time you save or submit it.

### Cannot charge GST on Non-Taxable Items.

**Why:** the item tax template is nil-rated, exempted or non-GST, but it does not have the GST accounts that the invoice uses. The item gets the rate of the invoice's own tax template. For example, a printed user guide is exempt, but the invoice charges 18% on it.

**Fix:** open the item tax template and click **Fetch GST Accounts**. It adds the missing accounts at 0%. Save the template, then save the invoice again.

If the item is taxable, do not change the template. Select a taxable template in the item row.

### No GST is being charged on Taxable Items.

**Why:** the item tax template is taxable, but it does not have the GST accounts that the invoice uses. The invoice's own tax template has these accounts at 0%.

**Fix:** open the item tax template and click **Fetch GST Accounts**. Save the template, then save the invoice again.

### Row 1: Item Tax template updated as per validity and rate applied

**Why:** the template in the row did not fit the item at this date and price, so ERPNext selected one that fits. For example, a T-shirt has one template for a price up to ₹2,500 and another for a higher price. This message shows when its price goes above ₹2,500.

**Fix:** ERPNext saved the invoice. If the new template is right, do nothing. If it is wrong, correct the rows under **Taxes** on the item.

## GST rows on the invoice

### The invoice has no GST rows, so its grand total has no tax {#the-invoice-has-no-gst .symptom}

**Why:** the taxes table is empty. India Compliance leaves it empty [when GST does not apply](../configuration/how_gst_is_applied#cgst-and-sgst-or-igst), and when your tax template is disabled or deleted. You can still save the invoice, but GSTR-1 counts its taxable items as nil-rated.

**Fix:** if GST applies, select the tax template:

- If the state of the seller is the **Place of Supply**, select the in-state template.
- If the **Place of Supply** is another state, select the out-state template.
- If you cannot find the template, enable it or [create it again](../configuration/how_gst_is_applied#cgst-and-sgst-or-igst).

### GST is not charged on freight {#gst-is-not-charged-on-freight .symptom}

**Why:** the **Type** of the GST rows is **On Net Total**. That is the total of the items, without the freight.

**Fix:**

1. In the taxes table, move the freight row above the GST rows.
2. Open each GST row, and select **On Previous Row Total** in **Type**.
3. In **Reference Row #** of the same row, enter the row number of the freight.

For example, the T-shirts have ₹1,000 of freight. GST is now 5% of ₹41,000, so SGST and CGST are ₹1,025 each.

![Taxes table with freight of ₹1,000 in row 1 and both GST rows set to On Previous Row Total](./assets/gst_errors_freight.webp)

### GST amounts do not match the calculated values based on tax rates for the following Item rows

**Why:** the GST in the taxes table is more than ₹1 away from the item's rate on its taxable value. Usually, one GST row includes the freight and the other does not.

**Fix:** set the same **Type** and the same **Reference Row #** in all the GST rows. If you entered or imported the GST amounts, clear the tax template and select it again. ERPNext then calculates the GST again.

### Tax Row #1: Charge Type is set to Actual.

**Why:** the GST row has an amount but no rate. India Compliance cannot split the amount by item for your returns.

**Fix:** in the GST row, select **On Net Total** in **Type** and enter the **Tax Rate**.

## GST accounts

### Row #1: Cannot charge CGST/SGST for inter-state supplies

**Why:** only IGST applies. The state of the seller is not the **Place of Supply**, or the customer or supplier is an SEZ unit. For example, Malnad Silkweave Pvt Ltd is in Karnataka, but its invoice from Gujarat has the in-state tax template.

**Fix:** check your state and the state of the customer or supplier.

- If both states are right, select the out-state tax template.
- If the state of the customer or supplier is wrong, correct their address. Then clear the customer or supplier on the invoice, and select it again.
- If your own state is wrong, select the address of your company in the right state. On a purchase, the **Place of Supply** comes from this address.

If the invoice is a hotel bill from another state, set **Place of Supply** to the state of the hotel. India Compliance then adds the CGST and SGST, and [marks the ITC as restricted](../configuration/purchase_transaction#record-itc-that-you-cannot-claim).

If you [changed the address on a submitted invoice](#a-submitted-invoice-has-the-address-of-the-wrong-office), the new address changes the tax. Cancel the invoice and amend it.

### Row #1: Cannot charge IGST for intra-state supplies

**Why:** the state of the seller is the **Place of Supply**, so CGST and SGST apply.

**Fix:** if your state and the state of the customer or supplier are right, select the in-state tax template. If one is wrong, [correct the address](#row-1-cannot-charge-cgst-sgst-for-inter-state-supplies).

If you [changed the address on a submitted invoice](#a-submitted-invoice-has-the-address-of-the-wrong-office), the new address changes the tax. Cancel the invoice and amend it.

### Row #1: Output Tax IGST - RT is not a valid GST account for this transaction

**Why:** a sale uses your output accounts, and a purchase uses your input accounts. This row has an account of the other type. For example, a Purchase Invoice from Frappe Technologies Pvt Ltd has the IGST account for sales.

**Fix:** clear the tax template and select it again. It adds the right accounts. If you use your own accounts, check that each account has the right **Account Type** in [GST Settings](../configuration/how_gst_is_applied#gst-accounts).

### Cannot charge GST in Row #1 since purchase is from a Supplier without GSTIN

**Why:** a supplier without a GSTIN cannot charge GST, and the invoice is not marked as reverse charge.

**Fix:**

- If the supplier is registered, add the GSTIN to the supplier's address. Then clear the supplier on the invoice, and select it again.
- If you pay the GST yourself, tick **Is Reverse Charge**.
- If no GST applies, clear the tax template and delete the GST rows.

### Cannot claim Input GST in Row #1 since purchase is being made from a dealer registered under Composition Scheme

**Why:** a supplier under the Composition Scheme cannot charge GST.

**Fix:** clear the tax template and delete the GST rows.

### Cannot charge GST in Row #1 since Company GSTIN and Party GSTIN are same

**Why:** you move goods to your own branch with the same GSTIN. This is not a sale.

**Fix:** clear the tax template and delete the GST rows.

### Cannot charge GST in Row #1 since export is without payment of GST

**Why:** the customer is outside India or is an SEZ unit, and the invoice is not marked as an export with GST.

**Fix:** if you export under an <Term>LUT</Term>, clear the tax template and delete the GST rows. If you pay IGST and claim a refund, tick **Is Export With Payment of GST**.

### Booked reverse charge is not equal to applied tax amount

**Why:** under reverse charge, the GST that you add and the GST that you deduct need to be equal. They are different when the item tax template has your GST accounts but not your reverse charge accounts. For example, one side is at 5% and the other side is at 18%.

**Fix:** open the item tax template and click **Fetch GST Accounts**. Save the template, then save the invoice again. If you changed the GST rows yourself, clear the tax template and select the reverse charge tax template again.

## HSN/SAC codes {#hsn-code}

### HSN/SAC code should be 6 or 8 digits long for the following row numbers

**Why:** the code is shorter than **Minimum HSN/SAC Code Digits** in **GST Settings**. For example, 9983 has only 4 digits. You can save a draft with this code, but you cannot submit it. When you submit, the message is "HSN/SAC must exist and should be 6 or 8 digits long". It also shows for a row without a code.

**Fix:** select a longer code in **HSN/SAC** on the item row. Select it on the item too, so that the next invoice gets it. Your turnover decides [how many digits you need](../configuration/gst_setup#hsn-codes).

## GSTIN and place of supply

### A submitted invoice has the address of the wrong office {.symptom}

India Compliance shows no message for this. For example, Resilient Tech books a consulting bill of ₹20,000 from Vistaar Consulting Pvt Ltd, with IGST of ₹3,600. It books the bill against the Mumbai office, GSTIN 27AAECV0000K1ZO. But the bill came from the Bengaluru office, GSTIN 29AAECV0000K1ZK.

![A submitted Purchase Invoice with IGST, its supplier address changed from Mumbai to Bengaluru, and the new supplier GSTIN after Update](./assets/change_submitted_invoice.webm)

**Why:** the invoice takes the GSTIN and the GST category from the address that you select.

**Fix:** you can change the address on the submitted invoice if the taxes stay the same. For example, IGST stays IGST. You cannot change it if the invoice has an e-Invoice or an e-Waybill: see [Cannot change the Place of Supply or address](../ewaybill-and-einvoice/troubleshooting#cannot-change-the-place-of-supply-or-address-after-the-e-waybill-or-e-invoice-has-been-generated-cancel-it-first). If the GSTR-1 of the month of a Sales Invoice is filed, see [You are not allowed to update Sales Invoice](../gst-reports/troubleshooting#you-are-not-allowed-to-submit-sales-invoice-as-gstr-1-has-been-filed-upto-30-11-2026).

1. On the **Address & Contact** tab, select the address in **Customer Address** on a Sales Invoice, or in **Select Supplier Address** on a Purchase Invoice.
2. Click **Update**.

![Address & Contact tab of the bill with the Bengaluru office in Select Supplier Address and Supplier GSTIN 29AAECV0000K1ZK](./assets/change_submitted_invoice_address.webp)

The Bengaluru office is also outside Gujarat, so the bill keeps its IGST. If the new address changes the taxes, India Compliance shows [Cannot charge IGST for intra-state supplies](#row-1-cannot-charge-igst-for-intra-state-supplies) or [Cannot charge CGST/SGST for inter-state supplies](#row-1-cannot-charge-cgst-sgst-for-inter-state-supplies). Then cancel the invoice and amend it.

After the change, if you generated the GSTR-1 of the month of a Sales Invoice, click **Recompute** on the **Books** tab of GSTR-1. If you already reconciled the Purchase Invoice, reconcile it again with the new GSTIN.

### Please set Company Address Name to ensure Company GSTIN is fetched in the transaction.

**Why:** the invoice gets your GSTIN from the address of your company, but no address is selected. On a purchase, the message names the billing address.

**Fix:** select the address of your company. If the list has no address, [add it with its GSTIN](../configuration/gst_setup#add-the-address-of-your-company).

### GST Category should be one of Unregistered or Overseas

**Why:** the invoice has a category for registered customers and suppliers, such as **Registered Regular**, but it has no GSTIN.

**Fix:** open the address of the customer or supplier. If they are registered, add their GSTIN. If not, set **GST Category** to **Unregistered**. Then clear the customer or supplier on the invoice, and select it again.

### GST Category cannot be Unregistered for party with GSTIN

**Why:** the invoice has a GSTIN for the customer or supplier, but the category is **Unregistered**.

**Fix:** open the address of the customer or supplier. Set **GST Category** to their type of registration, such as **Registered Regular**. Then clear the customer or supplier on the invoice, and select it again.

### Party GSTIN … is cancelled on …

**Why:** on the GST Portal, this GSTIN is cancelled on or before the date of the invoice. When you select the customer, the message is "Billing Address GSTIN is Cancelled from …". When you select the supplier, it is "Supplier GSTIN is Cancelled from …".

**Fix:** ask the customer or supplier for their current GSTIN. If the GST Portal shows the GSTIN as active again, click the refresh icon below the GSTIN on the invoice. Then save the invoice.

### As per your GST Settings, Bill No is mandatory for Purchase Invoice.

**Why:** **Supplier Invoice No** is empty. India Compliance needs it to find the invoice in GSTR-2B.

**Fix:** in **Supplier Invoice No**, enter the invoice number that the supplier printed on the invoice.

## Invoice numbers

### Naming Series should not exceed 16 characters for GST

**Why:** an invoice number must have 16 characters or fewer. It can have only letters, digits, `-` and `/`.
<small>Source: [Form GSTR-1 FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/GSTR_1.htm) and [Rule 46(b), CGST Rules 2017](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule46_v1.00.html)</small>

The first character needs to be a letter or a digit. For example:

| Series | Invoice number | Characters |
| --- | --- | --- |
| `SINV-.YY.-` | SINV-26-00012 | 13 |
| `ACC-SINV-.YYYY.-` | ACC-SINV-2026-00012 | 19, too long |

**Fix:** in **Document Naming Settings**, change the series so that each number has 14 characters or fewer. An amended invoice has 2 more characters, as in SINV-26-00012-1.

![Document Naming Settings with the 16-character message above the series of the Sales Invoice](./assets/gst_errors_naming_series.webp)

If you need all 16 characters, set **Default Amendment Naming** to **Default Naming**. An amended invoice then gets the next number in the series.

You cannot save a Sales Invoice or a credit note with a longer number. It shows the message [Transaction Name must be 16 characters or fewer](../ewaybill-and-einvoice/troubleshooting#transaction-name-must-be-16-characters-or-fewer-to-meet-gst-requirements). The limit also applies to each other document that you generate an e-Waybill from.
