---
date: 2024-05-27
title: How to report e-commerce transactions in GSTR-1 using India Compliance
authors: [priyansh-shah]
updated: 2026-12-19
description: Set up sales through e-commerce operators, and report them in Table 14 of GSTR-1 and in GSTR-3B.
topics: [returns]
related_docs:
  - /docs/configuration/sales_transaction
  - /docs/gst-reports/gstr1
---

The government added a new section to GSTR-1 for sales through e-commerce operators. It is Table 14 of GSTR-1.

## Understand e-commerce transactions

When a supplier sells goods or services through an e-commerce operator, the supplier must report the sale in Table 14 of GSTR-1. The supplier also reports the sale in the regular categories of GSTR-1, for example B2B or B2C.

Table 14 has 2 categories:

- **Section 52:** The e-commerce operator collects TCS (Tax Collected at Source) from the supplier at the time of payment and deposits it with the government. The supplier is liable to pay the GST. For example, sales through Amazon or Flipkart.

- **Section 9(5):** The e-commerce operator pays the tax for the supplier, so the operator is liable to pay the GST. The supplier issues the invoice to the e-commerce operator under Reverse Charge Mechanism. For example, sales through Uber or Swiggy.

## Record e-commerce transactions in India Compliance

### Set up

To record sales through e-commerce operators, tick **Enable Sales through E-commerce Operators** in **GST Settings**.

![Enable Sales through E-commerce Operators ticked on the General tab of GST Settings](../assets/e_commerce_in_gstr_1_settings.webp)

### Create transactions

Create Sales Transactions as usual.

On the **More Info** tab, in the **GST Details** section, enter the GSTIN of the e-commerce operator in **E-commerce GSTIN**. India Compliance then sets the **E-commerce Supply Type** by itself, based on reverse charge.

![E-commerce Supply Type set to Liable to collect tax u/s 52(TCS) in the GST Details of a Sales Invoice](../assets/e_commerce_in_gstr_1_supply_type.webp)

The E-commerce Supply Type is one of:

- Liable to collect tax u/s 52(TCS)
- Liable to pay tax u/s 9(5)

### e-Invoice

If you enabled e-Invoice, you do not usually generate an e-Invoice for e-commerce transactions. The e-commerce operator generates it.

### Report GSTR-1

To see the summary of your e-commerce transactions, generate **GSTR-1** for the month. They show on the **Books** tab under **Supplies made through E-commerce Operators**.

![Books tab of GSTR-1 with the sales through an e-commerce operator under Supplies made through E-commerce Operators](../assets/e_commerce_in_gstr_1_gstr1.webp)

You can also download Excel and JSON files to fill in your GSTR-1 return.

### Report GSTR-3B

If you make a supply under section 9(5) with reverse charge, report it in GSTR-3B under **3.1.1 Supplies notified under section 9(5) of the CGST Act, 2017**.

Report all other supplies under **3.1 Tax on outward and reverse charge inward supplies**.

In 3.1.1, row (i) is for the e-commerce operator. You report your sales in row (ii). Enter only the taxable value, because the e-commerce operator pays the tax.

For example, a restaurant sells food worth ₹50,000 through a food delivery app. It reports the sale in GSTR-3B like this. A shaded cell is a cell that the GST Portal does not let you fill.

<div class="blog-table" tabindex="0" role="region" aria-label="GSTR-3B table 3.1.1 example">
<table>
<thead>
<tr><th>Nature of Supplies</th><th class="end">Total Taxable Value (₹)</th><th class="end">Integrated Tax (₹)</th><th class="end">Central Tax (₹)</th><th class="end">State/UT Tax (₹)</th><th class="end">CESS (₹)</th></tr>
</thead>
<tbody>
<tr><th scope="row" class="wide">(i) Taxable supplies on which electronic commerce operator pays tax u/s 9(5)</th><td class="num end">0</td><td class="num end">0</td><td class="num end">0</td><td class="num end">0</td><td class="num end">0</td></tr>
<tr><th scope="row" class="wide">(ii) Taxable supplies made by registered person through electronic commerce operator, on which electronic commerce operator is required to pay tax u/s 9(5)</th><td class="num end">50,000</td><td class="blocked"><span class="visually-hidden">Not allowed</span></td><td class="blocked"><span class="visually-hidden">Not allowed</span></td><td class="blocked"><span class="visually-hidden">Not allowed</span></td><td class="blocked"><span class="visually-hidden">Not allowed</span></td></tr>
</tbody>
</table>
</div>

Do not include the ₹50,000 in 3.1 as well.
