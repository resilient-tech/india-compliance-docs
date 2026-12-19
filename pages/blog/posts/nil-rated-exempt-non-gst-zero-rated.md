---
date: 2024-04-30
updated: 2026-12-19
title: Difference between nil-rated, exempt, non-GST and zero-rated supplies
authors: [smit-vora]
description: Tell nil-rated, exempt, non-GST and zero-rated supplies apart, and see how India Compliance shows each in e-Invoice and GSTR-1.
topics: [tax-rates, returns]
related_docs:
  - /docs/configuration/how_gst_is_applied#transactions-without-gst
  - /docs/gst-reports/gstr1
---

India Compliance has 5 GST treatments: Nil-Rated, Exempt, Non-GST, Zero-Rated and Taxable. This post explains the difference between them and how India Compliance handles each one.

## GST treatments

This table summarises the GST treatments:

| GST treatment | Meaning | Input tax credit | Examples |
|---|---|---|---|
| Nil-Rated | GST at 0% | Not available | Unpacked grains |
| Exempt | No GST, by a notification under the GST Act | Not available | Education |
| Non-GST | Outside the scope of GST | Not available | Petrol, alcohol for drinking |
| Zero-Rated | Exports, and supplies to an SEZ for authorised operations | Available | Any item that you export |
| Taxable | GST at more than 0% | Available | Electronics, stationery |

### Nil-rated

Nil-rated supplies are supplies with a GST rate of 0%. They can include daily essentials. You cannot claim input tax credit on goods or services that you use to make nil-rated supplies.

### Exempt

Exempt supplies are supplies that GST does not tax, in the public interest. This can apply to certain goods or transactions. You cannot claim input tax credit on goods or services that you use to make exempt supplies.

### Non-GST

Non-GST supplies are supplies that GST does not cover. You cannot claim input tax credit on goods or services that you use to make non-GST supplies.

### Zero-rated

Exports, and supplies to an SEZ (Special Economic Zone) for its authorised operations, are zero-rated supplies. The supplier can claim input tax credit on goods or services that they use to make zero-rated supplies. This applies whether the supply is taxable, exempt or nil-rated.

### Taxable

All other supplies, which GST taxes, are taxable supplies.

## Difference between nil-rated and exempt supplies

- **Nil-Rated:** applies to a specific list of goods and services with a GST rate of 0%. The government sets GST rates on the recommendation of the GST Council, and notifies each change.
- **Exempt:** applies to goods and services that GST does not tax, in the public interest. The government, on the recommendation of the GST Council, can exempt certain goods and services from GST. It can also exempt certain transactions or persons.

## How India Compliance handles these treatments

### Transactions

The Item Tax Template has a **GST Treatment** field. It sets the GST treatment of the item. You can set it to Nil-Rated, Exempt, Non-GST or Taxable. You cannot set it to Zero-Rated.

Transactions fetch the GST treatment from the Item Tax Template.

#### Zero-rated in transactions

If the transaction is an export or a supply to an SEZ, India Compliance sets the GST treatment of all items to Zero-Rated.

#### Default GST treatment in transactions

If the transaction has no taxes, or has taxes at 0% by default, India Compliance sets the GST treatment to Nil-Rated. In all other cases, it sets Taxable.

### e-Invoice

- **Fully non-taxable invoice:** If all items are Nil-Rated, Exempt or Non-GST, e-Invoice does not apply. You do not see an option to generate it.
- **Partially non-taxable invoice:** If some items are Nil-Rated, Exempt or Non-GST, e-Invoice applies to a B2B transaction. The e-Invoice reports the non-taxable items as other charges. This makes GSTR-1 report them correctly.
- **Zero-rated invoice:** e-Invoice applies.

### GSTR-1

- **Fully non-taxable invoice:** If all items are Nil-Rated, Exempt or Non-GST, GSTR-1 shows the whole invoice in the Nil-Exempt section.
- **Partially non-taxable invoice:** If some items are Nil-Rated, Exempt or Non-GST, GSTR-1 splits the invoice into the Taxable and Nil-Exempt sections. It shows the taxable items in the B2B or B2C section. It shows the Nil-Exempt items in the Nil-Exempt section.
- **Zero-rated invoice:** GSTR-1 shows it in the B2B section (if SEZ) or the Export section.
