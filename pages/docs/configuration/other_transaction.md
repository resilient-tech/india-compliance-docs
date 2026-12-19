---
description: Reverse ITC with a Journal Entry in ERPNext. India Compliance puts the reversal in Table 4(B) of GSTR-3B.

og_title : Reverse ITC - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/other_transaction

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Reverse ITC - India Compliance Documentation"
    description: "Reverse ITC with a Journal Entry in ERPNext. India Compliance puts the reversal in Table 4(B) of GSTR-3B."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/other_transaction"
---

# Reverse ITC {#reversal-of-input-tax-credit}

Use a Journal Entry to give back <Term>ITC</Term> that you claimed on a purchase. If the law blocks ITC on an item, [mark the item](./purchase_transaction#configurations) in place of this. India Compliance then reverses the ITC on each Purchase Invoice.

:::: steps

### Select the reason

On a new **Journal Entry**, select **Reversal Of ITC** in **Entry Type**. Then select the **Reversal Type**.

| Reversal Type | Select it when | Row in GSTR-3B |
| --- | --- | --- |
| As per rules 42 & 43 of CGST Rules | You cannot claim the ITC again, such as ITC on purchases for exempt sales | Table 4(B)(1) |
| Others | You can claim the ITC again later, such as a bill that you did not pay in 180 days | Table 4(B)(2) |

<small>Source: [Circular 170/02/2022-GST, CBIC](https://cbic-gst.gov.in/pdf/Circular-170-02-2022-GST.pdf)</small>

![New Journal Entry with the Entry Type Reversal Of ITC and the Reversal Type As per rules 42 & 43 of CGST Rules](./assets/other_transaction_reversal_type.webp)

### Select the GSTIN

If your company has more than one GSTIN, select the one that claimed the ITC in **Company GSTIN**. If it has only one, India Compliance fills it.

### Enter the amounts

In **Accounting Entries**, credit the input GST accounts. Debit the account that takes the cost, such as GST Expense.

::: example
10% of the sales of Resilient Tech are exempt. So it gives back 10% of the ₹9,000 of ITC on its office rent.

![Accounting Entries with Input Tax CGST and Input Tax SGST credited ₹450 each and GST Expense debited ₹900](./assets/other_transaction_reversal_accounts.webp)
:::

### Save and submit

Click **Save**, then click **Submit**.

::::

::: check
Table 4(B) of your GSTR-3B has the reversal, in the month of the **Posting Date**.
:::

If you can claim the ITC again later, make a new Journal Entry. Select **Reclaim of ITC Reversal** in **Entry Type**, and debit the input GST accounts. It shows in Table 4(A)(5) and Table 4(D)(1) of GSTR-3B.

## If something goes wrong

::: details Company GSTIN is mandatory if any GST account is present.
**Why:** your company has more than one GSTIN, and the Journal Entry has a GST account.

**Fix:** select the **Company GSTIN**.
:::
