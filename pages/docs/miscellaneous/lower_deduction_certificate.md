---
description: Record a supplier's lower or nil TDS certificate in ERPNext. India Compliance deducts TDS at the certificate's rate until its limit is used up, then goes back to the normal rate.

og_title : Use a lower deduction certificate - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/miscellaneous/lower_deduction_certificate

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Use a lower deduction certificate - India Compliance Documentation"
    description: "Record a supplier's lower or nil TDS certificate in ERPNext. India Compliance deducts TDS at the certificate's rate until its limit is used up, then goes back to the normal rate."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/miscellaneous/lower_deduction_certificate"
---

# Use a lower deduction certificate

A supplier gives you a certificate for TDS at a lower rate, or none at all. Record it once. India Compliance deducts at that rate on the bills it covers, and goes back to the normal rate when the limit runs out.

::: info Legal basis
Section 395(1) of the [Income Tax Act 2025](https://egazette.gov.in/WriteReadData/2025/265620.pdf), in force from 1 Apr 2026, as amended by section 86 of the [Finance Act 2026](https://egazette.gov.in/WriteReadData/2026/271439.pdf). The supplier applies to the Income Tax Department for the certificate. While it's valid, whoever pays them deducts at its rate, or doesn't deduct if it says nil. Checked 16 Dec 2026.
:::

Chirag Chauhan is wiring Resilient Tech's new office, and his bills [already carry TDS at 1%](../configuration/tds_configuration#tds-in-a-purchase-invoice). His certificate allows 0.5% on up to ₹1,00,000, from 20 Aug 2026 to 31 Mar 2027.

| Chirag's bill | Amount | Under the certificate | TDS |
| --- | --- | --- | --- |
| 24 Aug 2026 | ₹40,000 | All of it | [₹200](#use-in-purchase-invoice) |
| 31 Aug 2026 | ₹80,000 | ₹60,000, and the limit is used up | [₹500](#when-the-limit-runs-out) |

## Before you begin {#prerequisites}

The supplier needs a **PAN** and a **Tax Withholding Category**: see [Set up the supplier](../configuration/tds_configuration#apply-tds-to-a-supplier).

## Record the certificate {#how-to-create-a-lower-deduction-certificate}

Open a new **Lower Deduction Certificate** and copy the details from Chirag's. Pick the same **Tax Withholding Category** as on his Supplier, or the certificate won't apply to his bills. For a nil certificate, the rate is 0.

![Chirag's certificate at 0.5% with a limit of ₹1,00,000, valid from 20 Aug 2026 to 31 Mar 2027](./assets/lower_deduction_certificate_record.png)

::: details Valid From date not in Fiscal Year …
**Why:** the certificate starts outside the **Fiscal Year** you picked. **Valid Up To** has the same message. **Fix:** pick the year that covers both dates.
:::

::: details There is already a valid Lower Deduction Certificate … for Supplier … against category … for this time period.
**Why:** a supplier has one certificate at a time for a category. **Fix:** open the one in the message. If yours is a new certificate, start it the day after the old one ends.
:::

## Book their bills {#using-lower-deduction-certificate}

### While there's limit left {#use-in-purchase-invoice}

Book Chirag's ₹40,000 bill of 24 Aug the way you always do. India Compliance finds the certificate by his PAN and deducts ₹200, where 1% would have been ₹400. You pay him ₹39,800, and ₹60,000 of the limit is left.

![Chirag's ₹40,000 bill with ₹200 deducted to TDS Payable, leaving ₹39,800](./assets/lower_deduction_certificate_inside_limit.png)

The certificate goes by the **Posting Date** of the bill that deducts the TDS, so Chirag's bills from before 20 Aug keep their 1%. If another of your suppliers has Chirag's PAN, they share his certificate and its limit.

### When the limit runs out {#when-the-limit-runs-out}

A week later Chirag bills ₹80,000, more than the ₹60,000 that's left. TDS is ₹500, and you pay him ₹79,500.

![Chirag's ₹80,000 bill with ₹500 deducted to TDS Payable, leaving ₹79,500](./assets/lower_deduction_certificate_over_limit.png)

India Compliance has split the bill for you: 0.5% on ₹60,000 is ₹300, and 1% on the other ₹20,000 is ₹200. **Tax Withholding Entries** on the invoice shows the 2 parts (version 16 onwards).

![Tax Withholding Entries with ₹60,000 at 0.5% and ₹20,000 at 1%](./assets/lower_deduction_certificate_split.png)

His next bill is back to 1%.
