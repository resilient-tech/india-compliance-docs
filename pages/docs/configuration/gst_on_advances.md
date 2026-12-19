---
description: Pay GST on an advance from a customer in ERPNext. India Compliance puts the advance in GSTR-1 and GSTR-3B, and takes the GST off the advance when you bill the customer.

og_title : GST on advances received - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/gst_on_advances

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "GST on advances received - India Compliance Documentation"
    description: "Pay GST on an advance from a customer in ERPNext. India Compliance puts the advance in GSTR-1 and GSTR-3B, and takes the GST off the advance when you bill the customer."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/gst_on_advances"
---

# GST on advances received

If a customer pays you in advance for a service, you pay GST on the advance when you receive it. If the advance is for goods, you do not.
<small>Source: [GST on advances received for future supplies, GST Council](https://gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/51_GST_Flyer_Chapter6.pdf)</small>

::: example
Tanvi Agro Foods LLP pays Resilient Tech ₹1,18,000 in advance for support at 18% GST. The GST is part of the ₹1,18,000. So the advance is ₹1,00,000 and the GST is ₹18,000.
:::

## Record the advance {#advance-payment-receipt}

1. On a new **Payment Entry**, select **Receive** in **Payment Type**. Then select the customer.
2. Under **GST Details**, check the **Place of Supply**.
3. In **Paid Amount**, enter the advance without the GST: 1,00,000.
4. Under **Taxes and Charges**, select the **Sales Taxes and Charges Template**. Use Output GST In-state if the place of supply is your state. Use Output GST Out-state if it is another state.
5. Submit the Payment Entry.

![Payment Entry with a Paid Amount of ₹1,00,000 and CGST and SGST of ₹9,000 each, a total of ₹1,18,000](./assets/other_transaction_advance.webp)

If you want to enter the full ₹1,18,000 in **Paid Amount**, tick **Considered In Paid Amount** in each tax row.

## Use the advance in the invoice {#supply-of-services}

::: example
Later, Resilient Tech bills the customer ₹60,000 plus ₹10,800 of GST.
:::

1. On the Sales Invoice, open the **Payments** tab. Click **Get Advances Received**.
2. In **Advances**, ERPNext fills the **Allocated amount** with the total of the invoice, ₹70,800. Change it to the amount without the GST: 60,000.

   ![Advances on a Sales Invoice with an Allocated amount of ₹60,000 from the advance of ₹1,00,000](./assets/other_transaction_use_advance.webp)

3. Submit the invoice.

::: check
The invoice has ₹10,800 of GST. India Compliance takes the same ₹10,800 of the advance off your output GST accounts, so you do not pay it 2 times. The customer has nothing more to pay on this invoice.
:::

This entry is in the ledger of the Payment Entry. Its date is the date of the invoice.

![General Ledger of the Payment Entry with CGST and SGST of ₹5,400 each debited on the date of the Sales Invoice](./assets/other_transaction_ledger.webp)

## Check the advance in GSTR-1 {#gstr-1-report}

[GSTR-1](../gst-reports/gstr1) has the advance in **Advances Received** for the month of the payment. For the month of the invoice, it has the part that you used in **Advances Adjusted**.

![Books tab of GSTR-1 for December 2026 with Advances Received of ₹1,00,000 and Advances Adjusted of -₹60,000](./assets/other_transaction_gstr1.webp "Resilient Tech received the advance and billed the customer in the same month.")

## See the advances that you did not use yet {#gst-advance-detail-report}

Open the **GST Advance Detail** report. Compare **GST Paid** with **GST Allocated**. The difference is the GST that you can still take off your next invoices. For this advance it is ₹7,200. To see 1 row for each Payment Entry, tick **Show Summary**.

![GST Advance Detail with ₹18,000 of GST Paid and ₹10,800 of GST Allocated](./assets/other_transaction_advance_detail.webp)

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
