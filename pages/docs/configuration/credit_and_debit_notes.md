---
description: Make a credit note or a debit note in ERPNext for a sale or a purchase. India Compliance calculates the GST, gets the e-Invoice, and reports the note in GSTR-1 and GSTR-3B.

og_title : Credit notes and debit notes - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/credit_and_debit_notes

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Credit notes and debit notes - India Compliance Documentation"
    description: "Make a credit note or a debit note in ERPNext for a sale or a purchase. India Compliance calculates the GST, gets the e-Invoice, and reports the note in GSTR-1 and GSTR-3B."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/credit_and_debit_notes"
---

# Credit notes and debit notes

A credit note reduces the value or the GST of an invoice. A debit note increases it. In ERPNext, you make both as a Sales Invoice or a Purchase Invoice. India Compliance calculates the GST and reports the note in your returns.

You must report a credit note in <Term>GSTR-1</Term> by 30 November after the end of the financial year of the sale. If you file the annual return of that year before 30 November, that day is the limit. India Compliance does not check this date.
<small>Source: [Section 34 of the CGST Act, CBIC](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter7/section34_v1.00.html)</small>

![Credit note made from the invoice to Malnad Silkweave Pvt Ltd for a discount of ₹20,000 with IGST of ₹3,600, submitted, then its IRN](./assets/credit_and_debit_notes.webm "The example on this page: Resilient Tech, in Gujarat, gives Malnad Silkweave Pvt Ltd, in Karnataka, a discount of ₹20,000 on an invoice of ₹1,00,000.")

## Before you begin

- Submit the Sales Invoice or the Purchase Invoice that the note changes.

## Give a credit note to a customer {#sales-credit-note}

::: steps

### Create the credit note from the invoice

Open the submitted Sales Invoice. Click **Create > Return / Credit Note**.

![Create menu of the invoice to Malnad Silkweave Pvt Ltd with Return / Credit Note](./assets/credit_and_debit_notes_create.png)

ERPNext opens a new Sales Invoice. It ticks **Is Return (Credit Note)** and selects the invoice in **Return Against**. Each item has a minus quantity.

### Enter the amount of the credit

- For a discount, keep the quantity. Enter the discount in **Rate**.
- For a return of goods, keep the rows of the items that come back. Enter the quantity that comes back, with a minus sign. Delete the other rows.

Malnad Silkweave Pvt Ltd gets a discount of ₹20,000, so Resilient Tech enters 20000 in **Rate**. India Compliance calculates IGST of -₹3,600 on it.

![Credit note with ERPNext Implementation at -1 and ₹20,000, and IGST of -₹3,600](./assets/credit_and_debit_notes_discount.png)

### Submit the credit note

Click **Save**, then click **Submit**. Each time, ERPNext shows a message about **Update Outstanding for Self**. Close it.

