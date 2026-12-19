---
date: 2026-04-15
title: GST accounting after filing GSTR-3B
authors: [smit-vora]
description: "How to record GST set-off entries in your books after filing GSTR-3B: input credit, output liability, cash and credit ledgers, and reverse charge."
topics: [accounting, returns]
related_docs:
  - /docs/gst-reports/gstr3b
  - /docs/configuration/how_gst_is_applied#gst-accounts
---

Filing GSTR-3B is only half the job. The other half is to make your books show what happened: the inputs you claimed, the liability you set off and the cash you paid to the government. Most businesses file correctly but skip the accounting entries. Over time, the books and the GST Portal stop matching.

## The accounts you need

A typical GST setup in your books has these accounts:

**Input Accounts:** one each for CGST, SGST and IGST, and for Cess if it applies. They show the GST that you paid on purchases. This is the most GST that you can claim.

**Output Accounts:** one each for CGST, SGST and IGST. They show the GST that you collected on sales. This is your liability to the government.

**RCM Accounts:** you need them only if you have purchases under reverse charge. They show the tax that you pay directly to the government, because the supplier does not collect it.

In the Chart of Accounts, each is a group with 1 account for each tax:

<div class="account-tree">

- **Current Assets**
  - **Input GST**
    - Input CGST
    - Input SGST
    - Input IGST
- **Current Liabilities**
  - **Duties and Taxes**
    - **Output GST**
      - Output CGST
      - Output SGST
      - Output IGST
    - **RCM Payable**
      - CGST RCM Payable
      - SGST RCM Payable
      - IGST RCM Payable

</div>

## Mirror the GST Portal ledgers in your books

The GST Portal keeps ledgers for every GSTIN. Open them in Services → Ledger. The dashboard shows a summary.

**Electronic Credit Ledger:** your pool of claimed input tax credit with the government. You use it to pay liability.

**Electronic Cash Ledger:** the money that you deposited with the government by challan. If the credit does not cover the liability, you pay the rest from this ledger.

If you create matching accounts in your books (GST Credit Ledger and GST Cash Ledger), you can compare your balances with the GST Portal at any time. A difference shows at once.

Put them under Current Assets, because the government holds this value for you. Add 1 account for each tax.

<div class="account-tree">

- **Current Assets**
  - **GST Cash Ledger**
    - CGST Cash
    - SGST Cash
    - IGST Cash
  - **GST Credit Ledger**
    - CGST Credit
    - SGST Credit
    - IGST Credit

</div>

