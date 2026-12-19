---
pageClass: error-list
outline: 2
description: The messages India Compliance shows when an e-Invoice or e-Waybill fails, why each message shows, and how to fix it.

og_title : Fix e-Invoice and e-Waybill errors - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/troubleshooting

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Fix e-Invoice and e-Waybill errors - India Compliance Documentation"
    description: "The messages India Compliance shows when an e-Invoice or e-Waybill fails, why each message shows, and how to fix it."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/troubleshooting"
---

# Fix e-Invoice and e-Waybill errors

If an e-Invoice or an e-Waybill fails, copy the message. Open the search at the top of the page and paste the message or its code. The cause and the fix are below each message.

| Section | Read it when |
| --- | --- |
| [Connecting to the API](#connecting-to-the-api) | The message is about the API or the portal |
| [Codes from the e-Invoice portal](#codes-from-the-e-invoice-portal) | The message has a code from the portal |
| [Generating an e-Invoice](#generating-an-e-invoice) | You submit an invoice or generate its e-Invoice |
| [Generating an e-Waybill](#generating-an-e-waybill) | You generate an e-Waybill |
| [Changing a submitted invoice](#changing-a-submitted-invoice) | You change the address or the transporter |
| [Cancelling](#cancelling) | You cancel an e-Invoice, an e-Waybill or the invoice |

Codes on this page: [1017](#_1017-incorrect-user-id-user-does-not-exists), [1018](#_1018-client-id-is-not-mapped-to-this-user), [1019](#_1019-incorrect-password), [2150](#_2150-duplicate-irn), [2273](#_2273-dispatch-from-pin-code-cannot-be-999999), [2300](#_2300-supplier-gstin-should-be-of-type-regular-or-sed-or-casual-taxable-person), [3026](#_3026-e-invoice-options-are-not-enabled-for-this-gstin), [3028](#_3028-gstin-is-invalid), [3029](#_3029-gstin-is-inactive-or-cancelled), [3074](#_3074-gstin-is-cancelled-and-document-date-is-later-than-de-registration-date).

## Connecting to the API

### Please set the relevant credentials for GSTIN … in GST Settings to use the e-Invoice API

**Why:** the **Credentials** tab in **GST Settings** has no row for this GSTIN with the service **e-Waybill / e-Invoice**. For an e-Waybill, the message names the e-Waybill API. When you save **GST Settings** with no row for this service, the message is "Please set credentials for e-Waybill / e-Invoice to use API features".

**Fix:** [add the row](./gst_settings#add-the-api-user-in-gst-settings) with the username and password of your API user.

### Your India Compliance API credits have exhausted

**Why:** your site is logged in to an India Compliance account, and this account has no API credits left.

**Fix:** buy credits for this account. If your site is on Frappe Cloud, log out of the account instead. Your site then uses the API access that comes with Frappe Cloud. See [If you run out](../getting-started/india_compliance_account#api-credits-exhausted).

### Your India Compliance API key is invalid

**Why:** your site saved an API key when you logged in to your India Compliance account. This key does not work now.

**Fix:** open **India Compliance Account** and log in again. Your site then saves a new key. If the page stays blank, reload it.

### The Scheduler is currently inactive, which needs to be active to use e-Invoicing and e-Waybill features.

**Why:** the scheduled jobs are off on your site. India Compliance then generates nothing when you submit an invoice.

**Fix:**

1. Ask your server administrator to turn on the scheduler, and to check that the site is not in maintenance mode.
2. In the **Sales Invoice** list, select the invoices that have no e-Invoice.
3. Click **Actions > Enqueue Bulk e-Invoice Generation**.

### Error establishing connection to GSP.

**Why:** the GST Suvidha Provider (GSP) refused the request from India Compliance.

**Fix:** click the support address in the message. An email opens with the error in it. Send this email.

### Government services are currently slow/down. We apologize for the inconvenience caused.

**Why:** the e-Invoice portal or the e-Waybill portal is down, or it does not answer.

**Fix:** if **Enable Retry e-Invoice/e-Waybill Generation** is on in **GST Settings**, wait. India Compliance sets the status to **Auto-Retry** and tries again every 5 minutes. If it is off, or if the e-Waybill is not for a Sales Invoice, generate it again later from its menu.

If you were printing an e-Waybill, print it again when the portal works.

## Codes from the e-Invoice portal

These codes come from the e-Invoice portal. Most of them show after "Error generating e-Invoice". If your code is not here, find it in the portal's list of [invoice codes and their reasons](https://einvoice1.gst.gov.in/others/geterrorcodes/INV).

### 1017: Incorrect user id/User does not exists

**Why:** the username on the **Credentials** tab of **GST Settings** is not an API user. Your portal login does not work here.

**Fix:** find your API user on the portal, or [create one](./gst_settings#connect-to-the-portals). Then enter its username and password on the **Credentials** tab.

### 1018: Client Id is not mapped to this user

**Why:** the API user belongs to another GSP, so the portal does not accept it from India Compliance.

**Fix:** [create an API user](./gst_settings#connect-to-the-portals) with **Adaequare Info Private Limited** as the GSP. Then enter it on the **Credentials** tab.

### 1019: Incorrect Password

**Why:** the password on the **Credentials** tab of **GST Settings** is not the current password of your API user.

**Fix:** enter the current password of this API user on the **Credentials** tab.

### 2150: Duplicate IRN

**Why:** the e-Invoice portal already has an IRN for this invoice number. India Compliance gets the details of that e-Invoice. It compares the buyer GSTIN and the invoice amount with your invoice.

**Fix:** if they are the same, do nothing. India Compliance adds the IRN to the invoice. If they are different, the message [An e-Invoice already exists for Invoice No …](#an-e-invoice-already-exists-for-invoice-no-sinv-26-00012-but-with-different-details-compared-to-the-current-invoice) shows. Do the fix for that message.

If the IRN is more than 2 days old, the e-Invoice portal does not give its details. If **Fetch e-Invoice details from GST Portal** is ticked in **GST Settings**, India Compliance gets them from the GST Portal. It does this only when you click **e-Invoice > Generate**. If the GST Portal sends an OTP, enter it. If the setting is not ticked, India Compliance adds the IRN without the check.

### 2273: Dispatch from PIN code cannot be 999999

**Why:** the address in **Dispatch Address Name** is outside India. India Compliance sends PIN code 999999 for it, and the portal accepts this code only for an export.

**Fix:** select the address in India that the goods leave from. Then generate the e-Invoice again.

### 2300: Supplier GSTIN should be of type Regular or SED or Casual Taxable Person

**Why:** e-Invoicing is off for your GSTIN on the e-Invoice portal, or the portal does not have your latest details from the GST Portal.

**Fix:** enable your GSTIN, as for [3026](#_3026-e-invoice-options-are-not-enabled-for-this-gstin). If it is already enabled, sync it one time:

1. Open [Taxpayer Search](https://einvoice1.gst.gov.in/Others/TaxpayerSearch) on the e-Invoice portal.
2. Enter your GSTIN and click **Go**. Then click **Update**.
3. On the invoice, click **e-Invoice > Generate**.

### 3026: E-Invoice Options are not enabled for this GSTIN

**Why:** e-Invoicing is off for your GSTIN on the e-Invoice portal. The setting in India Compliance does not change this.

**Fix:**

1. On the [e-Invoice portal](https://einvoice1.gst.gov.in), open **Registration > e-Invoice Enablement** and enable your GSTIN.
2. On the invoice, click **e-Invoice > Generate**.

If the portal does not let you enable your GSTIN, sync it first, as for [2300](#_2300-supplier-gstin-should-be-of-type-regular-or-sed-or-casual-taxable-person).

### 3028: GSTIN is invalid

**Why:** the GSTIN is wrong, or the e-Invoice portal does not have it. India Compliance asks the portal to get the GSTIN from the GST Portal, then tries again. You see this message only if the GSTIN is still not active.

**Fix:** check the GSTIN on the address of the customer for a typing error. Then check its status on the GST Portal. If it is cancelled, ask your customer for their current GSTIN.

### 3029: GSTIN is inactive or cancelled, even after a retry {#_3029-gstin-is-inactive-or-cancelled}

**Why:** on the e-Invoice portal, this GSTIN is not active. India Compliance asks the portal to get the latest status from the GST Portal, then tries again. You see this message only if the GSTIN is still not active.

**Fix:** check the status of the GSTIN on the GST Portal. If it is cancelled, ask your customer for their current GSTIN.

### 3074: GSTIN is cancelled and document date is later than de-registration date

**Why:** on the e-Invoice portal, this GSTIN was cancelled before the date of the invoice. It is usually the GSTIN of your customer.

**Fix:** check the status of the GSTIN on the GST Portal.

- If it is cancelled, ask your customer for their current GSTIN.
- If it is active, the e-Invoice portal has old details. Find the GSTIN in [Taxpayer Search](https://einvoice1.gst.gov.in/Others/TaxpayerSearch) and click **Update**. Then generate the e-Invoice again.

## Generating an e-Invoice

### Customer Address is a mandatory field for generating e-Invoices

**Why:** the invoice has no **Customer Address**. The e-Invoice gets the GSTIN and the address of the buyer from it.

**Fix:** select the address of the customer in **Customer Address**. Then save or submit the invoice again.

### City/Town is missing in Address Resilient Tech-Billing. Please update it and try again.

**Why:** India Compliance sends each address on the document to the portal. This address does not have a field that the portal needs.

**Fix:** open the address from the message. Enter the missing field and save the address. Then generate the e-Invoice or e-Waybill again.

### Postal Code 560001 for address Resilient Tech-Billing is not associated with Gujarat.

**Why:** the first 3 digits of the **Postal Code** do not belong to the **State/Province** of the address, in the e-Invoice master codes.

**Fix:** correct the **Postal Code** or the **State/Province** and save the address. Then generate the e-Invoice or e-Waybill again.

### HSN/SAC must exist and should be 4, 6 or 8 digits long for the following row numbers

**Why:** an item row in the message has no **HSN/SAC**, or its **HSN/SAC** has another length. For an e-Invoice, the message starts with "Since HSN/SAC Code is mandatory for generating e-Invoices".

**Fix:** set **HSN/SAC** on these rows. Set it on the Item too, so the next invoice gets it.

### Transaction Name must be 16 characters or fewer to meet GST requirements

**Why:** India Compliance sends the invoice number to the portal. In GST, an invoice number can have at most 16 characters.

**Fix:** select a shorter **Series** on the invoice, such as `SINV-.YY.-`, and save the invoice. If no series is short enough, add one in **Document Naming Settings**.

### e-Invoice is not applicable for invoices before 01-04-2026 as per your GST Settings

**Why:** the **Posting Date** is before **e-Invoice Applicable From** in **GST Settings**. If you use **e-Invoice Applicable Companies**, it is before the date of this company.

**Fix:** if e-Invoicing applied to you on the posting date, correct the date in **GST Settings**. Then click **e-Invoice > Generate** on the invoice.

### e-Invoice cannot be generated because the posting date exceeds the reporting time limit of 30 days as specified in GST Settings.

**Why:** the **Posting Date** is older than **e-Invoice Reporting Time Limit (in Days)** in **GST Settings** allows. The limit is 30 days unless you change it.

**Fix:** check that the **Posting Date** is correct. If your limit is different, change the setting. To stop this check, leave the setting empty.

### API Request Failed: Error generating e-Invoice {#error-generating-e-invoice}

**Why:** the e-Invoice portal rejected the invoice. The error code and the reason are below the message.

**Fix:** find the code in [Codes from the e-Invoice portal](#codes-from-the-e-invoice-portal). If it is not there, correct the field that the reason names. Then click **e-Invoice > Generate**.

"Error generating e-Waybill" comes from the e-Waybill portal, and has the same fix.

### An e-Invoice already exists for Invoice No SINV-26-00012, but with different details compared to the current Invoice

**Why:** the portal already has an IRN for this invoice number, with a different buyer GSTIN or invoice amount. The portal code is [2150](#_2150-duplicate-irn). India Compliance does not add that IRN to this invoice.

**Fix:** create a new invoice for this sale. Then cancel the old e-Invoice on the e-Invoice portal. If you cannot cancel it, correct it in GSTR-1, where the portal reports it.

### e-Invoice auto-generation failed with error

**Why:** **Automatically Generate e-Invoice on Invoice Submission** is on, and the e-Invoice failed after you submitted the invoice. The error is below the message.

**Fix:** find that error on this page and fix it. Then click **e-Invoice > Generate**.

For "e-Waybill auto-generation failed with error", do the same and click **e-Waybill > Generate**.

## Generating an e-Waybill

### e-Waybill cannot be generated because all items have service HSN codes

**Why:** the **HSN/SAC** of each item starts with 99. This is a code for services, and an e-Waybill is for goods. India Compliance sets **e-Waybill Status** to **Not Applicable**.

**Fix:** if you sold services, do nothing. If a row is goods, correct its **HSN/SAC**.

### Either GST Transporter ID or Mode of Transport is required to generate e-Waybill

**Why:** the document has no **GST Transporter ID** and no **Mode of Transport**.

**Fix:** click **e-Waybill > Generate**. To generate only Part A, enter the **GST Transporter ID**. To generate the full e-Waybill, select the **Mode Of Transport** and enter its vehicle or transport receipt.

### Vehicle Number is required to generate e-Waybill for supply via Road

**Why:** the **Mode of Transport** is Road, and the **Vehicle No** is empty.

**Fix:** enter the **Vehicle No**. If you do not have it yet, generate Part A with the **GST Transporter ID**. Add the vehicle later with **e-Waybill > Update Vehicle Info**.

### Bill No is mandatory to generate e-Waybill for Purchase Invoice

**Why:** the Purchase Invoice is from a registered supplier, and it has no **Supplier Invoice No**.

**Fix:** cancel and amend the Purchase Invoice. Enter the supplier's invoice number in **Supplier Invoice No** and submit it. Then generate the e-Waybill.

### Distance should be less than 100km when the PIN Code is same for Dispatch and Shipping Address

**Why:** the dispatch address and the shipping address have the same PIN code, but **Distance (in km)** is more than 100.

**Fix:** enter the real distance, up to 100 km, or enter 0. If you enter 0, India Compliance sends 1 km.

### E-way bill(s) are already generated for the same document number, you cannot generate again on same document number

**Why:** the e-Waybill portal already has an e-Waybill for this document number. For example, the first request timed out after the portal generated it.

**Fix:** click **e-Waybill > Fetch if Generated**. Enter the date when the e-Waybill was generated, and click **Fetch**.

### The e-Waybill portal does not find the distance {#the-e-waybill-portal-does-not-find-the-distance .symptom}

**Why:** the portal does not have the distance between the 2 PIN codes.

**Fix:** generate the e-Waybill again, and enter your own estimate in **Distance (in km)**.

## Changing a submitted invoice

To correct the address on a submitted invoice with no e-Invoice or e-Waybill, see [Change the address on a submitted invoice](../miscellaneous/transaction_validations#a-submitted-invoice-has-the-address-of-the-wrong-office).

### Cannot change the Place of Supply or address after the e-Waybill or e-Invoice has been generated. Cancel it first.

**Why:** the portal has the place of supply and the addresses from the time when you generated the e-Invoice or e-Waybill.

**Fix:** if the invoice has only an e-Waybill, [cancel the e-Waybill](./generating_e_waybill#cancel-e-waybill). Then change the address and generate a new e-Waybill. If it has an e-Invoice, cancel the invoice and amend it within 24 hours of the e-Invoice. The e-Invoice portal does not accept the same invoice number again after you cancel its e-Invoice. After 24 hours, keep the invoice and see [After 24 hours](./generating_e_invoice#after-24-hours).
<small>Source: [Error code 2278, e-Invoice Portal](https://einvoice1.gst.gov.in/others/geterrorcodes/INV)</small>

### Cannot change transporter details after the e-Waybill has been generated without updating the portal.

**Why:** you changed the transport details on a submitted document that has an e-Waybill. The portal still has the old details.

**Fix:** reload the document to remove your change. Then click **e-Waybill > Update Vehicle Info** or **e-Waybill > Update Transporter**. These change the portal and the document together.

## Cancelling

### e-Invoice can only be cancelled upto 24 hours after it is generated

**Why:** you can cancel an e-Invoice only within 24 hours of its acknowledgement, and this e-Invoice is older.

**Fix:** click **Create > Return / Credit Note** on the invoice, and [create a credit note](../configuration/credit_and_debit_notes#give-a-credit-note-to-a-customer).

If you cancel the invoice instead, the IRN stays active. When you [upload GSTR-1](../gst-reports/gstr1#upload-gstr-1), India Compliance deletes the invoice from GSTR-1 on the GST Portal, because a cancelled invoice is not in your books. If you [file GSTR-1 with a JSON file](../gst-reports/gstr1#file-with-json), delete the invoice from GSTR-1 on the GST Portal yourself.

### This document cannot be cancelled because the associated e-Invoice is not cancellable.

**Why:** **Restrict Cancellation if e-Invoice not Cancellable** is on in **GST Settings**, and the 24 hours to cancel the e-Invoice are over.

**Fix:** click **Create > Return / Credit Note** on the invoice, and [create a credit note](../configuration/credit_and_debit_notes#give-a-credit-note-to-a-customer).

### e-Waybill can be cancelled only within 24 Hours of its generation

**Why:** more than 24 hours have passed since the e-Waybill was generated. India Compliance cannot cancel it on the portal.

**Fix:** you cannot cancel this e-Waybill now. If you cancel the document, India Compliance shows a warning, and the e-Waybill stays active.

If you cancelled the e-Waybill outside India Compliance, click **e-Waybill > Mark as Cancelled** to record it.
