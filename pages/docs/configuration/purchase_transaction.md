---

description: Learn how to handle GST Purchase Transactions in India Compliance, covering the acquisition of goods or services, GST Asset Purchase, GST Expenses, Reverse Charge scenarios, and ITC Ineligibility handling.

og_title : GST Purchase Transactions - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/purchase_transaction

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "GST Purchase Transactions - India Compliance Documentation"
    description: "Learn how to handle GST Purchase Transactions in India Compliance, covering the acquisition of goods or services, GST Asset Purchase, GST Expenses, Reverse Charge scenarios, and ITC Ineligibility handling."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/purchase_transaction"
---


# GST Purchase Transactions
GST Purchase Transactions involve the acquisition of goods or services by a business from the supplier. Set up the GSTIN of your supplier and the required Tax Templates for the transactions for making GST-ready invoices!

## Purchase Invoice
1. Select the Supplier and Item.
2. Add the **Supplier Invoice No** and **Supplier Invoice Date**. **Supplier Invoice No** is mandatory unless the supplier is unregistered or you turn off **Require Vendor Document Reference for GST Purchases or Receipts** in GST Settings.
3. Check if the GSTIN of your Company and Supplier have been correctly set.
4. Check if the HSN Number has been set correctly in the Item.
5. Check the tax template. India Compliance selects **Input GST In-state** or **Input GST Out-state** from the place of supply.
6. Save and Submit the Invoice.

![GST Invoice](./assets/gst_purchase_invoice.gif)

::: tip
For a purchase that GST does not cover, such as goods bought abroad that never enter India, see [Out of Scope of GST](./out_of_scope_of_gst.md).
:::

## GST Asset Purchase
For purchasing a new asset:
1. Create an Asset Category.
2. Create a related Item with 'Is Fixed Asset' enabled and Asset Category for the item.
3. You can also enable the option 'Auto create Asset on Purchase' to create assets automatically. (Optional)

![Asset Auto Create](./assets/asset_item.png)

4. Then, Follow a Purchase Cycle (Purchase Order, Purchase Invoice Purchase Receipt etc.) for purchasing an asset.
5. Enter the Asset Location in the Items table of the Purchase Receipt or Purchase Invoice through which you are receiving the item.
6. On submission of Purchase Receipt, based on the auto-creation checkbox, the Asset will be created automatically.

## GST Expense 
A business may incur day-to-day expenses such as rent, telephone bills, internet bills, stationery, petty cash expenses, and so on, to carry out the operations. These expenses attract GST.

If you are a registered dealer and purchasing from another registered dealer, and paid GST at the time of payment or purchase, you are eligible to claim the Input Tax Credit.

To create a GST Expense Purchase Invoice:

1. Create an Item for the Expense.
2. Create a Purchase Invoice for the Expense.
3. Select the correct Expense Account in the Item.

![GST Expense](./assets/gst_expense.gif)

## Reverse Charge
Setting up reverse charge and posting reverse charge purchase invoices.

- ### Add reverse charge accounts in GST Settings

For a new company, India Compliance adds the **Input Tax CGST RCM**, **Input Tax SGST RCM** and **Input Tax IGST RCM** accounts to GST Settings as a **Purchase Reverse Charge** row. To use your own accounts, add a row with the account type **Purchase Reverse Charge**.

![GST Reverse Charge Settings](./assets/gst_reverse_charge_setting.png)

- ### Making purchase invoices liable to reverse charge

To book a purchase under reverse charge, follow the steps:

* Check **Reverse Charge Applicable** on the Supplier.
* Create the Purchase Invoice and add items as usual. **Is Reverse Charge** is checked from the Supplier.
* India Compliance selects **Input GST RCM In-state** or **Input GST RCM Out-state**. The template adds GST on the Input Tax accounts and deducts the same amount on the reverse charge accounts, so the net GST payable to the supplier is 0.

![Reverse Charge](./assets/reverse_charge_add.png)

![Reverse Charge](./assets/reverse_charge_deduct.png)

* Save and Submit. **ITC Classification** is set to **ITC on Reverse Charge** for you.