The Ledger Balance page on the GST Portal shows each ledger by tax. The table below shows the balances for the [example](#the-entries) later in this post, after steps 3 and 4. The purchase is from another state, so its credit is IGST. The sale is in the same state, so its liability is CGST and SGST.

| Ledger | IGST (₹) | CGST (₹) | SGST (₹) |
|---|---|---|---|
| Electronic Liability Register (Return related) | 0 | 100 | 100 |
| Electronic Cash Ledger | 0 | 75 | 75 |
| Electronic Credit Ledger | 50 | 0 | 0 |

Your GST Cash Ledger and GST Credit Ledger accounts must show the same balances.

::: info
The government also keeps an **Electronic Liability Register**. It records what you declared as payable in GSTR-3B Table 3.1 (output liability and RCM). If your books are correct, it matches your Output GST and RCM Payable balances. You can also keep a Liability account in your books. With it, Output and RCM move into Liability first. Then you set off Liability against Credit and Cash. For most businesses, it is simpler to set off Output and RCM against Credit and Cash directly, as the entries below show.
:::

## The entries

::: example
In one month, Resilient Tech does the following:

- Buys goods worth ₹1,000 + ₹100 GST.
- Sells goods worth ₹2,000 + ₹200 GST.
- Pays ₹150 to the government by challan.
- Claims ₹50 of input credit in GSTR-3B, out of ₹100 available.

This example covers regular output liability only, with no RCM. The RCM section later adds a case with reverse charge.
:::

### 1. Input GST on purchase

ERPNext posts this entry when you submit a purchase invoice.

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| Purchase | 1,000 | |
| Input GST | 100 | |
| Creditor (Supplier) | | 1,100 |

### 2. Output GST on sale

ERPNext posts this entry when you submit a sales invoice.

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| Debtor (Customer) | 2,200 | |
| Sales | | 2,000 |
| Output GST | | 200 |

### 3. Cash deposited with the government

Before you file, you deposit money by GST challan. It goes into the Electronic Cash Ledger on the GST Portal.

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| GST Cash Ledger | 150 | |
| Bank | | 150 |

### 4. Input credit claimed in GSTR-3B

In GSTR-3B, you declare how much input credit you claim. This amount can differ from your books. It depends on how your suppliers filed their returns and on what shows in your GSTR-2B.

Here, you claim ₹50 out of ₹100 available. The other ₹50 stays in Input GST for later periods.

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| GST Credit Ledger | 50 | |
| Input GST | | 50 |

### 5. Liability set off in GSTR-3B

You set off the output liability of ₹200 with credit and cash.

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| Output GST | 200 | |
| GST Credit Ledger | | 50 |
| GST Cash Ledger | | 150 |

Output GST is now zero. The balances of the Credit and Cash ledgers go down by the same amounts.

In ERPNext, post this entry with 1 line for each tax. The law sets the order of the set-off. IGST credit pays IGST first, then CGST and SGST. CGST credit never pays SGST. SGST credit never pays CGST. Here, the IGST liability is zero, so the IGST credit of ₹50 pays ₹25 of CGST and ₹25 of SGST.

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| Output CGST | 100 | |
| IGST Credit | | 25 |
| CGST Cash | | 75 |
| Output SGST | 100 | |
| IGST Credit | | 25 |
| SGST Cash | | 75 |

On the GST Portal, the **Payment of tax** table of GSTR-3B (Table 6.1) shows the same set-off. Its ITC and cash columns must match your journal entry. A shaded cell marks a credit that cannot pay the tax in that row.

<div class="blog-table">
<table class="gstr3b-payment">
<thead>
<tr><th rowspan="2">Tax</th><th colspan="2">Net tax payable (₹)</th><th colspan="3">Paid through ITC (₹)</th><th colspan="2">Paid in cash (₹)</th></tr>
<tr><th class="end">Reverse charge</th><th class="end">Other</th><th class="end">IGST</th><th class="end">CGST</th><th class="end">SGST</th><th class="end">Other</th><th class="end">Reverse charge</th></tr>
</thead>
<tbody>
<tr><td>IGST</td><td class="num end">0</td><td class="num end">0</td><td class="num end">0</td><td class="num end">0</td><td class="num end">0</td><td class="num end">0</td><td class="num end">0</td></tr>
<tr><td>CGST</td><td class="num end">0</td><td class="num end">100</td><td class="num end">25</td><td class="num end">0</td><td class="blocked"><span class="visually-hidden">Not allowed</span></td><td class="num end">75</td><td class="num end">0</td></tr>
<tr><td>SGST</td><td class="num end">0</td><td class="num end">100</td><td class="num end">25</td><td class="blocked"><span class="visually-hidden">Not allowed</span></td><td class="num end">0</td><td class="num end">75</td><td class="num end">0</td></tr>
</tbody>
</table>
</div>

::: tip
After you post all entries, your GST Cash Ledger and GST Credit Ledger balances must match the GST Portal. If they do not, find the cause.
:::

## Reverse charge (RCM)

If you have RCM purchases, your books get 3 more entries. In this example, Resilient Tech also buys a service worth ₹500 under reverse charge, from a supplier in the same state. The GST is ₹50: CGST ₹25 and SGST ₹25.

### RCM on purchase

ERPNext posts this entry when you submit the purchase invoice. The supplier does not charge the GST, so you owe the supplier ₹500 and the government ₹50.

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| Purchase | 500 | |
| Input GST | 50 | |
| Creditor (Supplier) | | 500 |
| RCM Payable | | 50 |

### RCM liability set-off

You pay the RCM liability from your Cash Ledger when you file GSTR-3B.

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| RCM Payable | 50 | |
| GST Cash Ledger | | 50 |

In ERPNext, post this entry with 1 line for each tax. Pay each tax from the cash account of the same tax. For an RCM purchase in the same state, the entry is:

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| CGST RCM Payable | 25 | |
| CGST Cash | | 25 |
| SGST RCM Payable | 25 | |
| SGST Cash | | 25 |

::: warning
Your total cash deposit must cover both the regular liability and the RCM. In this example, the bank payment is ₹200 (₹150 regular + ₹50 RCM), not ₹150.
:::

### RCM input credit claimed in GSTR-3B

You can claim the input credit on RCM only after you pay the tax in cash. Claim it in the same GSTR-3B, in Table 4(A)(3).

| Account | Debit (₹) | Credit (₹) |
|---|---|---|
| GST Credit Ledger | 50 | |
| Input GST | | 50 |

In ERPNext, post this entry with 1 line for each tax: ₹25 from Input CGST to CGST Credit, and ₹25 from Input SGST to SGST Credit. In this example, the ₹50 stays in the GST Credit Ledger.

## Check the balances

After you post all entries, check these balances:

- **Output GST:** zero, because you set it off in full.
- **RCM Payable:** zero, because you paid it in full.
- **Input GST:** only the unclaimed balance, which is ₹50 in this example.
- **GST Cash Ledger:** zero in this example, after the deposit of ₹200. It matches the Electronic Cash Ledger on the GST Portal.
- **GST Credit Ledger:** ₹50 in this example, the RCM credit. It matches the Electronic Credit Ledger on the GST Portal.

## Record the entries in ERPNext with India Compliance

ERPNext posts steps 1 and 2 and the RCM purchase when you submit the invoices.

You post steps 3 to 5, the RCM set-off and the RCM credit claim yourself. Use a **Journal Entry** for each.

1. Open a new **Journal Entry**. In **Entry Type**, select **Journal Entry**.
2. Add the accounts and amounts as shown above.
3. Set **Posting Date** to the GSTR-3B filing period.
4. Add a remark, for example "GSTR-3B set-off for March 2026".

::: tip
Create a **Journal Entry template** in ERPNext for these entries, which repeat each month. Each month, change only the amounts.
:::
