---
description: Check the GSTIN or UIN of a new customer or supplier in ERPNext with India Compliance. You see its status, and India Compliance fills in the name and the address.

og_title : Check the GSTIN of a new party - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/miscellaneous/gstin_verification

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Check the GSTIN of a new party - India Compliance Documentation"
    description: "Check the GSTIN or UIN of a new customer or supplier in ERPNext with India Compliance. You see its status, and India Compliance fills in the name and the address."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/miscellaneous/gstin_verification"
---

# Check the GSTIN of a new party

Enter the <Term>GSTIN</Term> or UIN when you create a customer, a supplier or an address. India Compliance gets the details from the GST Portal. It shows the status of the GSTIN and fills in the form for you.

Do this before the first transaction with a new party. If the GSTIN is wrong, you can correct it immediately.

## Before you begin

- Sign up for an [India Compliance Account](../getting-started/india_compliance_account).
- In **GST Settings**, tick **Enable API Features**.
- Under **Other APIs**, keep **Autofill Party Information based on GSTIN** ticked.

## Check the GSTIN

1. Create a Customer, a Supplier or an Address. A short form opens.
2. Enter the number in **GSTIN / UIN**. The status shows under the field, for example **Active** or **Cancelled**. India Compliance fills in the name, the GST category and the address.
3. Compare the details with the ones that the party gave you.
4. Click **Save**.

## Check the status again later

Open the customer, the supplier or the address. The status shows under **GSTIN / UIN**, with the time of the last check. To get the current status, click the refresh icon next to the time.

![GSTIN of Malnad Silkweave Pvt Ltd with the status Active and the time of the last check](./assets/gstin_verification_status.png)

## If something goes wrong

::: details Autofill is not supported in sandbox mode
**Why:** your site uses the [sandbox](../developer-guide/sandbox), and the sandbox does not have this check.

**Fix:** open **GST Settings** and untick **Use API in Sandbox Mode?**.
:::