If [e-Invoicing applies to you](../ewaybill-and-einvoice/gst_settings#e-invoice-settings), India Compliance gets the <Term>IRN</Term> of the credit note. The e-Invoice shows the number and the date of the invoice in **Return Against**.

![Submitted credit note to Malnad Silkweave Pvt Ltd with its IRN and the invoice in Return Against](./assets/credit_and_debit_notes_irn.png)

:::

::: check
The credit note to Malnad Silkweave Pvt Ltd has a total of -₹23,600. Your output IGST is ₹3,600 lower.
:::

The invoice to Malnad Silkweave Pvt Ltd is from the financial year 2026-27. So the last date for its credit note is 30 Nov 2027, or earlier if Resilient Tech files the annual return for 2026-27 before that day.

## Raise the price with a debit note {#sales-debit-note}

If an invoice has a lower price than the agreed price, give the customer a debit note for the difference.

In this example, Resilient Tech billed Tanvi Agro Foods LLP ₹60,000 for annual support. The contract says ₹70,000.

1. On a new **Sales Invoice**, select the **Customer**.
2. Tick **Is Rate Adjustment Entry (Debit Note)**. In **Return Against**, select the invoice.

   ![Sales Invoice to Tanvi Agro Foods LLP with Is Rate Adjustment Entry (Debit Note) ticked and the invoice in Return Against](./assets/credit_and_debit_notes_stills_debit_note.png)

3. Add the item. Enter the difference in **Rate**: 10000. India Compliance adds CGST of ₹900 and SGST of ₹900.
4. Click **Save**, then click **Submit**. The total of the debit note is ₹11,800.

If e-Invoicing applies to you, India Compliance gets the IRN of the debit note too.

## Return goods to a supplier {#purchase-return}

When you return goods, the supplier gives you a credit note. In ERPNext, you record it as a debit note: a Purchase Invoice with **Is Return (Debit Note)** ticked. Your <Term>ITC</Term> goes down by its GST.

In this example, Resilient Tech bought 10 wireless keyboards from Navrang Computers LLP for ₹15,000. 2 keyboards do not work, so Resilient Tech returns them. Navrang Computers LLP sends credit note NCM/CN/2526/031.

1. Open the submitted Purchase Invoice. Click **Create > Return / Debit Note**. ERPNext ticks **Is Return (Debit Note)** and selects the bill in **Return Against Purchase Invoice**.
2. In **Supplier Invoice No**, enter the number of the credit note from the supplier. ERPNext copies the number of the bill into this field, so replace it. Enter the date of the credit note in **Supplier Invoice Date**. India Compliance uses them to match the credit note with your <Term>GSTR-2B</Term>.

   ![Debit note to Navrang Computers LLP with the credit note NCM/CN/2526/031 in Supplier Invoice No](./assets/credit_and_debit_notes_stills_purchase_return.png)

3. Keep the rows of the items that you return. In **Accepted Qty**, enter the quantity that you return, with a minus sign: -2. Delete the other rows. India Compliance calculates CGST of -₹270 and SGST of -₹270.
4. Click **Save**, then click **Submit**. The total of the debit note is -₹3,540.

## Record a credit note from a supplier {#supplier-credit-note}

If a supplier gives you a discount after the bill, it sends you a credit note. Record it as you [return goods](#purchase-return), with 1 change: keep the quantity, and enter the discount in **Rate**.

In this example, Rangrez Design Studio Pvt Ltd billed Resilient Tech ₹12,000 for a brochure design. It delivered late, so it sends credit note RDS/CN/25-26/044 for ₹2,000. Resilient Tech enters 2000 in **Rate**. India Compliance calculates IGST of -₹360, and the total is -₹2,360.

The credit note shows in your <Term>IMS</Term> too. To accept it there, see [Accept a credit note](../gst-reports/gst_ims#accept-a-credit-note).

If a supplier sends a debit note, record it as a new Purchase Invoice for the difference. Enter the number of the debit note in **Supplier Invoice No**.

## In your returns {#gst-returns}

GSTR-1 includes a note in the month of its **Posting Date**. A credit note reduces its row in GSTR-1 and <Term>GSTR-3B</Term>, and a debit note adds to it.

| Note | GSTR-1 section | GSTR-3B row |
| --- | --- | --- |
| To a customer with a GSTIN | Credit/Debit Notes (Registered) | 3.1(a). For an SEZ unit, 3.1(b). |
| On an export | Credit/Debit Notes (Unregistered) | 3.1(b) |
| To a customer without a GSTIN in another state, on an invoice above ₹1,00,000 | Credit/Debit Notes (Unregistered) | 3.1(a) |
| To any other customer without a GSTIN | B2C (Others) | 3.1(a) |
| From a supplier, or for a return to a supplier | None | 4(A)(5) |

<small>Source for ₹1,00,000: [Rule 59 of the CGST Rules, CBIC](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter8/rule59_v1.00.html)</small>

The credit note to Malnad Silkweave Pvt Ltd shows in the GSTR-1 of December 2026, under Credit/Debit Notes (Registered). To prepare and file the returns, see [GSTR-1](../gst-reports/gstr1) and [GSTR-3B](../gst-reports/gstr3b).

## GST refunds {#gst-refund}

If you export with IGST and claim the IGST back as a refund, you add refund rows with a minus sign to the invoice. These rows use the accounts of the **Output Refund** row on the **Accounts** tab of **GST Settings**. India Compliance checks that the refund rows cancel the GST.

When you create a credit note from this invoice, the refund rows get a plus sign. India Compliance checks them in the same way.

To set up the refund accounts and to record the refund in your books, see [GST refund accounting](/blog/posts/gst-refund-accounting.md).

## If something goes wrong

::: details Row # 1: Rate cannot be greater than the rate used in Sales Invoice …
**Why:** the **Rate** on the credit note is higher than the rate on the invoice.

**Fix:** enter the discount, or the rate of the invoice for a return.
:::

For e-Invoice messages, see [Fix e-Invoice and e-Waybill errors](../ewaybill-and-einvoice/troubleshooting).
