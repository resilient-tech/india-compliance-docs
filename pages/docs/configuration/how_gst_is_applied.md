---
description: How India Compliance picks the GST on each transaction, from the GST accounts and tax templates it creates for your company to item tax templates and GST treatment, and how to change them for another rate, a rate change or an item without ITC.

og_title : How India Compliance picks GST - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/how_gst_is_applied

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "How India Compliance picks GST - India Compliance Documentation"
    description: "How India Compliance picks the GST on each transaction, from the GST accounts and tax templates it creates for your company to item tax templates and GST treatment, and how to change them for another rate, a rate change or an item without ITC."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/how_gst_is_applied"
---

# How India Compliance picks GST

When you create a company, India Compliance creates its GST accounts, tax templates and item tax templates. On each transaction it picks a tax template from where the supply goes, and the rate from the item.

Read this page when you want to change what it picks: your own accounts, another rate, or an item you can't claim <Term>ITC</Term> on. For the steps you do once, see [Set up GST](./gst_setup).

## GST accounts {#gst-accounts}

India Compliance creates CGST, SGST and IGST accounts for the company and lists them in **GST Settings**, on the **Accounts** tab. A new company gets 4 rows: what you pay on purchases, what you charge on sales, and the reverse charge on each side.

![GST Settings Accounts tab with Resilient Tech's Input, Output and reverse charge rows](./assets/how_gst_is_applied_accounts.png)

India Compliance reads these rows to find the GST in every transaction: to check an invoice's accounts, work out taxable value and ITC, and fill your returns. Want your own accounts instead? Pick them in these rows. Add an **Output Refund** row if you [account for GST refunds](/blog/posts/gst-refund-accounting.md).

One set of accounts serves every rate and GSTIN of the company. Each account type has one row per company, and no account appears twice. Your GST reports still split the tax by rate and GSTIN.

## Tax templates {#tax-templates}

You get a sales and a purchase template for each kind of supply: within your state, to another state, and both again under reverse charge.

![Output GST In-state template with output CGST and SGST at 9% each](./assets/how_gst_is_applied_tax_templates.png)

On each transaction, India Compliance compares the state the supply comes from with the place of supply, and picks one.

| Resilient Tech, Gujarat | Template | GST |
| --- | --- | --- |
| Bills a client in Ahmedabad ₹1,00,000 | Output GST In-state | CGST ₹9,000 + SGST ₹9,000 |
| Bills a client in Mysuru ₹1,00,000 | Output GST Out-state | IGST ₹18,000 |
| Gets a ₹25,000 hosting bill from Frappe, Mumbai | Input GST Out-state | IGST ₹4,500 |

- Reverse charge: a supplier marked **Reverse Charge Applicable**, or a sale with **Is Reverse Charge** ticked, gets the reverse charge template. See [purchase transactions](./purchase_transaction).
- No template, so no GST: a transaction with your own GSTIN, an export without payment of GST, and a purchase from a composition or an unregistered supplier without reverse charge.
- A **Tax Category** on the transaction, from the customer or the supplier, wins: India Compliance uses that category's template.

The templates carry the company's **Default GST Rate**, 18% unless you picked another. A company you add later gets the same setup, at the **Default GST Rate** you pick when you create it.

Deleted a template or a GST account by mistake? On the company, click **Manage > Create Tax Template**.

![Company Manage menu with Create Tax Template](./assets/how_gst_is_applied_create_tax_template.png "India Compliance puts back what's missing.")

## Item tax templates and GST treatment {#item-tax-templates}

You start with an item tax template for 5%, 12%, 18% and 28%, and one each for nil-rated, exempted and non-GST supplies. Set an item's template in the **Taxes** table on its **Tax** tab, and every transaction taxes it at that rate.

![ERPNext Implementation item's Tax tab with GST 18% in its Taxes table](./assets/how_gst_is_applied_item_taxes.png)

**GST Treatment** on the template decides where the item lands in GSTR-1: taxable, nil-rated, exempted or non-GST.

![Item Tax Template GST 18% with GST Treatment Taxable and GST Rate 18](./assets/how_gst_is_applied_item_tax_template.png)

A sale to an SEZ unit or a customer abroad counts as zero-rated, whatever the template. An item with no template takes the rate of the transaction's tax template and counts as taxable, or as nil-rated when the invoice charges no GST.

## Add another rate {#another-rate}

Need a rate your templates don't cover? Add an item tax template with its **GST Treatment** and **GST Rate**, then click **Fetch GST Accounts**.

![Item tax template rows with CGST and SGST at 9% and IGST at 18% after Fetch GST Accounts](./assets/how_gst_is_applied_fetch_gst_accounts.png "Each GST account comes in: CGST and SGST at half the rate, IGST at the full rate.")

If a row's rate doesn't match, saving stops with **Invalid Tax Rates** and names the row.

## Change the rate for an HSN code {#rate-change}

When the rate for an HSN code changes, open the **GST HSN Code** and set the new template under **Taxes**.

![GST HSN Code 998314 with GST 18% under Taxes](./assets/how_gst_is_applied_hsn_code.png)

Then click **Update Taxes for Items** at the top. Every item with that code gets the template, in place of its own taxes.

## Items you can't claim ITC on {#ineligible-itc}

Buying something you can't claim ITC on? Tick **Is Ineligible for Input Tax Credit** on the item.

![Is Ineligible for Input Tax Credit on an item's Tax tab](./assets/how_gst_is_applied_ineligible_itc.png)

On a purchase, India Compliance moves its GST out of your input accounts, into the item's cost or the company's **Default GST Expense Account**.
