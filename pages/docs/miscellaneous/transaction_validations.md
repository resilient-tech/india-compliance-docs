---
description: Discover India Compliance in ERPNext for efficient validations ensuring Indian tax compliance. Covering missing fields, PIN code, HSN code, e-Waybill, duplicate IRN checks, and GST routing.
og_title : India Compliance Validations - ERPNext Documentation
og_url : https://docs.indiacompliance.app/docs/miscellaneous/transaction_validations

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "India Compliance Validations - ERPNext Documentation"
    description: "Discover India Compliance in ERPNext for efficient validations ensuring Indian tax compliance. Covering missing fields, PIN code, HSN code, e-Waybill, duplicate IRN checks, and GST routing."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/miscellaneous/transaction_validations"
---

# Validations

India Compliance checks each transaction against GST rules before you submit it.


## Missing Fields
Missing fields could be the reason for the failure of an e-Invoice or e-Waybill.
India Compliance ensures all fields are valid before submitting the data.
Mode Of Transport, Transporter Name or ID is entered or not; all the fields in address like state number, and pin code, are present.

## Pincode
When you save an Address in India, India Compliance checks the postal code. It must have 6 digits and cannot start with 0. Its first 3 digits must match the state, as per the e-Invoice Master Codes.

## HSN Code
According to the GST Law, your itemized invoices must contain the HSN Code related to that item. India Compliance checks the validity of the HSN Code and ensures correct HSN with minimum code digit is present.

![Invalid HSN](./assets/invalid_hsn.png)

## Validity of e-Waybill
An e-way bill is valid for a particular period, which is based on the distance travelled by the goods. Validity is calculated from the date and time of generation of the e-way bill.
India Compliance allows an update only within the validity period, and a cancellation only within 24 hours of generation.

## e-Waybill Applicability
There are some cases where the e-Waybill is not applicable.API checks for applicability before making a request.
e-Waybill is not generated when all items have service HSN codes. For a Sales or Purchase Invoice with no taxable item, the e-Waybill is generated as a Bill of Supply.

## Duplicate IRN
If a taxpayer has already generated an IRN for a particular invoice number, then an IRN cannot be generated again on the same invoice number. India Compliance fetches the existing IRN and updates it on the invoice when the buyer GSTIN and invoice amount match. If they differ, you see an error with the steps to correct it.

## Proper GST Account
Proper routing of GST Transactions to valid GST Accounts is very important.
India Compliance checks if the correct GST Account is selected for a particular transaction.

![Invalid Account](./assets/invalid_account.png)

## Document Name
As per the provisions of GST, any document reported to GSTN or NIC should have a valid name.

- Should be alphanumeric
- It can contain dash (-) or slash (/)
- It must start with a letter or a digit
- It should not exceed 16 characters

However, if your series names are suffixed for amendments (eg: `SINV-222-1` with `-1` for amendment), you should restrict the naming to 14 characters.

You can continue using default naming for amendments, by having appropriate configuration in the Document Naming Settings (so amendmed document would be like `SINV-223`).

This configuration is applicable for all documents reported through e-Waybill/e-Invoice/GSTR-1. Hence it is recommended to have a valid naming convention for all documents including Purchase Invoice, Purchase Receipt and Delivery Note.
