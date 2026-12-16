---
description: "Why GST comes out wrong on an invoice, and what each GST error means when you save or submit one: item tax templates, GST accounts, HSN/SAC codes, GSTINs, place of supply and invoice numbers."
og_title : Fix GST errors on invoices - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/miscellaneous/transaction_validations

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Fix GST errors on invoices - India Compliance Documentation"
    description: "Why GST comes out wrong on an invoice, and what each GST error means when you save or submit one: item tax templates, GST accounts, HSN/SAC codes, GSTINs, place of supply and invoice numbers."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/miscellaneous/transaction_validations"
---

# Fix GST errors on invoices

Is the GST on an invoice wrong, or won't the invoice save? Search this page for the first words of the message.
The cause and the fix are right under it. Orders, receipts and delivery notes show the same messages.

For an address, e-Invoice or e-Waybill message, see [Fix e-Invoice and e-Waybill errors](../ewaybill-and-einvoice/troubleshooting). For a filed period, see [Fix GST returns errors](../gst-reports/troubleshooting#gstr-3b-and-filed-periods).

## Item tax templates

### The GST rate on the invoice is wrong {#wrong-gst-amount}

You won't see a message for this one. Resilient Tech sells 100 event T-shirts for ₹40,000. GST on them is 5%, so the invoice needs ₹2,000 of GST. It has ₹7,200.

![Sales Invoice for 100 T-shirts at ₹400, with SGST and CGST of ₹3,600 each](./assets/gst_errors_wrong_amount.png "SGST and CGST of ₹3,600 each: the T-shirts are taxed at 18%.")

Open the item's row and look at **Item Tax Template**.

![T-shirt row with an empty Item Tax Template](./assets/gst_errors_row.png "Nothing here says 5%, so the T-shirts get the invoice's 18%.")

- It's empty, like the T-shirts'? The item has no template that fits this invoice. [Find out why](#template-not-picked).
- It's for another rate? Correct it under **Taxes** on the item, or on its item group if the item has none. Then save the invoice, and ERPNext swaps in the new one. When the rate for an HSN code changes, [update all its items at once](../configuration/how_gst_is_applied#rate-change).
- It's the right one, and the rate is still wrong? [An account is missing from the template](#missing-gst-account).

Already submitted the invoice? Cancel it, amend it and fix the new draft. If its e-Invoice is [more than 24 hours old](../ewaybill-and-einvoice/troubleshooting#e-invoice-can-only-be-cancelled-upto-24-hours-after-it-is-generated), make a credit note and bill again.

### The item's tax template isn't picked {#template-not-picked}

**Why:** ERPNext looks under **Taxes** on the item, then on its item group and the groups above that. When no template there fits the invoice, the item takes the rate of the invoice's own tax template.

![T-shirt's Taxes table with the GST 5% template and a Tax Category of In-State](./assets/gst_errors_item_taxes.png "This template waits for an invoice with the Tax Category In-State. Resilient Tech's invoice has none.")

Check the template's row against the invoice:

- **Tax Category** is the same on both, or empty on both.
- **Valid From** isn't after the invoice date, or after the supplier's invoice date on a purchase. If 2 rows fit, the later date wins.
- The price is between **Minimum Net Rate** and **Maximum Net Rate**, when a maximum is set.
- The template is enabled, and belongs to the same company as the invoice.

**Fix:** Correct the row and save the item. For the T-shirts, clear the **Tax Category**. Then pick the template in the item's row on the invoice.

![Taxes table after the fix, with a Tax Rate of 9 and amounts of ₹1,000 each](./assets/gst_errors_fixed.png "GST is now ₹2,000. Go by the amount: Tax Rate keeps showing the 9% of the invoice's template.")

You rarely need a tax category: India Compliance already tells in-state from out-state by the **Place of Supply**. If the invoice has one you don't need, clear it there, on the customer or supplier, and on their address. If you do need it, add a row with that category under **Taxes** on the item.

### Item Row #1: GST Account Output Tax CGST - RTL is missing in Item Tax Template GST 5% Apparel - RTL {#missing-gst-account}

![Invalid Item Tax Template message on a Sales Invoice, naming SGST and CGST](./assets/gst_errors_missing_account.png "The hoodies' 5% template doesn't have SGST or CGST, so they're taxed at 18%.")

**Why:** The template has no rate for an account this invoice uses, so the item takes the invoice's rate for it. The invoice still saves, with the wrong GST.
**Fix:** Open the item tax template, click **Fetch GST Accounts** and save. The invoice corrects itself the next time you save or submit it.

![Item tax template with only an IGST row, and the Fetch GST Accounts button](./assets/gst_errors_fetch_accounts.png "It had IGST only. The button adds every missing account at the right rate.")

### Cannot charge GST on Non-Taxable Items.

![Invalid Items message on an invoice for printed user guides](./assets/gst_errors_non_taxable.png "Resilient Tech's printed guide is exempt, and the invoice charges 18% on it.")

**Why:** The item's template is nil-rated, exempted or non-GST, but it's missing the accounts this invoice uses. The invoice's rate applies instead.
**Fix:** Open the item tax template, click **Fetch GST Accounts**, which adds them at 0%, and save. Then save the invoice again. If the item is taxable after all, pick its taxable template in the item's row.

### No GST is being charged on Taxable Items.

**Why:** The item's template is taxable, but it's missing the accounts this invoice uses, and the invoice's own tax template has them at 0%.
**Fix:** Open the item tax template, click **Fetch GST Accounts** and save. Then save the invoice again.

### Row 1: Item Tax template updated as per validity and rate applied

**Why:** The template in the row doesn't fit the item at this date and price, so ERPNext replaced it with one that does. A T-shirt with one template up to ₹2,500 and another above it gets this when its price crosses ₹2,500.
**Fix:** If the new template is right, carry on: the invoice is saved. If it isn't, correct the rows under **Taxes** on the item.

## GST rows on the invoice

### There's no GST on the invoice

**Why:** The taxes table is empty. The invoice still saves, and GSTR-1 counts its taxable items as nil-rated. India Compliance leaves it empty [when GST doesn't apply](../configuration/how_gst_is_applied#tax-templates), and when your tax template is disabled or deleted.
**Fix:** If GST applies, pick the tax template: in-state when the seller's state is the **Place of Supply**, out-state when it isn't. If there's none to pick, enable yours or [create it again](../configuration/how_gst_is_applied#tax-templates).

### GST isn't charged on freight

**Why:** The GST rows are set to **On Net Total**, which is the total of the items alone.
**Fix:** In the taxes table, put the freight row above the GST rows. On every GST row, set **Type** to **On Previous Row Total** and **Reference Row #** to the freight's row number.

![Taxes table with freight of ₹1,000 in row 1 and both GST rows set to On Previous Row Total](./assets/gst_errors_freight.png "₹1,000 of freight on the T-shirts: GST is now 5% of ₹41,000, so ₹1,025 each.")

### GST amounts do not match the calculated values based on tax rates for the following Item rows

**Why:** The GST in the taxes table is more than ₹1 away from the item's rate on its taxable value. Usually, one GST row includes freight and the other doesn't.
**Fix:** Give every GST row the same **Type** and **Reference Row #**. If you typed or imported the GST amounts, pick the tax template again to work them out afresh.

### Tax Row #1: Charge Type is set to Actual.

**Why:** The GST row has an amount and no rate, so India Compliance can't split it by item for your returns.
**Fix:** Set the row's **Type** to **On Net Total** and enter the **Tax Rate**.

## GST accounts {#proper-gst-account}

### Row #1: Cannot charge CGST/SGST for inter-state supplies

![Invalid GST Account message on a Sales Invoice to Malnad Silkweave in Karnataka](./assets/gst_errors_inter_state.png "Malnad Silkweave is in Karnataka, and the invoice has the in-state template.")

**Why:** The seller's state isn't the **Place of Supply**, or the other party is an SEZ unit, so only IGST applies. "Cannot charge IGST for intra-state supplies" is the reverse.
**Fix:** If the **Place of Supply** is right, pick the out-state tax template. If it's wrong, correct the customer's or supplier's address and pick them again.

Booking a hotel bill from another state? Set **Place of Supply** to the hotel's state, and its CGST and SGST go through. India Compliance [marks the ITC as restricted](../configuration/purchase_transaction#itc-ineligibility).

### Row #1: Output Tax IGST - RTL is not a valid GST account for this transaction

![Invalid GST Account message on Frappe's Purchase Invoice, naming Output Tax IGST](./assets/gst_errors_invalid_account.png "A bill from Frappe with the IGST account Resilient Tech uses for sales.")

**Why:** A sale takes your output accounts and a purchase takes your input accounts. This row has one from the other side.
**Fix:** Pick the tax template again, which brings the right accounts back. If you use your own accounts, check that each one is under the right **Account Type** in [GST Settings](../configuration/how_gst_is_applied#gst-accounts).

### Cannot charge GST in Row #1 since purchase is from a Supplier without GSTIN

**Why:** A supplier without a GSTIN can't charge GST, and the bill isn't marked as reverse charge.
**Fix:** Clear the tax template and the GST rows. If you pay the GST yourself, tick **Is Reverse Charge** instead. If the supplier is registered, add the GSTIN to their address and pick the supplier again.

"Cannot claim Input GST in Row #1" means the supplier is under the Composition Scheme and can't charge GST either. "Company GSTIN and Party GSTIN are same" means you're moving goods to your own branch, which isn't a sale. Clear the tax template and the GST rows for both.

### Cannot charge GST in Row #1 since export is without payment of GST

**Why:** The buyer is abroad or an SEZ unit, and the invoice isn't marked as an export with GST.
**Fix:** Exporting under an LUT? Clear the tax template and the GST rows. Paying IGST and claiming a refund? Tick **Is Export With Payment of GST**.

### Booked reverse charge is not equal to applied tax amount

**Why:** Under reverse charge, the GST added and the GST deducted must cancel out. They don't when the item tax template has your GST accounts but not the reverse charge ones: one side is at 5%, the other at 18%.
**Fix:** Open the item tax template, click **Fetch GST Accounts** and save. Then save the bill again. If you edited the GST rows yourself, pick the reverse charge tax template again.

## HSN/SAC codes {#hsn-code}

### HSN/SAC code should be 6 or 8 digits long for the following row numbers

![Invalid HSN/SAC message on a Sales Invoice for annual support](./assets/gst_errors_hsn.png "Annual support is on the invoice with 9983, a 4-digit code.")

**Why:** The code is shorter than **Minimum HSN/SAC Code Digits** in **GST Settings**. A draft saves with this warning. Submitting stops with "HSN/SAC must exist and should be 6 or 8 digits long", also for a row with no code.
**Fix:** Pick a longer code in the row's **HSN/SAC**, and on the item for next time. [How many digits you need](../configuration/gst_setup#hsn-codes) depends on your turnover.

## GSTIN and place of supply

### Please set Company Address Name to ensure Company GSTIN is fetched in the transaction.

**Why:** The invoice takes your GSTIN from your company's address, and it has none. On a purchase, the message names the billing address.
**Fix:** Pick your company's address. If there's none to pick, [add it with its GSTIN](../configuration/gst_setup#company-gstin-and-address).

### GST Category should be one of Unregistered or Overseas

**Why:** The invoice has a category for registered parties, such as **Registered Regular**, and no GSTIN.
**Fix:** Add the GSTIN to the party's address, or set its **GST Category** to **Unregistered**. Then pick the party again. "GST Category cannot be Unregistered for party with GSTIN" is the reverse.

### Party GSTIN … is cancelled on …

**Why:** The GST Portal has this GSTIN as cancelled on or before the invoice date. When you pick the party, the same message reads "Billing Address GSTIN is Cancelled from …", or "Supplier GSTIN" on a purchase.
**Fix:** Ask the party for their current GSTIN. If the portal shows it as active again, click the refresh icon under the GSTIN on the invoice, and save.

### As per your GST Settings, Bill No is mandatory for Purchase Invoice.

**Why:** **Supplier Invoice No** is empty. Purchase reconciliation needs it to find the bill in GSTR-2B.
**Fix:** Enter the number printed on the supplier's bill.

## Invoice numbers

### Naming Series should not exceed 16 characters for GST {#document-name}

![Document Naming Settings with the 16-character banner above the Sales Invoice series](./assets/gst_errors_naming_series.png "SINV-.YY.- gives SINV-26-00012, which fits. ACC-SINV-.YYYY.- gives ACC-SINV-2026-00012, 19 characters.")

**Why:** An invoice number can have 16 characters at most. It starts with a letter or a digit, and the only other characters it can have are `-` and `/`.
**Fix:** Keep each series to 14 characters with its digits, because an amended invoice adds 2 more: SINV-26-00012-1. Want all 16? Set **Default Amendment Naming** to **Default Naming**, and an amended invoice takes the next number instead.

A Sales Invoice with a longer number won't save: [see that message](../ewaybill-and-einvoice/troubleshooting#transaction-name-must-be-16-characters-or-fewer-to-meet-gst-requirements). The limit also covers any other document you generate an e-Waybill from.

::: info Legal basis
[Rule 46(b) of the CGST Rules 2017](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule46_v1.00.html): every tax invoice carries a consecutive number of up to 16 characters, made of letters, digits, hyphens and slashes, and unique in the financial year. Rule 53 asks the same of credit and debit notes. In force from 1 Jul 2017. Checked 16 Dec 2026.
:::
