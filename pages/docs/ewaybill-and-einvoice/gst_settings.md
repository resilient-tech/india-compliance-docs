---
description: Set up e-Invoice and e-Waybill in ERPNext with India Compliance. Create the API user on the e-Waybill portal, add it in GST Settings, and choose when IRNs and e-Waybills are generated, cancelled and retried.

og_title : Set up e-Invoice and e-Waybill - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/gst_settings

changes:
  - v: 16
    text: New setting, Enable e-Waybill Generation from Asset Movement.

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Set up e-Invoice and e-Waybill - India Compliance Documentation"
    description: "Set up e-Invoice and e-Waybill in ERPNext with India Compliance. Create the API user on the e-Waybill portal, add it in GST Settings, and choose when IRNs and e-Waybills are generated, cancelled and retried."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/gst_settings"
---

# Set up e-Invoice and e-Waybill {#setting-up-api}

Submit an invoice in ERPNext and India Compliance gets its IRN and e-Waybill from the government portals. Set it up once, when your company starts issuing e-invoices or moving goods under an e-Waybill.

::: info Legal basis
Rule 138(1), CGST Rules 2017: a registered person who moves goods of consignment value over ₹50,000 needs an e-Waybill. Rule 138(9): an e-Waybill can be cancelled within 24 hours of generating it. Checked 15 Dec 2026.
:::

![Submitting a Sales Invoice and getting its IRN](./assets/e_invoice_setup.webm "Resilient Tech submits a ₹1,18,000 invoice and the IRN arrives on it.")

Resilient Tech bills Malnad Silkweave in Mysuru ₹1,00,000 for ERPNext implementation: IGST ₹18,000, a total of ₹1,18,000.

## Get API access {#gsp-credentials}

::: steps

### Connect your India Compliance Account

Set up your [India Compliance Account](../getting-started/india_compliance_account), then check **Enable API Features** in **GST Settings**. The **Credentials** tab appears.

![Enable API Features checked, with the Credentials tab beside General](./assets/gst_settings_stills_api.png)

### Create an API user on the e-Waybill portal

Your portal login doesn't work for API access, so you need a separate user. Log in to the e-Waybill portal, open **Registration > For GSP** and enter the OTP. Add a user with **Adaequare Info Private Limited** as the GSP. It works on the e-Invoice portal too.

![Adding a GSP user on the e-Waybill portal](./assets/create_e_waybill_e_invoice_credentials.webm "Pick Adaequare Info Private Limited as the GSP.")

### Add the user in GST Settings {#adding-gsp}

In the **Credentials** tab, add a row for your GSTIN with the service **e-Waybill / e-Invoice** and the username and password you created, then save. India Compliance can now reach both portals.

