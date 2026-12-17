---
description: Record a supplier's lower or nil TDS certificate in ERPNext. India Compliance deducts TDS at the rate of the certificate until its limit is used up, then at the normal rate.

og_title : Use a lower deduction certificate - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/miscellaneous/lower_deduction_certificate

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Use a lower deduction certificate - India Compliance Documentation"
    description: "Record a supplier's lower or nil TDS certificate in ERPNext. India Compliance deducts TDS at the rate of the certificate until its limit is used up, then at the normal rate."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/miscellaneous/lower_deduction_certificate"
---

# Use a lower deduction certificate

A supplier can get a certificate from the Income Tax Department for TDS at a lower rate, or for no TDS. Record it one time. India Compliance then deducts TDS at the rate of the certificate until its limit is used up.

While the certificate is valid, you must deduct TDS at its rate. If it is a nil certificate, do not deduct TDS.
<small>Source: [Section 395, Income Tax Department](https://www.incometaxindia.gov.in/w/section-395-6)</small>

## Before you begin {#prerequisites}

- [Set up the supplier](../configuration/tds_configuration#apply-tds-to-a-supplier) with a **PAN** and a **Tax Withholding Category**.

## Record the certificate {#how-to-create-a-lower-deduction-certificate}

1. Open a new **Lower Deduction Certificate**.
2. Select the same **Tax Withholding Category** as on the Supplier. If it is different, India Compliance does not use the certificate.
3. Enter the other details from the certificate. If it is a nil certificate, enter 0 in **Rate Of TDS As Per Certificate**.
4. Click **Save**.

::: example Chirag Chauhan
![Chirag Chauhan's certificate at 0.5% with a limit of ₹1,00,000, valid from 20 Aug 2026 to 31 Mar 2027](./assets/lower_deduction_certificate_record.png)

This is the certificate of Chirag Chauhan, a contractor with a normal rate of 1%. It allows 0.5% on a total of ₹1,00,000, from 20 Aug 2026 to 31 Mar 2027.
:::

## Enter the bills {#using-lower-deduction-certificate}

[Enter each bill](../configuration/tds_configuration#tds-in-a-purchase-invoice) as a Purchase Invoice. India Compliance finds the certificate by the PAN of the supplier.

::: example Chirag Chauhan, August 2026
| Bill | Amount | At 0.5% | At 1% | TDS | You pay |
| --- | --- | --- | --- | --- | --- |
| 24 Aug 2026 | ₹40,000 | ₹40,000 | None | ₹200 | ₹39,800 |
| 31 Aug 2026 | ₹80,000 | ₹60,000 | ₹20,000 | ₹500 | ₹79,500 |
:::

### If the bill is within the limit {#use-in-purchase-invoice}

India Compliance deducts TDS at the rate of the certificate. On the 1st bill, the TDS is ₹200. At the normal rate, it would be ₹400. After this bill, ₹60,000 of the limit is left.

![Chirag Chauhan's ₹40,000 bill with ₹200 deducted to TDS Payable, leaving ₹39,800](./assets/lower_deduction_certificate_inside_limit.png)

- The **Posting Date** of the bill that deducts the TDS decides the rate. Chirag Chauhan's bills before 20 Aug 2026 keep the rate of 1%.
- If 2 suppliers have the same PAN, they share the certificate and its limit.

### If the bill is more than the limit left {#when-the-limit-runs-out}

India Compliance divides the bill into 2 parts. On the 2nd bill, the TDS is 0.5% of ₹60,000, which is ₹300, and 1% of ₹20,000, which is ₹200.

In version 16 onwards, **Tax Withholding Entries** on the invoice shows the 2 parts.

![Tax Withholding Entries with ₹300 on ₹60,000 at 0.5% and ₹200 on ₹20,000 at 1%](./assets/lower_deduction_certificate_split.png)

The next bill has TDS at 1%.

## If something goes wrong

::: details Valid From date not in Fiscal Year …
**Why:** the certificate starts outside the **Fiscal Year** that you selected. **Valid Up To** has the same message.

**Fix:** select the fiscal year that includes both dates.
:::

::: details There is already a valid Lower Deduction Certificate … for Supplier … against category … for this time period.
**Why:** a supplier can have only 1 certificate at a time for a category.

**Fix:** open the certificate in the message. If yours is a new certificate, start it the day after the old one ends.
:::
