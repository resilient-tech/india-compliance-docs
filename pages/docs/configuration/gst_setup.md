---
description: What India Compliance sets up for GST when you create a company in ERPNext, and what to check once when you start, from the company GSTIN and HSN/SAC codes to GST accounts, tax templates, item tax templates and GST Settings.

og_title : Configuring GST in ERPNext - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/gst_setup

changes:
  - v: 16
    text: GST India is a top-level icon on the desk. On version 15 it sits under Accounting.

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Configuring GST in ERPNext - India Compliance Documentation"
    description: "What India Compliance sets up for GST when you create a company in ERPNext, and what to check once when you start, from the company GSTIN and HSN/SAC codes to GST accounts, tax templates, item tax templates and GST Settings."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/gst_setup"
---

# GST setup

Create a company with its <Term>GSTIN</Term>, and India Compliance sets up its GST accounts and tax templates. From then on, it fills the right GST on every invoice.

Go through this page once, when you start: check the company's GST details, add HSN/SAC codes to your items, and turn on the GST Settings your business needs.

![Sales Invoice to a Gujarat client with Output GST In-state: CGST ₹9,000 and SGST ₹9,000 on ₹1,00,000](./assets/gst_setup_invoice.png "Resilient Tech and its client are both in Gujarat, so India Compliance picks CGST and SGST.")

Resilient Tech LLP, in Vadodara, bills a client in Ahmedabad ₹1,00,000 for ERPNext implementation. India Compliance picks the in-state template: CGST ₹9,000 and SGST ₹9,000, a total of ₹1,18,000. Nobody had to pick a template or a rate.

## Company GSTIN and address

Enter the company's GSTIN in the setup wizard, or later on the company. India Compliance fills **PAN** and **GST Category** from it.

![Company with its GSTIN, the PAN and GST Category filled from it](./assets/gst_setup_company.png)

Every invoice takes your GSTIN from the company's address. If the setup wizard skipped it, add the address with the GSTIN and the **State** it belongs to.

::: details First 2 digits of GSTIN should match with State Number
**Why:** the address's state doesn't match the GSTIN's. **Fix:** pick the GSTIN's state. Resilient Tech's GSTIN starts with 24, so its address is in Gujarat.
:::

A company you add later gets the same setup, at the **Default GST Rate** you pick when you create it. Deleted a template or a GST account by mistake? On the company, click **Manage > Create Tax Template**. India Compliance puts back what's missing.

## HSN/SAC codes {#hsn-codes}

Each item you sell needs an <Term k="hsn">HSN</Term> or SAC code: India Compliance prints it on the invoice and groups your sales by it in GSTR-1. In the item's **HSN/SAC** field, type the code or a word from its description, then pick from the 18,000+ built-in codes.

![ERPNext Implementation item with SAC 998314](./assets/gst_setup_item.png)

Set a code on an item group, and its items with no code of their own take it.

**Validate HSN/SAC Code in Sales Items and Transactions** is on by default. With it, you can't save an item for sale without a code, or submit a sale whose codes are missing or have fewer digits than **Minimum HSN/SAC Code Digits**: 6 by default. Set it to 4 if your aggregate turnover last year was ₹5 crore or less.

