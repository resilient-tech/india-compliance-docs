---
description: Record a supplier's GST bill as a Purchase Invoice in ERPNext. India Compliance adds the GST, handles reverse charge and the GST that a bank charges on foreign currency, and reverses the ITC that you cannot claim.

og_title : Record a GST purchase - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/purchase_transaction

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Record a GST purchase - India Compliance Documentation"
    description: "Record a supplier's GST bill as a Purchase Invoice in ERPNext. India Compliance adds the GST, handles reverse charge and the GST that a bank charges on foreign currency, and reverses the ITC that you cannot claim."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/purchase_transaction"
---

# Record a GST purchase

When a supplier bills you, record the bill as a Purchase Invoice. India Compliance adds the GST, and your GSTR-3B includes the <Term>ITC</Term>.

![Hosting bill from Frappe recorded as a Purchase Invoice and submitted with IGST of ₹4,500](./assets/purchase_transaction.webm "The example on this page: Frappe Technologies Pvt Ltd, in Maharashtra, bills Resilient Tech, in Gujarat, ₹25,000 for hosting.")

## Before you begin

- Add the supplier [with its GSTIN and address](./gst_setup#customers-and-suppliers).

## Record the bill {#purchase-invoice}

::: steps

### Select the supplier

On a new **Purchase Invoice**, select the **Supplier**.

### Enter the number of the bill

Enter the number on the bill in **Supplier Invoice No**. Enter its date in **Supplier Invoice Date**. India Compliance uses them to match the bill with your <Term>GSTR-2B</Term>.

Only a bill from an unregistered supplier does not need the number.

![Purchase Invoice from Frappe Technologies Pvt Ltd with the Supplier Invoice No FT/26-27/0687 and the Supplier Invoice Date 01-12-2026](./assets/purchase_transaction_bill.png)

### Add the items

Select the item. Enter the quantity and the rate. India Compliance selects a tax template from the state of the supplier, and adds the GST.

| The supplier is in | Template | GST on ₹25,000 at 18% |
| --- | --- | --- |
| Your state | Input GST In-state | CGST ₹2,250 + SGST ₹2,250 |
| Another state | Input GST Out-state | IGST ₹4,500 |

![Purchase Taxes and Charges with the template Input GST Out-state and IGST of ₹4,500 at 18%](./assets/purchase_transaction_taxes.png)

### Check the GSTINs and the place of supply

Open the **Address & Contact** tab. Check the **Supplier GSTIN** under **Supplier Address**. Then check the **Company GSTIN** and the **Place of Supply** under **Company Billing Address**.

![Company Billing Address with the Company GSTIN of Resilient Tech and the Place of Supply 24-Gujarat](./assets/purchase_transaction_gstins.png)

### Save and submit

Click **Save**, then click **Submit**.

:::

::: check
The invoice from Frappe has ₹4,500 in your input IGST account. Its total is ₹29,500.
:::

If you find a wrong address after you submit, see [The address on a submitted invoice is wrong](../miscellaneous/transaction_validations#wrong-address-on-submitted-invoice).

If GST does not cover the purchase, such as goods that never enter India, see [Out of Scope of GST](./out_of_scope_of_gst). If you import goods, see [Import goods with a Bill of Entry](./import_and_bill_of_entry).

If you return goods, or the supplier sends a credit note, see [Credit notes and debit notes](./credit_and_debit_notes#purchase-return).

## Buy an asset {#gst-asset-purchase}

1. Create an **Asset Category**, for example Computers.
2. Create an item for the asset. Tick **Is Fixed Asset** and select the **Asset Category**.
3. If you want ERPNext to create the Asset for you, also tick **Auto create assets on purchase**. Then select the **Asset Naming Series**.

   ![Item Laptop with Is Fixed Asset and Auto create assets on purchase ticked, and the Asset Category Computers](./assets/purchase_transaction_stills_asset.png)

4. Record a Purchase Receipt. If you receive the asset with the bill, record a Purchase Invoice with **Update Stock** ticked.
5. In the row of the item, enter the **Asset Location**. Then submit.

If you ticked **Auto create assets on purchase**, ERPNext creates the Asset when you submit. If not, create the Asset yourself.

## Record an expense {#gst-expense}

Use this for rent, internet, stationery and other day-to-day costs.

1. Create an item for the expense. Clear **Maintain Stock**.
2. On the **Accounting** tab of the item, under **Item Defaults**, select the **Default Expense Account**.
3. [Record the bill](#purchase-invoice) with this item.
4. Open the row of the item. Check the account in **Expense Head**.

   ![Row of the item Office Rent on a Purchase Invoice with the Expense Head Office Rent - RT](./assets/purchase_transaction_stills_expense.png)

## Record the GST that a bank charges on foreign currency {#bank-gst-on-foreign-currency}

When a client abroad pays you, your bank converts the money to rupees. The bank charges GST on this service, but it does not bill a fee. The GST rules set the value of the service. The bank debits only the GST from your account, and you can claim this GST as ITC.

The rules let a bank use slabs. For up to ₹1,00,000, the value is 1% of the rupees, and at least ₹250. The GST invoice of the bank shows the value.
<small>Source: [Rule 32 of the CGST Rules, CBIC](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter4/rule32_v1.00.html)</small>

::: example
A client abroad pays Resilient Tech USD 1,000. Aranya Bank Ltd converts it at ₹90, to ₹90,000. The value is 1% of ₹90,000, which is ₹900. So the bank debits GST of ₹162, at 18%.
:::

1. Add the bank as a supplier [with its GSTIN and address](./gst_setup#customers-and-suppliers).
2. Create an item for the service, such as Forex Conversion Charges, with the SAC 997157. In its **Default Expense Account**, select **Bank Charges**.
3. [Record the bill](#purchase-invoice) with the number and the date of the GST invoice of the bank. In the row of the item, enter the value in **Rate**: 900.

   ![Items table of the bill from Aranya Bank Ltd with Forex Conversion Charges at ₹900](./assets/purchase_transaction_stills_forex_item.png)

4. India Compliance adds CGST and SGST of ₹81 each. In **Purchase Taxes and Charges**, add a row. Select **Actual** in **Type** and **Bank Charges** in **Account Head**, and enter 900 in **Amount**. Then open the row, and select **Deduct** in **Add or Deduct**. This row takes the ₹900 off again, because the bank did not charge it to you.

   ![Purchase Taxes and Charges with CGST and SGST of ₹81 each and a Bank Charges row that deducts ₹900](./assets/purchase_transaction_stills_forex_taxes.png)

5. Tick **Is Paid**, because the bank has already debited the GST. On the **Payments** tab, select your bank account in **Cash/Bank Account**.
6. Submit the invoice.

   ![Totals of the bill from Aranya Bank Ltd with a Grand Total of ₹162 and nothing outstanding](./assets/purchase_transaction_stills_forex_totals.png)

::: example
The total of the bill is ₹162, the GST alone. The Bank Charges account gets ₹900 and gives back ₹900, so its balance does not change. The ₹162 is ITC in Table 4(A)(5) of GSTR-3B, and the bill matches the invoice that the bank reports in your GSTR-2B.
:::

## Record a bill under reverse charge {#reverse-charge}

Under <Term k="rcm">reverse charge</Term>, you pay the GST to the government in place of the supplier.

::: example
A lawyer bills Resilient Tech ₹10,000.
:::

1. On the Supplier, open the **Tax** tab. Tick **Reverse Charge Applicable**.

   ![Tax tab of the Supplier Meera Trivedi with Reverse Charge Applicable ticked](./assets/purchase_transaction_stills_supplier.png)

2. [Record the bill](#purchase-invoice). India Compliance ticks **Is Reverse Charge** on the invoice. If only 1 bill of the supplier is under reverse charge, tick it yourself on that invoice.
3. Check the GST rows. The first 2 rows add the GST to your input accounts. The last 2 rows deduct the same amount, and book it as the GST that you owe.

   ![Purchase Taxes and Charges with CGST and SGST of ₹900 each added in the input accounts and deducted in the RCM accounts, a total of ₹10,000](./assets/purchase_transaction_stills_reverse_charge.png)

4. Submit the invoice. You pay this supplier ₹10,000, with no GST.

India Compliance sets the **ITC Classification** to **ITC on Reverse Charge**. For a service from abroad, it sets **Import Of Service**.

For the entry that India Compliance books, how you pay this GST and where it shows in your returns, see [Reverse charge](./reverse_charge).

If you pay the GST on bills from unregistered suppliers, India Compliance can tick **Is Reverse Charge** for you. Turn on **Enable Reverse Charge for Purchase from Unregistered Supplier** in [GST Settings](./gst_setup#general-settings). It applies to a bill above the **Invoice Value Threshold for Reverse Charge**, ₹5,000 by default.

### Use your own reverse charge accounts {#add-reverse-charge-accounts-in-gst-settings}

A new company already has its reverse charge accounts. To use other accounts, open the **Accounts** tab of **GST Settings**. Change the accounts in the **Purchase Reverse Charge** row.

![GST Settings Accounts tab with the 3 accounts in the Purchase Reverse Charge row](./assets/purchase_transaction_stills_accounts.png)

### Use your own reverse charge template {#making-purchase-invoices-liable-to-reverse-charge}

1. Create a **Tax Category**, for example Reverse Charge.
2. Create a **Purchase Taxes and Charges Template** and select this **Tax Category**. Add a row for each input account, with **Add** in **Add or Deduct**. Add a row for each reverse charge account at the same rate, with **Deduct**.

   ![Purchase Taxes and Charges Template with Add in the rows of the input accounts and Deduct in the rows of the RCM accounts](./assets/purchase_transaction_stills_template.png "To see Add or Deduct in the table, add the column with the gear icon. Or open the row.")

3. On the Supplier, select the **Tax Category** on the **Tax** tab. Keep **Reverse Charge Applicable** ticked.

## Record ITC that you cannot claim {#itc-ineligibility}

If you cannot claim the ITC on a purchase, the GST is a cost. It goes out of your input accounts.

### Find your case {#what-are-the-cases-where-itc-is-ineligible-how-are-these-cases-handled-in-india-compliance}

| Why you cannot claim the ITC | What to do | Row in GSTR-3B |
| --- | --- | --- |
| The law blocks ITC on the item, such as a team lunch | [Mark the item](#configurations) | Table 4(B)(1) |
| You used the purchase for exempt sales or for personal use | [Reverse the ITC](./other_transaction#reversal-of-input-tax-credit) with a Journal Entry | Table 4(B)(1) |
| You can claim it again later, such as a bill that you did not pay in 180 days | [Reverse the ITC](./other_transaction#reversal-of-input-tax-credit) with a Journal Entry | Table 4(B)(2) |
| The place of supply is not the state of your GSTIN, such as a hotel stay in Mumbai for a company in Gujarat | Set the **Place of Supply** of the Purchase Invoice to the state of the hotel | Table 4(D)(2) |

<small>Source: [Circular 170/02/2022-GST, CBIC](https://cbic-gst.gov.in/pdf/Circular-170-02-2022-GST.pdf)</small>

In the last case, you cannot claim the ITC on any item of the invoice. India Compliance reverses all of it, also for items that you did not mark.

![Table 4 of GSTR-3B on the GST Portal, with rows 4(B)(1), 4(B)(2) and 4(D)(2) for this ITC](./assets/cases_for_itc_reversal_gstr_3b.png)

### Mark the item {#configurations}

1. On the **Tax** tab of the item, tick **Is Ineligible for Input Tax Credit**.

   ![Tax tab of the item Team Lunch with Is Ineligible for Input Tax Credit ticked](./assets/purchase_transaction_stills_blocked_item.png)

2. [Record the bill](#purchase-invoice). The row of the item has the same tick, under **Description**. If the rule is different for this bill, change the tick in the row.

   ![Row of Team Lunch on a Purchase Invoice with Is Ineligible for Input Tax Credit ticked](./assets/purchase_transaction_stills_blocked_row.png)

3. Save the invoice. On the **More Info** tab, under **GST Details**, check the **Reason for Ineligibility**.

   ![Reason for Ineligibility with the value Ineligible As Per Section 17(5)](./assets/purchase_transaction_stills_reason.png)

The company needs a **Default GST Expense Account**, on its **Accounts** tab. India Compliance sets it for a new company.

### See where the GST goes {#which-accounts-are-affected-in-case-of-itc-reversal-is-done-automatically}

| Item | Account that takes the GST |
| --- | --- |
| Expense | The **Expense Head** of the row |
| Stock | The stock account. The value of the stock increases. |
| Asset | The asset account. The value of the asset increases. |

For stock and assets, the documents that you record decide where this happens:

| You record | The item value increases in | The ITC is reversed in |
| --- | --- | --- |
| A Purchase Invoice with **Update Stock** | The Purchase Invoice | The Purchase Invoice |
| A Purchase Receipt, then a Purchase Invoice | The Purchase Receipt | The Purchase Invoice |
| An import with a Bill of Entry | A Landed Cost Voucher | The Bill of Entry |

For an [import](./import_and_bill_of_entry#landed-cost-voucher), open the Bill of Entry and click **Create > Landed Cost Voucher**. India Compliance fills the customs duty and the GST that you cannot claim.

![Landed Cost Voucher for imported earbuds with ₹4,000 in Customs Duty Expense and ₹7,920 in GST Expense](./assets/purchase_transaction_stills_landed_cost.png)

::: example
Rudra Facility Services Pvt Ltd bills Resilient Tech for housekeeping and for a team lunch. The law blocks the ITC on the lunch.

![Purchase Invoice with Housekeeping at ₹10,000 and Team Lunch at ₹8,000](./assets/purchase_transaction_stills_blocked_bill.png)

| Item | Amount | GST | You claim |
| --- | --- | --- | --- |
| Housekeeping | ₹10,000 | ₹1,800 at 18% | ₹1,800 |
| Team Lunch | ₹8,000 | ₹400 at 5% | Nothing |

Entertainment Expenses takes the lunch and its GST: ₹8,400. Each input account gets ₹1,100 and gives back ₹200. So it keeps ₹900, the GST on the housekeeping.

![General Ledger of the invoice with ₹8,400 in Entertainment Expenses and ₹200 credited to each input account](./assets/purchase_transaction_stills_ledger.png)
:::

## If something goes wrong

::: details As per your GST Settings, Bill No is mandatory for Purchase Invoice.
**Fix:** enter the number of the bill in **Supplier Invoice No**. If you do not want this check, clear **Require Vendor Document Reference for GST Purchases or Receipts** in **GST Settings**.
:::

::: details Reverse Charge is not applicable on Import of Goods
**Why:** the supplier is abroad or is an SEZ unit, and the invoice has goods. You pay the GST on these goods at customs.

**Fix:** delete the rows of the goods, because they lock **Is Reverse Charge**. Clear **Is Reverse Charge**, then add the rows again. After you submit the invoice, [create the Bill of Entry](./import_and_bill_of_entry) to record the GST.
:::

::: details Please set Default GST Expense Account in Company …
**Why:** the invoice has ITC that you cannot claim, and the company has no account for it.

**Fix:** open the company from the link in the message. On the **Accounts** tab, select the **Default GST Expense Account**.
:::

For the other messages, see [Fix GST errors on invoices](../miscellaneous/transaction_validations).
