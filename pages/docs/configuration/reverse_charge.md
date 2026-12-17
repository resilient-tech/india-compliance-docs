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

![GSTR-3B for March 2026 with ₹9,000 of reverse charge in 3.1(d), then a Journal Entry that pays it from the bank](./assets/reverse_charge.webm "The example on this page is Resilient Tech's March 2026: a bill from a lawyer, and a bill for a cloud service from the USA.")

## When reverse charge applies {#cases}

| You | For example | In India Compliance |
| --- | --- | --- |
| Buy a service that the law lists, such as legal services from an advocate or transport from a goods transport agency (GTA) | Meera Trivedi, a lawyer, bills Resilient Tech ₹10,000 | Tick **Reverse Charge Applicable** on the supplier |
| Buy a service from a supplier abroad | Cirrusfield Cloud Inc in San Francisco bills Resilient Tech ₹40,000 for cloud storage | Tick **Reverse Charge Applicable** on the supplier |
| Buy from a supplier without a GSTIN, if the law makes you pay its GST | A real estate promoter buys some goods from a supplier without a GSTIN | Turn on **Enable Reverse Charge for Purchase from Unregistered Supplier** in [GST Settings](./gst_setup#general-settings) |
| Sell a service that the law lists, so your customer pays the GST | Malnad Silkweave Pvt Ltd pays ₹30,000 to sponsor Resilient Tech's ERPNext meetup | [Make the sale under reverse charge](#sale) |

<small>Source: [Reverse Charge Mechanism, GST flyer](https://www.gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/Reverse%20charge%20Mechanism.pdf) and [Notification 07/2019-Central Tax (Rate)](https://gstcouncil.gov.in/sites/default/files/2024-05/download_2024-05-17t161749.785.pdf), GST Council</small>

For a purchase, [record the bill](./purchase_transaction#reverse-charge) as usual. India Compliance ticks **Is Reverse Charge** on it and adds the GST.

## How India Compliance books it {#accounts}

India Compliance books reverse charge in 2 rows of accounts, on the **Accounts** tab of **GST Settings**. A new company has these accounts already.

![Accounts tab of GST Settings with the Purchase Reverse Charge and Sales Reverse Charge rows](./assets/reverse_charge_stills_accounts.png)

- **Purchase Reverse Charge**: the GST that you owe on purchases under reverse charge. You pay it with GSTR-3B.
- **Sales Reverse Charge**: the GST on your sales under reverse charge. Your customer pays it to the government.

The **Purchase Reverse Charge** accounts are your RCM output accounts. Their names start with Input Tax, but they hold GST that you owe. So India Compliance keeps them under **Duties and Taxes**, with your output GST accounts. To use other accounts, see [Use your own reverse charge accounts](./purchase_transaction#add-reverse-charge-accounts-in-gst-settings).

### Example: a bill from a lawyer {#example}

On 5 Mar 2026, Meera Trivedi bills Resilient Tech ₹10,000 for legal services. The CGST and the SGST are ₹900 each. When Resilient Tech submits the bill, India Compliance books this entry:

![General Ledger of the bill from Meera Trivedi, with ₹900 each credited to Input Tax CGST RCM and Input Tax SGST RCM](./assets/reverse_charge_stills_ledger.png)

- Input Tax CGST and Input Tax SGST together get ₹1,800 on the debit side. This is your ITC.
- Input Tax CGST RCM and Input Tax SGST RCM together get ₹1,800 on the credit side. This is the GST that you owe.
- Creditors get ₹10,000. You pay Meera Trivedi her fee only, with no GST.

### A sale under reverse charge {#sale}

Turn on **Enable Reverse Charge in Sales Transactions** in [GST Settings](./gst_setup#general-settings). Then tick **Is Reverse Charge** on the Sales Invoice. India Compliance adds the GST in your output account. Then it deducts the GST again in your **Sales Reverse Charge** account. Your customer pays you the value only.

Malnad Silkweave Pvt Ltd pays ₹30,000 to sponsor Resilient Tech's ERPNext meetup. Resilient Tech is a partnership firm, and Malnad Silkweave Pvt Ltd is a company. So this sponsorship is under reverse charge. The invoice adds IGST of ₹5,400 and deducts it again. Its total is ₹30,000.
<small>Source: [Notification 07/2025-Central Tax (Rate), GST Council](https://gstcouncil.gov.in/sites/default/files/2025-01/ctr07-2025.pdf)</small>

![Sales Taxes and Charges of the invoice to Malnad Silkweave Pvt Ltd with IGST of ₹5,400 added and then deducted in Output Tax IGST RCM](./assets/reverse_charge_stills_sale.png)

After you file GSTR-1, India Compliance suggests a Journal Entry. It debits Output Tax IGST and credits Output Tax IGST RCM by ₹5,400. Then neither account has a balance for this sale. See [After you file](../gst-reports/gstr1#after-you-file).

## Pay the tax {#pay}

You must pay reverse charge in cash, with your GSTR-3B. You cannot pay it with ITC. After you pay it, you can claim the same GST as ITC.
<small>Source: [Reverse Charge Mechanism, GST flyer, GST Council](https://www.gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/Reverse%20charge%20Mechanism.pdf)</small>

::: steps

### Check the tax in GSTR-3B

[Generate the GSTR-3B](../gst-reports/gstr3b#gstr-3b-report) of the month. Row 3.1(d) shows the reverse charge that you owe. India Compliance counts each bill in the month of its **Posting Date**.

![Table 3.1 of GSTR-3B for March 2026 with ₹50,000 and GST of ₹9,000 in row (d)](./assets/reverse_charge_stills_gstr3b_rcm.png)

Resilient Tech owes ₹9,000 for March. The bill from Meera Trivedi has CGST ₹900 and SGST ₹900. The bill from Cirrusfield Cloud Inc has IGST ₹7,200.

### Pay it on the GST Portal

The GST Portal fills 3.1(d) from your <Term>GSTR-2B</Term>. A bill from a supplier without a GSTIN, or from abroad, is not in GSTR-2B. So [enter its tax in 3.1(d)](../gst-reports/gstr3b#check-before-you-file) yourself.
<small>Source: [Form GSTR-3B FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/GSTR3B.htm)</small>

Then pay the reverse charge from your Electronic Cash Ledger. File GSTR-3B.

### Record the payment

Open a new **Journal Entry**. Debit each reverse charge account by the tax that you paid. Credit the bank account that you paid from.

![Journal Entry with ₹7,200, ₹900 and ₹900 debited to the 3 RCM accounts, and ₹9,000 credited to Current Account](./assets/reverse_charge_journal.png)

If you keep an account for your Electronic Cash Ledger, credit that account in place of the bank.

:::

::: check
Resilient Tech has paid the ₹9,000 that it owed for March. Its reverse charge accounts have no balance.
:::

## In your returns {#returns}

| Case | GSTR-1 | GSTR-3B |
| --- | --- | --- |
| A listed service from a supplier with a GSTIN | Not in your GSTR-1. The supplier reports it, and it shows in your GSTR-2B. | 3.1(d), and the ITC in 4(A)(3) |
| A bill from a supplier without a GSTIN, such as Meera Trivedi | **Document Issued**, as an invoice for inward supply from an unregistered person | 3.1(d), and the ITC in 4(A)(3) |
| A service from abroad, such as Cirrusfield Cloud Inc | **Document Issued**, in the same row | 3.1(d), and the ITC in 4(A)(2) |
| A sale under reverse charge, such as the sponsorship | **B2B Reverse Charge**, with the GST that your customer pays | 3.1(a), with the value only |

![Table 4 of GSTR-3B for March 2026 with IGST ₹7,200 in 4(A)(2), and CGST and SGST of ₹900 each in 4(A)(3)](./assets/reverse_charge_stills_gstr3b_itc.png)

- By default, India Compliance claims the ITC in the month of the **Posting Date**, the same month as the tax. To claim it in the month after you pay, see [Claim the ITC on reverse charge in the next month](../gst-reports/itc_claim_period#rcm-purchase-invoice-with-itc-claimed-in-a-different-month).
- GSTR-1 counts a bill in **Document Issued** only if its number has at most 16 characters, such as `RCM/25-26/0001`. Use a [naming series](../ewaybill-and-einvoice/generating_e_invoice#before-you-start) like this for these bills.
