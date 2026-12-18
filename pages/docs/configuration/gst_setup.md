---
description: "Set up GST in ERPNext with India Compliance, once, before your first invoice. Add the GSTIN and the address of your company, the HSN/SAC codes of your items, and the GSTINs of your customers and suppliers."

og_title : Set up GST in ERPNext - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/gst_setup

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Set up GST in ERPNext - India Compliance Documentation"
    description: "Set up GST in ERPNext with India Compliance, once, before your first invoice. Add the GSTIN and the address of your company, the HSN/SAC codes of your items, and the GSTINs of your customers and suppliers."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/gst_setup"
---

# Set up GST

Do these 6 steps once, before your first invoice. India Compliance then adds the GST to each transaction. It creates the [GST accounts and tax templates](./how_gst_is_applied) for you.

Before you begin, [install India Compliance](../getting-started/installation).

::: steps

### Add the GSTIN of your company {#company-gstin}

Press Ctrl+G, enter **Company**, and open your company. If **GSTIN / UIN** has your <Term>GSTIN</Term> from the setup wizard, go to the next step.

If the field is empty, enter your GSTIN. India Compliance fills in **PAN** and **GST Category**. Click **Save**.

![Company with its GSTIN, and the PAN and GST Category from that GSTIN](./assets/gst_setup_company.png)

### Add the address of your company {#company-gstin-and-address}

Each transaction takes your GSTIN and your state from this address.

In the **Address & Contact** section of the company, click **New Address**. Enter your address, and your GSTIN in **GSTIN / UIN**. In **State/Province**, select the state of that GSTIN. Click **Save**.

If the address is there already, check these 2 fields.

![Address of Resilient Tech in Gujarat, with its GSTIN](./assets/gst_setup_company_address.png)

If you have more than one GSTIN, add an address for each GSTIN.

### Add an HSN/SAC code to each item that you sell {#hsn-codes}

Open the item. In **HSN/SAC**, enter the code or a word from its description. Select the code and click **Save**. India Compliance has more than 18,000 codes.

![ERPNext Implementation item with SAC 998314](./assets/gst_setup_item.png)

The code prints on the invoice, and GSTR-1 groups your sales by it. If many items have the same code, set it on their item group. An item without a code gets the code of its item group.

India Compliance accepts codes of 6 or 8 digits. If your turnover in the previous financial year was ₹5 crore or less, 4 digits are enough. To use 4 digits, set **Minimum HSN/SAC Code Digits** to 4 in **GST Settings**.

At this turnover, the law does not ask for a code on an invoice to a customer without a GSTIN. But GSTR-1 groups these sales by code too, so India Compliance needs a code on every item that you sell.
<small>Source: [Notification 78/2020-Central Tax, GST Council](https://gstcouncil.gov.in/sites/default/files/2024-05/notfctn-78-central-tax-english-2020.pdf) and [Creation of Outward Supplies Return in GSTR-1, GST Portal](https://tutorial.gst.gov.in/userguide/returns/Creation_of_Outward_Supplies_Return_in_GSTR-1.htm)</small>

### Add the GSTIN of each customer and supplier {#customers-and-suppliers}

Enter the GSTIN on each customer and supplier. Enter it on their addresses too. The state on the address decides the GST: CGST and SGST in your state, or IGST in another state.

![Address of Tanvi Agro Foods LLP in Gujarat, with its GSTIN](./assets/gst_setup_address.png)

If a customer or a supplier has no GSTIN, leave **GSTIN / UIN** empty. The address still needs its state.

To check a GSTIN on the GST Portal, see [GSTIN verification](../miscellaneous/gstin_verification).

### Turn on the GST Settings that you need {#general-settings}

Open **GST Settings**. On the **General** tab, tick the settings for your business. If no row applies to you, change nothing.

| If you | Tick |
| --- | --- |
| [Export or sell to an SEZ unit](./exports_and_sez), or import | **Enable SEZ / Overseas Transactions** |
| Have sales where your customer pays the GST | **Enable Reverse Charge in Sales Transactions** |
| Sell through an e-commerce operator | **Enable Sales through E-commerce Operators** |
| Want each GST amount in full rupees, on invoices in rupees | **Round Off GST Values** |
| Pay reverse charge on bills from unregistered suppliers | **Enable Reverse Charge for Purchase from Unregistered Supplier** |

![GST Settings General tab with Enable SEZ / Overseas Transactions ticked](./assets/gst_setup_settings.png "Resilient Tech has a customer in London, so it ticks Enable SEZ / Overseas Transactions.")

Keep **Require Vendor Document Reference for GST Purchases or Receipts** ticked. Each bill from a registered supplier then has its **Supplier Invoice No**. India Compliance uses this number to [match the bill with GSTR-2B](../purchase-reconciliation/reconciling_purchase).

### Check the GST on a Sales Invoice {#check}

Open a new Sales Invoice. Select a customer in your state and an item. Do not select a tax template or a rate.

![Sales Invoice to Tanvi Agro Foods LLP for ERPNext Implementation, with CGST and SGST at 9%](./assets/gst_setup_invoice.png)

:::

::: check
The **Sales Taxes and Charges** table shows CGST and SGST. Resilient Tech bills Tanvi Agro Foods LLP ₹1,00,000. CGST is ₹9,000 and SGST is ₹9,000, so the total is ₹1,18,000. This was only a check, so you can close the invoice and not save it.
:::

## If something goes wrong

::: details First 2 digits of GSTIN should match with State Number
**Why:** the first 2 digits of a GSTIN are the number of its state. The address has a different state.

**Fix:** in **State/Province**, select the state of the GSTIN. The GSTIN of Resilient Tech starts with 24, so its state is Gujarat.
:::

::: details HSN/SAC must exist and should be 6 or 8 digits long for the following row numbers
**Why:** an item on the sale has no code, or its code has fewer digits than **Minimum HSN/SAC Code Digits**. **Validate HSN/SAC Code in Sales Items and Transactions** in **GST Settings** does this check, and it is on by default. It also stops an item for sale that has no code.

**Fix:** set the code on the item row and submit again. Set it on the item too, for the next sale.
:::

::: details GST Category cannot be set to Overseas since it is disabled in GST Settings
**Why:** **Enable SEZ / Overseas Transactions** is off.

**Fix:** tick it in **GST Settings**, then save the transaction again.
:::

::: details The invoice has no GST
**Why:** the address of your company has no GSTIN, or [GST does not apply to the sale](./how_gst_is_applied#no-gst).

**Fix:** check [the address of your company](#company-gstin-and-address). If its GSTIN is correct, see [GST errors on invoices](../miscellaneous/transaction_validations).
:::

## Add your bank details to the printed invoice {#print-format}

This is optional. The **GST Tax Invoice** print format prints what you add on the **Print Options** tab of the company.

- To print your bank account, add it in **Bank Details**. If you add a **UPI ID**, each unpaid invoice has a QR code for the payment.
- To print your MSME, LLPIN or LUT number next to your GSTIN, add it in **Registration Details**.
- To leave space for a signature, tick **Enable Physical Signature**. If it is not ticked, the invoice says that no signature is required.

![Print Options tab of the company with Enable Physical Signature, Bank Details and Registration Details](./assets/gst_setup_print_options.png)