To use your own template, create a Tax Category and a Purchase Taxes and Charges Template with that category, and set the category on the Supplier. India Compliance selects the template of the Supplier's tax category first.

![Reverse Charge Tax Category](./assets/reverse_charge_tax_category.png)

![Supplier Tax Category](./assets/supplier_tax_category.png)

![Reverse Charge Template](./assets/reverse_charge_template.png)


## ITC Ineligibility

India Compliance reverses ITC with a GL Entry when you are not eligible to claim input tax credit.

### Configurations

* Set the **Default GST Expense Account** in the Company.

![Default GST Expense](./assets/default_gst_expense.png)

* If ITC is not eligible for specific items, enable **Is Ineligible for Input Tax Credit** in Item Taxes.

![Is Ineligible for ITC](./assets/is_ineligible_for_itc.png)

### What are the cases where ITC is ineligible? How are these cases handled in India Compliance?

**GSTR3B Extract**
![Cases for ITC Reversal GSTR3B](./assets/cases_for_itc_reversal_gstr_3b.png)

As per laws in India, ITC may be required to be *reversed* in the following cases:
- *Rules 38, 42, and 43 of CGST*: This is usually about sales made (eg: Input claims for Exempt sales). Such reversals can be handled in Journal Entry. This will be reported in 4B(1) of GSTR-3B.

- *Section 17(5) of CGST*: This is usually in relation to item purchased. Such reversals if it's defined for the item, can be handled in the Purchase Invoice automatically. For other cases (like personal use) it can be handled in Journal Entry. This will be reported in 4B(1) of GSTR-3B.

- *Other reasons*: Reversal can be handled in Journal Entry. This will be reported in 4B(2) of GSTR-3B.

- *ITC is restricted due to PoS (Place of Supply) rules*. As per these rules, ITC can only be claimed if the Place of Supply is the same as the State of Registration of the supplier.
    eg: If the place of supply is Maharashtra, then ITC cannot be claimed if the company is registered in Karnataka. Classic example: You booked a stay in Mumbai, but your company is registered in Karnataka. 

    Such cases are automatically handled in Purchase Invoice and ITC in such cases is reversed if claimed. This will then be reported in 4D(2) of GSTR-3B. 

    > Note: This will be handled irrespective of ITC eligibility set in Item.

**Journal Entry**
![ITC Reversal Journal Entry](./assets/itc_reversal_journal_entry.png)

**Purchase Invoice Item**
![Purchase Invoice Item ITC Reversal](./assets/purchase_invoice_item_itc_reversal.png)

**Purchase Invoice** (Reason Autoset)
![Reason for Ineligibility](./assets/reason_for_ineligibility.png)

### Which accounts are affected in case of ITC Reversal is done automatically?

Accounts affected will depend on the item.
- Expense items: Expense account will be debited proportionally.
- Stock items: The stock account will be debited proportionally and its value will be adjusted.
- Asset items: The asset account will be debited proportionally and its value will be adjusted.

Different workflows are taken care of and accounting would be done accordingly.
- Purchase Receipt --> Purchase Invoice: Item valuation is adjusted in Purchase Receipt. Input Reversal is done in Purchase Invoice.
- Only Purchase Invoice: Item valuation is adjusted in Purchase Invoice. Input Reversal is done in Purchase Invoice.
- Purchase Receipt --> Purchase Invoice --> Bill of Entry: Input Reversal is done in Bill of Entry. 
    
    Taxes are not known in the purchase receipt/purchase invoice. Hence valuation is **not** automatically updated for purchase receipt/purchase invoice. However, proportionate valuation is auto-populated when trying to create a Landed Cost Voucher from the Bill of Entry.

**Landed Cost Voucher**
![Autopopulated Landed Cost Voucher](./assets/autopopulated_landed_cost_voucher.png)

### Example use case with Purchase Invoice

**Purchase Invoice with Stock / Expense / Asset Item** (Items in Green are eligible for ITC)
![Purchase Invoice With Eligible and Ineligible Items](./assets/purchase_invoice_with_eligible_and_ineligible_items.png)

**GL Entry**
![GL Entry With Ineligible ITC](./assets/gl_entry_with_ineligible_itc.png)

