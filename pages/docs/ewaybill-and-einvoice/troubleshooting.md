---
description: The messages India Compliance shows when an e-Invoice or e-Waybill fails, why each one appears, and how to fix it.

og_title : Fix e-Invoice and e-Waybill errors - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/troubleshooting

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Fix e-Invoice and e-Waybill errors - India Compliance Documentation"
    description: "The messages India Compliance shows when an e-Invoice or e-Waybill fails, why each one appears, and how to fix it."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/troubleshooting"
---

# Fix e-Invoice and e-Waybill errors

An e-Invoice or e-Waybill failed? Search this page for its error code, or the first words of its message.
The cause and the fix are right under it.

## Connecting to the API

### Please set the relevant credentials for GSTIN … in GST Settings to use the e-Invoice API

**Why:** The **Credentials** tab in **GST Settings** has no row for this GSTIN with **Service** set to **e-Waybill / e-Invoice**. For an e-Waybill, the message names the e-Waybill API.
**Fix:** Add that row with your GSP username and password. See [e-Invoice and e-Waybill setup](./gst_settings).

### Your India Compliance API credits have exhausted

**Why:** The India Compliance account this site is logged in to has no API credits left.
**Fix:** Buy credits for that account. On Frappe Cloud, log out of it instead, and your site uses the API access that comes with Frappe Cloud. See [API Credits Exhausted](../getting-started/india_compliance_account#api-credits-exhausted).

### Your India Compliance API key is invalid

**Why:** The key this site saved when you logged in to your India Compliance account no longer works.
**Fix:** Open **India Compliance Account** and log in again, which saves a new key. If the page stays blank, reload it.

### The Scheduler is currently inactive, which needs to be active to use e-Invoicing and e-Waybill features.

**Why:** Scheduled jobs are off on your site, so nothing is generated on submission either.
**Fix:** Ask your server administrator to turn on the scheduler and to check that the site isn't in maintenance mode. Then select the invoices you missed in the Sales Invoice list, and click **Actions > Enqueue Bulk e-Invoice Generation**.

### Error establishing connection to GSP.

**Why:** The GSP refused the request from India Compliance.
**Fix:** Click the support address in the message and send the email it opens. The error's already in it.

### Government services are currently slow/down. We apologize for the inconvenience caused.

**Why:** The e-Invoice or e-Waybill portal is down or not answering.
**Fix:** With **Enable Retry e-Invoice/e-Waybill Generation** on in **GST Settings**, India Compliance retries every 5 minutes and sets the status to **Auto-Retry**. Otherwise, generate it again later from the **e-Invoice** or **e-Waybill** menu. If it stopped an e-Waybill from printing, print it once the portal is back.

## Codes from the e-Invoice portal

These come from the portal itself, after "Error generating e-Invoice". Yours not here? The portal lists [the invoice codes and their reasons](https://einvoice1.gst.gov.in/others/geterrorcodes/INV).

### 1017: Incorrect user id/User does not exists

**Why:** The username on the **Credentials** tab of **GST Settings** isn't an API user. Your portal login doesn't work here.
**Fix:** Find or create your API user on the portal, and enter its username and password on that tab. See [e-Invoice and e-Waybill setup](./gst_settings). For "1019: Incorrect Password", enter that user's current password.

### 1018: Client Id is not mapped to this user

**Why:** The API user was created for another GSP, so the portal doesn't accept it from India Compliance.
**Fix:** Create an API user with **Adaequare Info Private Limited** as its GSP, and enter it on the **Credentials** tab. See [e-Invoice and e-Waybill setup](./gst_settings).

### 3026: E-Invoice Options are not enabled for this GSTIN

**Why:** e-Invoicing is off for your GSTIN on the e-Invoice portal. Turning it on in India Compliance doesn't change that.
**Fix:** On the [e-Invoice portal](https://einvoice1.gst.gov.in), open **Registration > e-Invoice Enablement** and enable your GSTIN. Then click **Generate** in the **e-Invoice** menu. If the portal doesn't let you enable it, sync your GSTIN first, as for 2300 below.

### 2300: Supplier GSTIN should be of type Regular or SED or Casual Taxable Person

**Why:** e-Invoicing is off for your GSTIN on the e-Invoice portal, or the portal hasn't synced your details from the GST Portal.
**Fix:** Enable your GSTIN, as for [3026](#_3026-e-invoice-options-are-not-enabled-for-this-gstin). Already enabled? Sync it once: open [Taxpayer Search](https://einvoice1.gst.gov.in/Others/TaxpayerSearch) on the portal, enter your GSTIN, click **Go**, then **Update**. Then generate again.

### 3074: GSTIN is cancelled and document date is later than de-registration date

**Why:** The portal has this GSTIN, usually your customer's, as cancelled before the invoice date.
**Fix:** Check its status on the GST Portal. If it's cancelled, ask your customer for their current GSTIN. If it's active, the e-Invoice portal has old details: find the GSTIN in its [Taxpayer Search](https://einvoice1.gst.gov.in/Others/TaxpayerSearch), click **Update**, and generate again. "3029: GSTIN is inactive or cancelled" has the same fix.

### 2273: Dispatch from PIN code cannot be 999999

**Why:** The invoice's **Dispatch Address Name** is an address outside India, which goes to the portal with PIN code 999999. Only an export can have that.
**Fix:** Pick the address in India the goods leave from, and generate again.

## Generating an e-Invoice

### Customer Address is a mandatory field for generating e-Invoices

**Why:** The invoice has no **Customer Address**, and the e-Invoice takes the buyer's GSTIN and address from it.
**Fix:** Select the customer's address in **Customer Address**, then save or submit again.

### City/Town is missing in Address Resilient Tech-Billing. Please update it and try again.

**Why:** India Compliance sends every address on the document to the e-Invoice or e-Waybill portal, and this one lacks a field it needs.
**Fix:** Open the address from the message, fill in the field it names, save it, and generate again.

### Postal Code 560001 for address Resilient Tech-Billing is not associated with Gujarat.

**Why:** The first 3 digits of the **Postal Code** don't belong to the address's **State/Province**, as per the e-Invoice master codes.
**Fix:** Correct the **Postal Code** or the **State/Province** on the address, save it, and generate again.

### HSN/SAC must exist and should be 4, 6 or 8 digits long for the following row numbers

**Why:** An item row listed in the message has no **HSN/SAC**, or one of another length. On an e-Invoice, the message starts with "Since HSN/SAC Code is mandatory for generating e-Invoices".
**Fix:** Set **HSN/SAC** on those rows. Set it on the Item too, so the next invoice gets it.

### Transaction Name must be 16 characters or fewer to meet GST requirements

**Why:** The invoice number goes to the portal unchanged, and the GST format allows at most 16 characters.
**Fix:** Pick a shorter **Series** on the invoice, such as `SINV-.YY.-`, and save. Add a series in **Document Naming Settings** if none fits.

### e-Invoice is not applicable for invoices before 01-04-2026 as per your GST Settings

**Why:** The **Posting Date** is before **e-Invoice Applicable From** in **GST Settings**, or before the company's date in **e-Invoice Applicable Companies**.
**Fix:** If e-Invoicing applied to you on the posting date, correct that date in **GST Settings**. Then click **Generate** in the **e-Invoice** menu.

### e-Invoice cannot be generated because the posting date exceeds the reporting time limit of 30 days as specified in GST Settings.

**Why:** More days have passed since the **Posting Date** than **e-Invoice Reporting Time Limit (in Days)** in **GST Settings** allows. It's 30 unless you change it.
**Fix:** Check that the **Posting Date** is right. If your limit differs, change the setting, or leave it empty to turn the check off.

### Error generating e-Invoice

**Why:** The e-Invoice portal rejected the invoice. The lines after the message give its error code and reason.
**Fix:** Look for the code under [Codes from the e-Invoice portal](#codes-from-the-e-invoice-portal). If it isn't there, correct the field the reason names. Then click **Generate** in the **e-Invoice** menu. "Error generating e-Waybill" comes from the e-Waybill portal and has the same fix.

### An e-Invoice already exists for Invoice No SINV-26-00012, but with different details compared to the current Invoice

**Why:** The portal already has an IRN for this invoice number with a different buyer GSTIN or invoice amount, so India Compliance doesn't attach it to this invoice.
**Fix:** Create a new invoice for this sale. Then cancel the old e-Invoice on the e-Invoice portal, or correct it in GSTR-1, where the portal reports it.

### e-Invoice auto-generation failed with error

**Why:** **Automatically Generate e-Invoice on Invoice Submission** is on, and the e-Invoice failed after you submitted the invoice. The error follows the message.
**Fix:** Find that error on this page and fix it. Then click **Generate** in the **e-Invoice** menu. "e-Waybill auto-generation failed with error" works the same way.

## Generating an e-Waybill

### e-Waybill cannot be generated because all items have service HSN codes

**Why:** Every item's **HSN/SAC** starts with 99, a service code, and an e-Waybill covers goods. India Compliance sets **e-Waybill Status** to **Not Applicable**.
**Fix:** For a supply of services, do nothing. If a row is goods, correct its **HSN/SAC**.

### Either GST Transporter ID or Mode of Transport is required to generate e-Waybill

**Why:** The document has neither a **GST Transporter ID** nor a **Mode of Transport**.
**Fix:** In the **e-Waybill** menu, click **Generate**. Enter the **GST Transporter ID** to generate Part A only, or the **Mode Of Transport** with its vehicle or transport receipt details.

### Vehicle Number is required to generate e-Waybill for supply via Road

**Why:** **Mode of Transport** is Road and **Vehicle No** is empty.
**Fix:** Enter the **Vehicle No**. If you don't have it yet, generate Part A with the **GST Transporter ID** and add the vehicle later with **Update Vehicle Info**.

### Bill No is mandatory to generate e-Waybill for Purchase Invoice

**Why:** The Purchase Invoice is from a registered supplier and has no **Supplier Invoice No**.
**Fix:** Cancel and amend the Purchase Invoice, enter the supplier's invoice number in **Supplier Invoice No**, and submit it. Then generate the e-Waybill.

### Distance should be less than 100km when the PIN Code is same for Dispatch and Shipping Address

**Why:** The dispatch and shipping addresses have the same PIN code, and **Distance (in km)** is over 100.
**Fix:** Enter the real distance, up to 100 km, or 0. With 0, India Compliance sends 1 km.

### E-way bill(s) are already generated for the same document number, you cannot generate again on same document number

**Why:** The e-Waybill portal already has an e-Waybill for this document number, for example from an earlier attempt that timed out. India Compliance searched for it on the document date and today, and didn't find it.
**Fix:** In the **e-Waybill** menu, click **Fetch if Generated** and enter the date the e-Waybill was generated.

## Changing a submitted invoice

### Cannot change the Place of Supply or address after the e-Waybill or e-Invoice has been generated. Cancel it first.

**Why:** The portal keeps the place of supply and addresses the e-Invoice or e-Waybill was generated with.
**Fix:** Cancel the e-Invoice or e-Waybill from its menu, change the address, and generate it again. Cancelling the e-Invoice cancels its e-Waybill too.

### Cannot change transporter details after the e-Waybill has been generated without updating the portal.

**Why:** You edited transport details on a submitted document that has an e-Waybill, and the portal still holds the old ones.
**Fix:** Reload the document to drop the edit. In the **e-Waybill** menu, use **Update Vehicle Info** or **Update Transporter**, which update the portal and the document together.

## Cancelling

### e-Invoice can only be cancelled upto 24 hours after it is generated

**Why:** An e-Invoice can be cancelled only within 24 hours of its acknowledgement, and this one is older. India Compliance checks this before it asks the portal.
**Fix:** Create a credit note against the invoice from **Create** > **Return / Credit Note**. If you cancel the invoice anyway, the IRN stays active and you exclude it by hand when you file your GST returns.

### This document cannot be cancelled because the associated e-Invoice is not cancellable.

**Why:** **Restrict Cancellation if e-Invoice not Cancellable** is on in **GST Settings**, and the 24 hours to cancel the e-Invoice have passed.
**Fix:** Create a credit note against the invoice from **Create** > **Return / Credit Note**.

### e-Waybill can be cancelled only within 24 Hours of its generation

**Why:** More than 24 hours have passed since the e-Waybill was generated.
**Fix:** India Compliance can no longer cancel it on the portal. If you cancel the document, India Compliance warns you and the e-Waybill stays active. If the e-Waybill was cancelled outside India Compliance, record it with **Mark as Cancelled** in the **e-Waybill** menu.
