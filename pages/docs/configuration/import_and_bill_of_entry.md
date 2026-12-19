---
description: Record an import of goods in ERPNext with India Compliance. Create the Bill of Entry from the bill of the supplier, enter the customs duty, pay customs and claim the IGST in GSTR-3B.

og_title : Import goods with a Bill of Entry - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/import_and_bill_of_entry

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Import goods with a Bill of Entry - India Compliance Documentation"
    description: "Record an import of goods in ERPNext with India Compliance. Create the Bill of Entry from the bill of the supplier, enter the customs duty, pay customs and claim the IGST in GSTR-3B."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/import_and_bill_of_entry"
---

# Import goods with a Bill of Entry

India Compliance records an import of goods on a Bill of Entry. You create it from the bill of the supplier, and enter the duty that customs charges. India Compliance adds the IGST, and your GSTR-3B claims it as <Term>ITC</Term>.

Customs charges the IGST on the value of the goods plus the customs duty. You can claim the IGST as ITC, but not the customs duty.
<small>Source: [Imports in GST Regime, GST Council](https://www.gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/Imports_in_GST_Regime.pdf)</small>

![Bill of Entry created from the bill for 20 headsets, with customs duty of ₹10,800 and IGST of ₹11,664](./assets/import_and_bill_of_entry.webm "The example on this page: Lumenport Devices Pte Ltd, in Singapore, bills Resilient Tech USD 600 for 20 headsets. Customs clears them on 12 Jan 2026.")

## Before you begin

- Tick **Enable SEZ / Overseas Transactions** in [GST Settings](./gst_setup#turn-on-the-gst-settings-that-you-need).
- Add the supplier with [its address](./gst_setup#customers-and-suppliers) abroad. India Compliance sets its **GST Category** to **Overseas**.
- Give each item that you import its [HSN code](./gst_setup#hsn-codes).

## Record the import

:::: steps

### Record the bill of the supplier

[Record the bill](./purchase_transaction#record-the-bill) as a Purchase Invoice, with the goods and their price. A supplier abroad does not charge GST, so India Compliance adds no taxes. When you save, India Compliance ticks **Is BOE Applicable**. Then submit the invoice.

![Purchase Invoice from Lumenport Devices Pte Ltd with Is BOE Applicable ticked](./assets/import_and_bill_of_entry_stills_bill.webp)

### Create the Bill of Entry

On the submitted Purchase Invoice, click **Create > Bill of Entry**. India Compliance copies the items and their value from the bill.

From the Bill of Entry that customs gives you, enter the number in **Bill of Entry No.** and the date in **Bill of Entry Date**. The [Purchase Reconciliation Tool](../purchase-reconciliation/reconciling_purchase) uses them to match the Bill of Entry with your <Term>GSTR-2B</Term>. Then set the **Posting Date**. The GSTR-3B of its month claims the IGST.

![Bill of Entry with the Bill of Entry No. 4213876 and the Bill of Entry Date 12-01-2026](./assets/import_and_bill_of_entry_stills_header.webp)

If the goods come in 2 shipments, customs gives a Bill of Entry for each shipment. On each Bill of Entry, change **Qty (Purchase Invoice)** and **Assessable Value** to the goods of that shipment. **Create > Bill of Entry** stays on the bill until all its goods have a Bill of Entry.

### Enter the customs duty

In the row of each item, enter the customs duty from the Bill of Entry in **Customs and Additional Charges**. Include every customs duty on the Bill of Entry, but not the IGST. India Compliance adds the duty to the **Assessable Value** to get the **Taxable Value**. Then it calculates the IGST on the taxable value, at the GST rate of the item.

The **Assessable Value** is the value of the bill in rupees. If customs values the goods differently, for example with the freight or at its own exchange rate, enter the assessable value from the Bill of Entry.

::: example
The bill for the 20 headsets is USD 600, which is ₹54,000 at ₹90 to the US dollar. Customs charges ₹10,800 of duty. The taxable value is ₹64,800, and the IGST at 18% is ₹11,664.

![Items table with an Assessable Value of ₹54,000, Customs and Additional Charges of ₹10,800 and a Taxable Value of ₹64,800, above IGST of ₹11,664 at 18%](./assets/import_and_bill_of_entry_stills_duty.webp)
:::

### Submit the Bill of Entry

Click **Save**, then click **Submit**. India Compliance books the customs duty in **Customs Duty Expense**, and the IGST in your input IGST account. The total of ₹22,464 stays in **Customs Duty Payable** until you pay customs. India Compliance creates these 2 accounts for each company.

![Total Customs Duty of ₹10,800, Total Taxes and Charges of ₹11,664 and Total Amount Payable of ₹22,464](./assets/import_and_bill_of_entry_stills_totals.webp)

### Pay customs

On the submitted Bill of Entry, click **Create > Journal Entry for Payment**. India Compliance fills a Bank Entry for the **Total Amount Payable**. The first row clears **Customs Duty Payable**. The second row has your default bank or cash account. Change it to the account that paid customs. Enter the reference of the payment in **Reference Number** and **Reference Date**. Then submit the Journal Entry.

![Journal Entry with ₹22,464 debited to Customs Duty Payable and credited to Current Account](./assets/import_and_bill_of_entry_stills_payment.webp)

If a courier or a customs broker pays customs for you, you owe the amount to the broker. In the second row, select your **Creditors** account. Then select **Supplier** in **Party Type** and the broker in **Party**.

::::

::: check
**Customs Duty Payable** has no balance for this import, and your input IGST account has the ₹11,664. The [Bill of Entry Summary](../gst-reports/miscellaneous_reports#bill-of-entry-summary) shows Bill of Entry 4213876 with its Journal Entry.
:::

## Find the IGST in your returns {#returns}

The IGST of an import is on the Bill of Entry, not on the bill of the supplier. India Compliance leaves the Purchase Invoice out of GSTR-3B.

| Return | Where the Bill of Entry shows |
| --- | --- |
| GSTR-2B | **IMPG**: import of goods from overseas |
| GSTR-3B | 4(A)(1): import of goods |

Customs sends each Bill of Entry to the GST Portal. The GST Portal fills 4(A)(1) of GSTR-3B from GSTR-2B. An import through a courier may not show in GSTR-2B.
<small>Source: [GSTR-2B FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/FAQ_gstr2b.htm)</small>

::: example
In January 2026, Resilient Tech has 2 Bills of Entry: IGST of ₹11,664 on the headsets, and ₹17,820 on the [label printers](#add-the-customs-duty-to-the-value-of-your-stock). So 4(A)(1) of its GSTR-3B shows ₹29,484.

![Table 4 of GSTR-3B for January 2026 with IGST of ₹29,484 in Import of goods](./assets/import_and_bill_of_entry_stills_gstr3b.webp)
:::

- India Compliance counts the IGST in the [ITC claim period](../gst-reports/itc_claim_period) of the Bill of Entry. If the Bill of Entry shows in a later GSTR-2B, the match with GSTR-2B moves it to that month.
- The [Purchase Reconciliation Tool](../purchase-reconciliation/reconciling_purchase) matches your Bills of Entry with GSTR-2B. Use it before you file GSTR-3B.

## Buy goods from an SEZ unit {#sez}

When you buy goods from a unit in a Special Economic Zone (SEZ), customs clears them on a Bill of Entry too. Follow the same steps, with these changes:

- The supplier has its GSTIN, and **SEZ** in **GST Category**.
- India Compliance adds IGST to the bill, because the supplier has a GSTIN. If you pay the IGST at customs, clear **Purchase Taxes and Charges Template** and delete the rows of **Purchase Taxes and Charges**. India Compliance then ticks **Is BOE Applicable** when you save.
- GSTR-2B shows the Bill of Entry in **IMPGSEZ**, with the GSTIN of the SEZ unit. GSTR-3B claims the IGST in 4(A)(1).

<small>Source: [GSTR-2B FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/FAQ_gstr2b.htm)</small>

## Add the customs duty to the value of your stock

If you keep the goods in stock, the customs duty is part of their cost. A Landed Cost Voucher adds it to the value of the stock. India Compliance creates the voucher from the Bill of Entry.

1. Record the bill with **Update Stock** ticked. If a Purchase Receipt brings the goods into stock, create the bill from the receipt, or the receipt from the bill.
2. [Create and submit the Bill of Entry](#record-the-import).
3. On the submitted Bill of Entry, click **Create > Landed Cost Voucher**. India Compliance fills the items and the customs duty.
4. Submit the Landed Cost Voucher.

::: example
In January 2026, Resilient Tech also imports 10 label printers at USD 100 each, to sell to its clients. The bill of USD 1,000 is ₹90,000. Customs charges ₹9,000 of duty, and IGST of ₹17,820 on ₹99,000.

![Landed Cost Voucher with 10 Label Printers of ₹90,000 and ₹9,000 of customs duty from Customs Duty Expense](./assets/import_and_bill_of_entry_stills_landed_cost.webp)

The voucher moves the ₹9,000 out of **Customs Duty Expense** and into the value of the stock. Each printer now costs ₹9,900.
:::

If you cannot claim the IGST on the goods, the voucher adds the IGST too. See [Record ITC that you cannot claim](./purchase_transaction#record-itc-that-you-cannot-claim).

## If something goes wrong

::: details GST HSN Code is mandatory for Overseas Purchase Invoice.
**Why:** an item on the bill has no HSN code. India Compliance needs it to know that the item is goods, which need a Bill of Entry.

**Fix:** enter the HSN code in **HSN/SAC** in the row of the item. Then save the invoice again.
:::

::: details The Purchase Invoice has no Create > Bill of Entry
**Why:** **Is BOE Applicable** is not ticked, or all the goods have a Bill of Entry already. India Compliance ticks it only for goods from a supplier with **Overseas** or **SEZ** in **GST Category**, on a bill with no GST.

**Fix:** if the GST Category is wrong, correct it on the address of the supplier. Then cancel the invoice and amend it. Delete the GST rows, then submit the amended invoice.
:::

::: details No items found for Landed Cost Voucher
**Why:** the goods are not in stock. The bill did not update stock, and no Purchase Receipt has the goods.

**Fix:** if the goods are an expense, such as the headsets of Resilient Tech, you need no voucher. The duty stays in **Customs Duty Expense**. If the goods are stock items, click **Create > Purchase Receipt** on the bill and submit the receipt. Then create the voucher again.
:::
