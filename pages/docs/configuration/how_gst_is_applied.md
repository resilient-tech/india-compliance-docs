---
description: "How India Compliance picks the GST on each transaction: CGST and SGST or IGST, the GST rate of each item, and your GST accounts. Change a rate, use your own accounts, or mark an item without ITC."

og_title : How India Compliance picks GST - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/how_gst_is_applied

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "How India Compliance picks GST - India Compliance Documentation"
    description: "How India Compliance picks the GST on each transaction: CGST and SGST or IGST, the GST rate of each item, and your GST accounts. Change a rate, use your own accounts, or mark an item without ITC."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/how_gst_is_applied"
---

# How India Compliance picks GST

On each transaction, India Compliance picks 3 things for you:

| What it picks | Where it comes from |
| --- | --- |
| [CGST and SGST, or IGST](#tax-templates) | The state of the seller and the place of supply |
| [The GST rate](#item-tax-templates) | The item tax template of the item |
| [The GST accounts](#gst-accounts) | The **Accounts** tab of **GST Settings** |

India Compliance creates the accounts and the templates when you create a company. This page shows how it picks the GST, and how you can change that. For the steps before your first invoice, see [Set up GST](./gst_setup).

## CGST and SGST, or IGST {#tax-templates}

India Compliance compares the state of the seller with the place of supply. Then it picks a tax template:

- If the 2 states are the same, the in-state template adds CGST and SGST.
- If the 2 states are different, or if you buy from or sell to an SEZ unit, the out-state template adds IGST.

::: example
Resilient Tech is in Gujarat:

| Transaction | Template | GST |
| --- | --- | --- |
| Invoice of ₹1,00,000 to Tanvi Agro Foods LLP in Gujarat | Output GST In-state | CGST ₹9,000 + SGST ₹9,000 |
| Invoice of ₹1,00,000 to Malnad Silkweave Pvt Ltd in Karnataka | Output GST Out-state | IGST ₹18,000 |
| Bill of ₹25,000 from Frappe Technologies Pvt Ltd in Maharashtra | Input GST Out-state | IGST ₹4,500 |
:::

![Output GST In-state template with output CGST and SGST at 9% each](./assets/how_gst_is_applied_tax_templates.webp)

The template changes in 2 cases:

- **Reverse charge:** if **Is Reverse Charge** is ticked on the transaction, India Compliance picks the reverse charge template. If **Reverse Charge Applicable** is ticked on the supplier, India Compliance ticks it on the purchase for you. See [Reverse charge](./reverse_charge).
- **Tax Category:** if the transaction has a **Tax Category** from the customer or the supplier, India Compliance picks the template of that category.

### Transactions without GST {#no-gst}

India Compliance adds no GST to these transactions:

- A transaction where the customer or the supplier has your GSTIN.
- A sale to a customer abroad or to an SEZ unit, if **Is Export With Payment of GST** is not ticked.
- A purchase from a composition supplier.
- A purchase from a supplier without a GSTIN, if it is not under reverse charge.

### Get a deleted template back {#create-tax-template}

If you delete a tax template or a GST account by mistake, open the company. Click **Manage**, then click **Create Tax Template**. India Compliance creates only what is missing.

## The GST rate {#item-tax-templates}

The rate comes from the item tax template of the item, or of its item group. If there is none, the item gets the rate of the tax template. That is the **Default GST Rate** that you select when you create the company. It is 18% if you do not change it.

India Compliance creates item tax templates for 5%, 12%, 18% and 28%. It also creates one each for nil-rated, exempted and non-GST supplies. To set the rate of an item, open its **Tax** tab and add a template in the **Taxes** table.

![Tax tab of the ERPNext Implementation item, with GST 18% in the Taxes table](./assets/how_gst_is_applied_item_taxes.webp)

The template also decides where the item goes in GSTR-1:

| Sale | In GSTR-1 |
| --- | --- |
| Item with an item tax template | The **GST Treatment** of the template: taxable, nil-rated, exempted or non-GST |
| Item without an item tax template | Taxable |
| Taxable item on an invoice without GST | Nil-rated |
| Any item to a customer abroad or to an SEZ unit | Zero-rated |

### Add another rate {#another-rate}

1. Create an Item Tax Template. Select its **GST Treatment** and enter its **GST Rate**.
2. Click **Fetch GST Accounts**. India Compliance adds your GST accounts, with half the rate for CGST and SGST and the full rate for IGST.
3. Click **Save**. Then add the template in the **Taxes** table of each item.

![Item tax template with CGST and SGST at 9% and IGST at 18%](./assets/how_gst_is_applied_fetch_gst_accounts.webp)

### Change the rate of an HSN code {#rate-change}

1. Open the code in **GST HSN Code**. In the **Taxes** table, select the new item tax template. Click **Save**.
2. Click **Update Taxes for Items**, then click **Yes**. India Compliance replaces the taxes of all the items that have this code.

![GST HSN Code 998314 with GST 18% in the Taxes table](./assets/how_gst_is_applied_hsn_code.webp)

### Mark an item without ITC {#ineligible-itc}

If you cannot claim <Term>ITC</Term> on an item, tick **Is Ineligible for Input Tax Credit** on its **Tax** tab. When you buy the item, India Compliance takes its GST out of your input accounts. The GST goes to the cost of the item, or to the **Default GST Expense Account** of the company.

## The GST accounts {#gst-accounts}

A new company has 4 rows on the **Accounts** tab of **GST Settings**:

- **Input:** the GST that you pay on purchases.
- **Output:** the GST that you charge on sales.
- **Purchase Reverse Charge** and **Sales Reverse Charge:** the GST under [reverse charge](./reverse_charge#accounts).

![Accounts tab of GST Settings with the Input, Output and reverse charge rows of Resilient Tech](./assets/how_gst_is_applied_accounts.webp)

India Compliance finds the GST in each transaction from these accounts. It uses them to check your invoices, to calculate the taxable value and the ITC, and to prepare your returns.

To use your own accounts, select them in these rows. Each company can have only 1 row for each account type, and you can use an account only once.

You need only 1 set of accounts for all your rates and GSTINs. The GST reports show the GST for each rate and each GSTIN.

If you record GST refunds, add an **Output Refund** row. See [GST refund accounting](/blog/posts/gst-refund-accounting.md).

## If something goes wrong

::: details Please make sure account tax rates are in sync with GST rate mentioned.
**Why:** an account in the item tax template has a rate that does not match the **GST Rate**.

**Fix:** the message shows the correct rate for each row. Enter that rate and save again. If the old rate has a minus sign, keep the minus sign.
:::
