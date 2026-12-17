---
description: Reverse ITC with a Journal Entry in ERPNext, and pay GST on an advance from a customer. India Compliance puts both in GSTR-3B and GSTR-1, and takes the GST off the advance when you bill the customer.

og_title : Reverse ITC and pay GST on advances - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/other_transaction

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Reverse ITC and pay GST on advances - India Compliance Documentation"
    description: "Reverse ITC with a Journal Entry in ERPNext, and pay GST on an advance from a customer. India Compliance puts both in GSTR-3B and GSTR-1, and takes the GST off the advance when you bill the customer."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/other_transaction"
---

# Reverse ITC and pay GST on advances

This page has 2 tasks: [reverse ITC](#reversal-of-input-tax-credit) that you claimed, and [pay GST on an advance](#gst-on-advanced-payments) from a customer.

## Reverse ITC {#reversal-of-input-tax-credit}

Use a Journal Entry to give back <Term>ITC</Term> that you claimed on a purchase. If the law blocks ITC on an item, [mark the item](./purchase_transaction#configurations) in place of this. India Compliance then reverses the ITC on each Purchase Invoice.

:::: steps

### Select the reason

On a new **Journal Entry**, select **Reversal Of ITC** in **Entry Type**. Then select the **Reversal Type**.

| Reversal Type | Select it when | Row in GSTR-3B |
| --- | --- | --- |
| As per rules 42 & 43 of CGST Rules | You cannot claim the ITC again, such as ITC on purchases for exempt sales | Table 4(B)(1) |
| Others | You can claim the ITC again later, such as a bill that you did not pay in 180 days | Table 4(B)(2) |

<small>Source: [Circular 170/02/2022-GST, CBIC](https://cbic-gst.gov.in/pdf/Circular-170-02-2022-GST.pdf)</small>

![New Journal Entry with the Entry Type Reversal Of ITC and the Reversal Type As per rules 42 & 43 of CGST Rules](./assets/other_transaction_reversal_type.png)

### Select the GSTIN

If your company has more than one GSTIN, select the one that claimed the ITC in **Company GSTIN**. If it has only one, India Compliance fills it.

### Enter the amounts

In **Accounting Entries**, credit the input GST accounts. Debit the account that takes the cost, such as GST Expense.

::: example Resilient Tech
10% of the sales of Resilient Tech are exempt. So it gives back 10% of the ₹9,000 of ITC on its office rent.

![Accounting Entries with Input Tax CGST and Input Tax SGST credited ₹450 each and GST Expense debited ₹900](./assets/other_transaction_reversal_accounts.png)
:::

### Save and submit

Click **Save**, then click **Submit**.

::::

::: check
Table 4(B) of your GSTR-3B has the reversal, in the month of the **Posting Date**.
:::

If you can claim the ITC again later, make a new Journal Entry. Select **Reclaim of ITC Reversal** in **Entry Type**, and debit the input GST accounts. It shows in Table 4(A)(5) and Table 4(D)(1) of GSTR-3B.

## Pay GST on an advance {#gst-on-advanced-payments}

If a customer pays you in advance for a service, you pay GST on the advance when you receive it. If the advance is for goods, you do not.
<small>Source: [GST on advances received for future supplies, GST Council](https://gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/51_GST_Flyer_Chapter6.pdf)</small>

::: example Resilient Tech, December 2026
Tanvi Agro Foods LLP pays Resilient Tech ₹1,18,000 in advance for support at 18% GST. The GST is part of the ₹1,18,000. So the advance is ₹1,00,000 and the GST is ₹18,000.
:::

### Record the advance {#advance-payment-receipt}

1. On a new **Payment Entry**, select **Receive** in **Payment Type**. Then select the customer.
2. Under **GST Details**, check the **Place of Supply**.
3. In **Paid Amount**, enter the advance without the GST: 1,00,000.
4. Under **Taxes and Charges**, select the **Sales Taxes and Charges Template**. Use Output GST In-state if the place of supply is your state. Use Output GST Out-state if it is another state.
5. Submit the Payment Entry.

![Payment Entry with a Paid Amount of ₹1,00,000 and CGST and SGST of ₹9,000 each, a total of ₹1,18,000](./assets/other_transaction_advance.png)

If you want to enter the full ₹1,18,000 in **Paid Amount**, tick **Considered In Paid Amount** in each tax row.

### Use the advance in the invoice {#supply-of-services}

::: example Resilient Tech, December 2026
Later, Resilient Tech bills the customer ₹60,000 plus ₹10,800 of GST.
:::

1. On the Sales Invoice, open the **Payments** tab. Click **Get Advances Received**.
2. In **Advances**, ERPNext fills the **Allocated amount** with the total of the invoice, ₹70,800. Change it to the amount without the GST: 60,000.

   ![Advances on a Sales Invoice with an Allocated amount of ₹60,000 from the advance of ₹1,00,000](./assets/other_transaction_use_advance.png)

3. Submit the invoice.

::: check
The invoice has ₹10,800 of GST. India Compliance takes the same ₹10,800 of the advance off your output GST accounts, so you do not pay it 2 times. The customer has nothing more to pay on this invoice.
:::

This entry is in the ledger of the Payment Entry. Its date is the date of the invoice.

![General Ledger of the Payment Entry with CGST and SGST of ₹5,400 each debited on the date of the Sales Invoice](./assets/other_transaction_ledger.png)

### Check the advance in GSTR-1 {#gstr-1-report}

[GSTR-1](../gst-reports/gstr1) has the advance in **Advances Received** for the month of the payment. For the month of the invoice, it has the part that you used in **Advances Adjusted**.

![Books tab of GSTR-1 for December 2026 with Advances Received of ₹1,00,000 and Advances Adjusted of -₹60,000](./assets/other_transaction_gstr1.png "Resilient Tech received the advance and billed the customer in the same month.")

### See the advances that you did not use yet {#gst-advance-detail-report}

Open the **GST Advance Detail** report. Compare **GST Paid** with **GST Allocated**. The difference is the GST that you can still take off your next invoices. For this advance it is ₹7,200. To see 1 row for each Payment Entry, tick **Show Summary**.

![GST Advance Detail with ₹18,000 of GST Paid and ₹10,800 of GST Allocated](./assets/other_transaction_advance_detail.png)

For the filters of this report, see [GST Advance Detail](../gst-reports/miscellaneous_reports#gst-advance-detail).

## If something goes wrong

::: details Outstanding amount … is less than the total allocated amount with taxes
**Why:** the advance and its GST together are more than the amount that the customer owes on the invoice.

**Fix:** change the **Allocated amount** on the invoice to the amount without the GST. Then submit it again.
:::

::: details GST Taxes are not allowed for Supplier Advance Payment Entry
**Why:** the Payment Entry is for a supplier. India Compliance records GST only on an advance from a customer.

**Fix:** delete the GST rows in **Taxes and Charges**.
:::

::: details Company GSTIN is mandatory if any GST account is present.
**Why:** your company has more than one GSTIN, and the Journal Entry has a GST account.

**Fix:** select the **Company GSTIN**.
:::
