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

## Check the status on an invoice {#check-the-status-on-an-invoice}

India Compliance checks the GSTIN of the party on every invoice, order and quotation. It stops the document if the GSTIN does not fit its date:

- The GSTIN is cancelled on or before the date.
- The GSTIN is registered after the date.
- The status is **Inactive**, **Provisional** or **Suspended**.

![A new Purchase Invoice from Sarthak Printers stopped, because the GSTIN of the supplier is cancelled from 30-09-2026](./assets/gstin_status.webm "Sarthak Printers in Vadodara closed its GST registration on 30 Sep 2026. Resilient Tech enters its bill on 17 Dec 2026.")

The status shows under **Billing Address GSTIN** or **Supplier GSTIN**, on the **Address & Contact** tab. If India Compliance stops a document, see [Party GSTIN … is cancelled on …](./transaction_validations#party-gstin-is-cancelled-on) for the fix.

![Address & Contact tab of the bill with the status Cancelled under Supplier GSTIN](./assets/gstin_status_status.png)

India Compliance gets the status from the GST Portal again if the last check is older than **GSTIN Status Refresh Interval (In Days)** in **GST Settings**. The default is 30 days. Each check uses an API credit. See [Check GSTINs less often](../getting-started/india_compliance_account#check-gstins-less-often).

To turn off these checks, untick **Refresh and Validate GSTIN Status in Transactions** in **GST Settings**.

To find the customers and suppliers whose GSTIN is cancelled, use the [GSTIN Status report](../gst-reports/miscellaneous_reports#gstin-status).

## If something goes wrong

::: details Autofill is not supported in sandbox mode
**Why:** your site uses the [sandbox](../developer-guide/sandbox), and the sandbox does not have this check.

**Fix:** open **GST Settings** and untick **Use API in Sandbox Mode?**.
:::
