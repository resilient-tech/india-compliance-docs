---
description: "Reverse charge in India Compliance: when you pay the GST in place of your supplier, the accounts that India Compliance books it in, how you pay it with GSTR-3B, and where it shows in GSTR-1 and GSTR-3B."

og_title : Reverse charge - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/reverse_charge

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Reverse charge - India Compliance Documentation"
    description: "Reverse charge in India Compliance: when you pay the GST in place of your supplier, the accounts that India Compliance books it in, how you pay it with GSTR-3B, and where it shows in GSTR-1 and GSTR-3B."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/reverse_charge"
---

# Reverse charge

Under <Term k="rcm">reverse charge</Term>, you pay the GST on a purchase to the government, in place of the supplier. India Compliance books this GST in your reverse charge accounts and puts it in your <Term>GSTR-3B</Term>. You pay it in cash, then you claim it as <Term>ITC</Term>.
<small>Source: [Reverse Charge Mechanism, GST flyer, GST Council](https://www.gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/Reverse%20charge%20Mechanism.pdf)</small>

![A Purchase Invoice from Meera Trivedi for ₹10,000, with Is Reverse Charge ticked and CGST and SGST added, then deducted in the RCM accounts](./assets/reverse_charge.webm "India Compliance ticks Is Reverse Charge, so the bill total stays ₹10,000.")

## When reverse charge applies

| You | For example | In India Compliance |
| --- | --- | --- |
| Buy a service that the law lists, such as legal services from an advocate or transport from a goods transport agency (GTA) | Meera Trivedi, a lawyer, bills Resilient Tech ₹10,000 | Tick **Reverse Charge Applicable** on the supplier |
| Buy a service from a supplier abroad | Cirrusfield Cloud Inc in San Francisco bills Resilient Tech $500 for cloud storage | Tick **Reverse Charge Applicable** on the supplier |
| Buy from a supplier without a GSTIN, if the law makes you pay its GST | A real estate promoter buys some goods from a supplier without a GSTIN | Turn on **Enable Reverse Charge for Purchase from Unregistered Supplier** in [GST Settings](./gst_setup#turn-on-the-gst-settings-that-you-need) |
| Sell a service that the law lists, so your customer pays the GST | A goods transport agency that has not opted to pay the GST itself | [Make the sale under reverse charge](#sale) |

<small>Source: [Reverse Charge Mechanism, GST flyer](https://www.gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/Reverse%20charge%20Mechanism.pdf) and [Notification 07/2019-Central Tax (Rate)](https://gstcouncil.gov.in/sites/default/files/2024-05/download_2024-05-17t161749.785.pdf), GST Council</small>

For a purchase, [record the bill](./purchase_transaction#reverse-charge) as usual. India Compliance ticks **Is Reverse Charge** on it and adds the GST.

## How India Compliance books it

India Compliance books reverse charge in the accounts on the **Accounts** tab of **GST Settings**. A new company has them already.

![Accounts tab of GST Settings with the Purchase Reverse Charge and Sales Reverse Charge rows](./assets/reverse_charge_stills_accounts.webp)

- **Purchase Reverse Charge** holds the GST that you owe on purchases. The names of its accounts start with Input Tax, but they sit under **Duties and Taxes**, with your output GST.
- **Sales Reverse Charge** holds the GST on your sales under reverse charge, which your customer pays.

To use other accounts, see [Use your own reverse charge accounts](./purchase_transaction#use-your-own-reverse-charge-accounts).

When you submit a bill under reverse charge, India Compliance debits the GST to your input accounts as ITC, and credits the same GST to your RCM accounts as GST that you owe.

::: example
On 5 Mar 2026, Meera Trivedi bills Resilient Tech ₹10,000 for legal services. India Compliance debits ₹1,800 of ITC to the input accounts and credits ₹1,800 to the RCM accounts. Meera Trivedi gets ₹10,000, with no GST.

![General Ledger of the bill from Meera Trivedi, with ₹900 each credited to Input Tax CGST RCM and Input Tax SGST RCM](./assets/reverse_charge_stills_ledger.webp)
:::

### A sale under reverse charge {#sale}

A goods transport agency that has not opted to pay the GST itself sells under reverse charge, and so does an advocate who bills a business.
<small>Source: [Reverse Charge Mechanism, GST flyer](https://www.gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/Reverse%20charge%20Mechanism.pdf) and [Notification 05/2022-Central Tax (Rate)](https://gstcouncil.gov.in/sites/default/files/2024-05/05_2022-ctr-eng_1.pdf), GST Council</small>

If you make such sales, turn on **Enable Reverse Charge in Sales Transactions** in [GST Settings](./gst_setup#turn-on-the-gst-settings-that-you-need), and tick **Is Reverse Charge** on the Sales Invoice. India Compliance adds the GST in your output account and deducts it again in your **Sales Reverse Charge** account, so your customer pays you the value only. After you file GSTR-1, it suggests a Journal Entry that clears both accounts. See [After you file](../gst-reports/gstr1#after-you-file).

## Pay the tax {#pay}

You must pay reverse charge in cash, with your GSTR-3B. After you pay it, you can claim the same GST as ITC.
<small>Source: [Reverse Charge Mechanism, GST flyer, GST Council](https://www.gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/Reverse%20charge%20Mechanism.pdf)</small>

In the [GSTR-3B](../gst-reports/gstr3b#generate-check-and-file) of the month, row 3.1(d) shows the reverse charge that you owe.

::: example
Resilient Tech owes ₹9,900 for March 2026: ₹1,800 on the bill from Meera Trivedi, and ₹8,100 on the bill of $500 from Cirrusfield Cloud Inc, at ₹90 to the dollar.

![Table 3.1 of GSTR-3B for March 2026 with ₹55,000 and IGST ₹8,100, CGST ₹900, SGST ₹900 in row (d)](./assets/reverse_charge_stills_gstr3b_rcm.webp)
:::

The GST Portal fills 3.1(d) from your <Term>GSTR-2B</Term>. A bill from a supplier without a GSTIN, or from abroad, is not in GSTR-2B, so [enter its tax in 3.1(d)](../gst-reports/gstr3b#compare-with-the-gst-portal) yourself.
<small>Source: [Form GSTR-3B FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/GSTR3B.htm)</small>

After you pay, record the payment in a **Journal Entry**: debit each RCM account by the tax that you paid, and credit your bank.

## In your returns {#returns}

| Case | GSTR-1 | GSTR-3B |
| --- | --- | --- |
| A listed service from a supplier with a GSTIN | Not in your GSTR-1. The supplier reports it, and it shows in your GSTR-2B. | 3.1(d), and the ITC in 4(A)(3) |
| A bill from a supplier without a GSTIN, such as Meera Trivedi | **Document Issued**, as an invoice for inward supply from an unregistered person | 3.1(d), and the ITC in 4(A)(3) |
| A service from abroad, such as Cirrusfield Cloud Inc | **Document Issued**, in the same row | 3.1(d), and the ITC in 4(A)(2) |
| A sale under reverse charge | **B2B Reverse Charge**, with the GST that your customer pays | 3.1(a). India Compliance puts the value there, with no tax. |

<small>Source: [Form GSTR-3B FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/GSTR3B.htm)</small>

![Table 4 of GSTR-3B for March 2026 with IGST ₹8,100 in 4(A)(2), and CGST and SGST of ₹900 each in 4(A)(3)](./assets/reverse_charge_stills_gstr3b_itc.webp)

- By default, India Compliance claims the ITC in the month of the **Posting Date**, the same month as the tax. To claim it in the month after you pay, see [Claim the ITC on reverse charge in the next month](../gst-reports/itc_claim_period#claim-the-itc-on-reverse-charge-in-the-next-month).
- GSTR-1 counts a bill in **Document Issued** only if its number has at most 16 characters, such as `RCM/25-26/0001`. Use a [naming series](../ewaybill-and-einvoice/generating_e_invoice#before-you-submit) like this for these bills.
