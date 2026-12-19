---
date: 2026-04-20
title: "GST refund accounting: exports and inverted duty"
authors: [smit-vora]
updated: 2026-12-19
description: Record GST refunds in your books for exports with and without GST, and for inverted duty, from receivable to receipt.
topics: [accounting]
related_docs:
  - /docs/configuration/how_gst_is_applied#gst-accounts
  - /docs/configuration/sales_transaction
  - /docs/configuration/credit_and_debit_notes#gst-refund
---

GST refunds come in 2 kinds:

- You paid the tax and want it back against a specific invoice.
- Your credit ledger grows faster than your liability can use it.

Each kind needs a different entry in your books.

## Set up the refund receivable accounts

Every rupee that you expect back from the government is a receivable. Create one account for each GST component (CGST, SGST, IGST), or one account for all components. These accounts show the amount that is pending with the GST Portal until the refund reaches your bank.

In India Compliance, set them in the **Output Refund** row on the **Accounts** tab of **GST Settings**. India Compliance then validates them for sales transactions that need a refund.

![Output Refund row on the Accounts tab of GST Settings, with the CGST, SGST and IGST Refund Receivable accounts](../assets/gst_refund_accounting_settings.webp)

## Refund against a specific sales invoice

This applies when you pay GST on a sale and then claim it back. The most common case is **Export with Payment of IGST**. You pay the tax to the government as a normal output liability. The customer does not pay it, so you claim it as a refund.

On the sales invoice, post the tax to the Refund Receivable account. Do not add it to the customer's total. The invoice then shows only the net amount that the customer pays.

### Record the sale

::: example
Resilient Tech makes an export sale of ₹60,000 with 18% IGST.

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| Debtor (Customer) | 60,000 | |
| IGST Refund Receivable | 10,800 | |
| Sales | | 60,000 |
| Output IGST | | 10,800 |

The customer owes only ₹60,000. The ₹10,800 IGST is a receivable from the government.
:::

![Export invoice with Output Tax IGST at 18% and IGST Refund Receivable at -18%, so the grand total stays at the net amount of £500](../assets/gst_refund_accounting_invoice.webp "The invoice is in pounds: £500 at ₹120 is ₹60,000, and IGST of £90 is ₹10,800.")

Output IGST still shows as a liability. You set it off in the normal GSTR-3B cycle, against credit or cash. This works exactly like a domestic sale.

### Record the refund receipt

The GST Portal processes the refund and credits your bank. Book the receipt against the receivable:

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| Bank | 10,800 | |
| IGST Refund Receivable | | 10,800 |

![Bank Entry for the refund: Current Account debited and IGST Refund Receivable credited with ₹10,800](../assets/gst_refund_accounting_received.webp)

::: tip
Keep a separate register of refund applications: date applied, ARN, amount and status. The balance of IGST Refund Receivable must equal the total of the pending ARNs at any time. If it does not, you missed an entry, or the GST Portal delayed a refund.
:::

## Other refunds

These refunds are not tied to a specific sales invoice. There are 2 common cases:

- **Export without Payment of IGST** (under LUT): there is no output GST on the export. Your input credit keeps growing, because you do not use it to set off any liability.
- **Inverted Duty Structure**: the output tax rate is lower than the input tax rate. Credit grows faster than you can use it.

In both cases, the refund is against the accumulated ITC in your Electronic Credit Ledger. There is no sales-side entry. The refund has 2 stages in your books, because the GST Portal reduces your credit ledger when you file, not when the money arrives.

### Record the refund filing

When you file the refund application, the GST Portal debits your Electronic Credit Ledger. You can no longer use that ITC to set off tax. Record this in your books at once. Move the amount out of GST Credit Ledger and into a receivable.

::: example
Resilient Tech claims ₹50,000 of accumulated IGST credit as a refund.

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| IGST Refund Receivable | 50,000 | |
| GST Credit Ledger | | 50,000 |
:::

![Journal Entry on the day of filing: IGST Refund Receivable debited and Input Tax IGST credited with ₹50,000](../assets/gst_refund_accounting_claimed.webp "In ERPNext, Input Tax IGST is the account for the IGST in your GST Credit Ledger.")

After this entry, your GST Credit Ledger still matches the GST Portal. The ₹50,000 shows as pending recovery from the government.

### Record the refund receipt

The GST Portal processes the application and credits your bank. Clear the receivable:

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| Bank | 50,000 | |
| IGST Refund Receivable | | 50,000 |

This entry has the same structure as the receipt entry for a specific invoice: Bank debited, Refund Receivable credited.

::: info
If the GST department rejects the refund or sanctions only part of it, the GST Portal credits the unclaimed amount back to your Electronic Credit Ledger. Reverse that amount in your books: debit GST Credit Ledger and credit IGST Refund Receivable. Both sides then stay in sync.
:::

## Record refunds in ERPNext with India Compliance

**Set up once:** On the **Accounts** tab of **GST Settings**, add an **Output Refund** row. Map your IGST, CGST and SGST refund receivable accounts.

**Export with GST invoices:** Select the export GST treatment on the Sales Invoice. If you set the refund accounts, the tax posts to the receivable. It does not add to the customer's total.

**Refund entries:** Use **Journal Entry** for each stage.

- **On filing (other refunds only):** In **Entry Type**, select **Journal Entry**. Debit the Refund Receivable account and credit GST Credit Ledger. Set **Posting Date** to the date of filing on the GST Portal.
- **On receipt (both kinds):** In **Entry Type**, select **Bank Entry**. Debit Bank and credit the Refund Receivable account. Set **Posting Date** to the date the refund reaches your bank.