![Credentials row for Resilient Tech's GSTIN with the e-Waybill / e-Invoice service](./assets/e_invoice_setup_credentials.png)

:::

::: details Please set credentials for e-Waybill / e-Invoice to use API features.
**Why:** e-Invoicing or e-Waybill is on, and the **Credentials** tab has no **e-Waybill / e-Invoice** row. **Fix:** add the row as above.
:::

## Turn on e-invoicing {#e-invoice-settings}

Once e-invoicing applies to your company, check **Enable e-Invoicing** and set **e-Invoice Applicable From** to the first posting date that needs an e-invoice. From that date, each Sales Invoice you submit gets its IRN when:

- the customer has a GSTIN other than yours, or the place of supply is outside India,
- at least one item is taxable or zero-rated, and
- the invoice is at most 30 days old, the default **e-Invoice Reporting Time Limit (in Days)**.

![Enable e-Invoicing checked and e-Invoice Applicable From set to 1 Apr 2026](./assets/gst_settings_stills_e_invoice.png)

- **Reverse charge self-invoices:** see [e-Invoice for reverse charge self-invoices](./generating_e_invoice#e-invoice-for-reverse-charge-self-invoices).
- **Only some of your companies e-invoice:** check **Apply e-Invoice for Selected Companies** and give each company its own date.

![Resilient Tech LLP in e-Invoice Applicable Companies with its own date](./assets/gst_settings_stills_companies.png)

## Choose where e-Waybills apply {#e-waybill-settings}

**Enable e-Waybill Features** is on for a new site and covers Sales Invoices. If goods move on other documents too, turn those on:

| Turn on for | When goods move on |
| --- | --- |
| Delivery Note | A delivery with no Sales Invoice, such as a transfer to your own branch |
| Purchase Invoice or Purchase Receipt | A purchase where you arrange the transport |
| Subcontracting and Material Transfer | Material sent to or received from a job worker, and a Material Transfer or Material Issue. See [e-Waybill for subcontracting](./generating_e_waybill#e-waybill-for-subcontracting-inward) |
| Asset Movement | An asset moved to another location, version 16 onwards |

![e-Waybill settings with a switch for each document](./assets/e_waybill_setup_documents.png)

### When an e-Waybill is due

India Compliance marks a Sales Invoice's e-Waybill as due when the invoice carries goods, meaning an HSN code that doesn't start with 99, and its grand total is ₹50,000 or more. Change the amount in **Default Threshold Value for e-Waybill Generation**.

| Aarav Textiles ships Cotton Poplin 60s to Bengaluru | Grand total | e-Waybill |
| --- | --- | --- |
| 250 m at ₹185 is ₹46,250, plus IGST 5% of ₹2,312.50 | ₹48,562.50 | Not due |
| 300 m at ₹185 is ₹55,500, plus IGST 5% of ₹2,775 | ₹58,275 | Due |

Selling within your state? Add your state to **e-Waybill Threshold for Intrastate** with its own amount, or clear **Intrastate Applicable** if it needs no e-Waybill within the state. Every other sale uses the default.

![Default e-Waybill threshold of ₹50,000 and the intrastate table](./assets/e_waybill_setup_threshold.png)

## Automatic generation, cancellation and retry {#additional-api-specific-settings}

In the **e-Invoice** section, choose what happens when you submit or cancel an invoice:

| Setting | What it does | Default |
| --- | --- | --- |
| **Automatically Generate e-Invoice on Invoice Submission** | Gets the IRN on submit. Turn it off to [generate it yourself](./generating_e_invoice#manual-trigger) | On |
| **Generate e-Waybill with e-Invoice** | Gets the e-Waybill with the IRN when the e-Waybill is due | On |
| **Automatically Cancel e-Invoice on Invoice Cancellation** | Cancels the e-invoice and its e-Waybill when you cancel the invoice within 24 hours of the IRN | Off |
| **Restrict Cancellation if e-Invoice not Cancellable** | Stops anyone cancelling an invoice once its IRN is more than 24 hours old. Issue a credit note instead | Off |

![The 4 e-Invoice settings for submit and cancel](./assets/gst_settings_stills_e_invoice_automation.png)

The **e-Waybill** section has the same choices for e-Waybills. With e-invoicing on, you can't change them here: they follow the e-Invoice settings above.

| Setting | What it does | Default |
| --- | --- | --- |
| **Automatically Generate e-Waybill on Invoice Submission** | Gets a Sales Invoice's e-Waybill on submit | On |
| **Automatically Cancel e-Waybill on Cancellation** | Cancels the e-Waybill when you cancel its document within 24 hours of generating it | Off |

![Automatic e-Waybill settings locked while e-invoicing is on](./assets/e_waybill_setup_automation.png)

While the GSP or GST server is down, **Enable Retry e-Invoice/e-Waybill Generation** retries every 5 minutes. It covers e-invoices and Sales Invoice e-Waybills, and is on for a new site. Generate other e-Waybills again yourself.

![Enable Retry e-Invoice/e-Waybill Generation checked](./assets/gst_settings_stills_retry.png)