::: info Legal basis
Rule 46 of the CGST Rules 2017, with [Notification 78/2020-Central Tax](https://gstcouncil.gov.in/sites/default/files/2024-05/notfctn-78-central-tax-english-2020.pdf). Applies to tax invoices from 1 Apr 2021: 4 digits of HSN for aggregate turnover up to ₹5 crore in the previous financial year, 6 digits above it. Up to ₹5 crore, an invoice to an unregistered buyer can leave the code out. Checked 15 Dec 2026.
:::

::: details HSN/SAC must exist and should be 6 or 8 digits long for the following row numbers
**Why:** an item on the sale has no code, or a shorter one. **Fix:** set the code on the item row, or on the item for next time, and submit again.
:::

## GST accounts {#gst-accounts}

India Compliance creates CGST, SGST and IGST accounts for the company and lists them in **GST Settings**, on the **Accounts** tab. It reads these rows to find the GST in every transaction: to check an invoice's accounts, work out taxable value and <Term>ITC</Term>, and fill your returns.

![GST Settings Accounts tab with Resilient Tech's Input, Output and reverse charge rows](./assets/gst_setup_accounts.png)

A new company gets 4 rows: what you pay on purchases, what you charge on sales, and the reverse charge on each side. Want your own accounts instead? Pick them in these rows. Add an **Output Refund** row if you [account for GST refunds](/blog/posts/gst-refund-accounting.md).

**One set of accounts serves every rate and every GSTIN of the company.** Each account type has one row per company, and no account appears twice. Your GST reports still split the tax by rate and GSTIN.

## Tax templates {#tax-templates}

You get a sales and a purchase template for each kind of supply: within your state, to another state, and both again under reverse charge. On each transaction, India Compliance compares the state the supply comes from with the place of supply, and picks one.

| Resilient Tech, Gujarat | Template | GST |
| --- | --- | --- |
| Bills a client in Ahmedabad ₹1,00,000 | Output GST In-state | CGST ₹9,000 + SGST ₹9,000 |
| Bills a client in Mysuru ₹1,00,000 | Output GST Out-state | IGST ₹18,000 |
| Gets a ₹25,000 hosting bill from Frappe, Mumbai | Input GST Out-state | IGST ₹4,500 |

- **A supplier marked Reverse Charge Applicable** gets the reverse charge template. See [purchase transactions](./purchase_transaction).
- **No template, so no GST:** a transaction with your own GSTIN, an export without payment of GST, and a purchase from a composition or an unregistered supplier without reverse charge.
- **A Tax Category on the transaction**, from the customer or the supplier, wins: India Compliance uses that category's template.

The templates carry the company's **Default GST Rate**, 18% unless you picked another. An item tax template changes the rate for its item.

## Item tax templates and GST treatment {#item-tax-templates}

You start with an item tax template for 5%, 12%, 18% and 28%, and one each for nil-rated, exempted and non-GST supplies. Set an item's template in the **Taxes** table on its **Tax** tab, and every transaction taxes it at that rate. An item with no template takes the rate of the transaction's tax template and counts as taxable.

![Item Tax Template GST 18% with GST Treatment Taxable and GST Rate 18](./assets/gst_setup_item_tax_template.png)

**GST Treatment** decides where the item lands in GSTR-1: taxable, nil-rated, exempted or non-GST. A sale to an SEZ unit or a customer abroad counts as zero-rated, whatever the template.

- **Another rate:** add an item tax template with its **GST Treatment** and **GST Rate**, then click **Fetch GST Accounts**. India Compliance adds each GST account at half the rate for CGST and SGST and the full rate for IGST. If a row's rate doesn't match, saving stops with **Invalid Tax Rates** and names the row.
- **A rate change for an HSN code:** on the **GST HSN Code**, set the new template under **Taxes** and click **Update Taxes for Items**. Every item with that code gets it, in place of its own taxes.
- **An item you can't claim ITC on:** tick **Is Ineligible for Input Tax Credit** on the item. On a purchase, India Compliance moves its GST out of your input accounts, into the item's cost or the company's **Default GST Expense Account**.

## Customers and suppliers

Enter the GSTIN on each customer and supplier and on their addresses, as for your company. India Compliance takes the place of supply from the address on each transaction, so its state decides the GST.

Check a GSTIN against the GST Portal with [GSTIN verification](/docs/miscellaneous/gstin_verification), and set up TDS on a supplier in [TDS configuration](./tds_configuration).

## GST Settings for daily work {#general-settings}

The **General** tab of **GST Settings** decides what each transaction asks for. Resilient Tech turns on SEZ and overseas transactions for its client in London and its cloud provider in San Francisco.

![GST Settings General tab with Enable SEZ / Overseas Transactions ticked](./assets/gst_setup_settings.png)

| Setting | Turn it on when | What changes |
| --- | --- | --- |
| **Enable SEZ / Overseas Transactions** | You export, import or sell to an SEZ unit | Without it, such a transaction stops with "GST Category cannot be set to Overseas since it is disabled in GST Settings". |
| **Enable Reverse Charge in Sales Transactions** | Your buyer pays the GST on some of your sales | Sales get an **Is Reverse Charge** box that picks the reverse charge template. |
| **Enable Sales through E-commerce Operators** | You sell through an e-commerce operator | Sales get an **E-commerce GSTIN** field. |
| **Round Off GST Values** | You want each GST amount in whole rupees | India Compliance rounds each GST amount, except on foreign-currency transactions. |
| **Require Vendor Document Reference for GST Purchases or Receipts** | On by default: keep it on | You need **Supplier Invoice No** on Purchase Invoices from registered suppliers, so purchase reconciliation can match them. |
| **Enable Reverse Charge for Purchase from Unregistered Supplier** | You pay GST under reverse charge on purchases from unregistered suppliers | Such purchases above **Invoice Value Threshold for Reverse Charge**, ₹5,000 by default, get reverse charge. |

## Print format {#print-format}

The **GST Tax Invoice** print format, the default for Sales Invoices, prints what you enter on the company's **Print Options** tab:

- **Bank Details:** with a **UPI ID**, an unpaid invoice prints a UPI QR code. Below ₹1,00,000 due, the code carries the amount.
- **Registration Details:** your MSME, LLPIN or LUT number, next to your GSTIN.
- **Enable Physical Signature:** leaves room to sign. With it off, the invoice prints who made it and says no signature is required.

## Next

::: cards

- [Sales transactions](./sales_transaction)
  Bill customers with GST filled in.
- [Purchase transactions](./purchase_transaction)
  Record purchases, reverse charge and ITC.
- [e-Waybill and e-Invoice settings](/docs/ewaybill-and-einvoice/gst_settings)
  Set up e-Waybill and e-Invoice.

:::
