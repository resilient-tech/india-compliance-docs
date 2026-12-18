---
description: Set up e-Invoice and e-Waybill in ERPNext with India Compliance. Create an API user on the e-Waybill portal, add it in GST Settings, turn on e-Invoicing, and choose what happens when you submit or cancel an invoice.

og_title : Set up e-Invoice and e-Waybill - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/gst_settings

changes:
  - v: 16
    text: New setting, Enable e-Waybill Generation from Asset Movement.

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Set up e-Invoice and e-Waybill - India Compliance Documentation"
    description: "Set up e-Invoice and e-Waybill in ERPNext with India Compliance. Create an API user on the e-Waybill portal, add it in GST Settings, turn on e-Invoicing, and choose what happens when you submit or cancel an invoice."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/gst_settings"
---

# Set up e-Invoice and e-Waybill {#setting-up-api}

India Compliance can get the <Term>IRN</Term> and the <Term>e-Waybill</Term> from the government portals when you submit an invoice. Set this up once, before your first e-Invoice or e-Waybill.

## Before you begin

- Sign up for an [India Compliance Account](../getting-started/india_compliance_account). If your site is on Frappe Cloud, you do not need one.

## Connect to the portals {#gsp-credentials}

::: steps

### Turn on the API features

Open **GST Settings**. If **Enable API Features** is off, tick it and click **Save**. The **Credentials** tab then shows.

![Enable API Features ticked, with the Credentials tab next to Purchase Reconciliation](./assets/gst_settings_stills_api.png)

### Create an API user on the e-Waybill portal

You cannot use your portal login for the API. Create a separate API user on the [e-Waybill portal](https://ewaybillgst.gov.in/). It also works on the e-Invoice portal.

1. Log in and open **Registration > For GSP**. A GST Suvidha Provider (GSP) is the company that connects India Compliance to the portals.
2. Click **Send OTP**. Enter the OTP and click **Verify OTP**.
3. Select **Add/New**.
4. In **GSP Name**, select **Adaequare Info Private Limited**.
5. Enter a username and a password, then click **Add**.

![Adding an API user with Adaequare Info Private Limited as the GSP on the e-Waybill portal](./assets/create_e_waybill_e_invoice_credentials.webm)

### Add the API user in GST Settings {#adding-gsp}

On the **Credentials** tab, add a row for your company and its GSTIN. Select **e-Waybill / e-Invoice** as the **Service**, and enter the username and password of the API user. Then click **Save**.

![Credentials row for the GSTIN of Resilient Tech with the service e-Waybill / e-Invoice](./assets/e_invoice_setup_credentials.png)

If you have more than one GSTIN, add a row for each GSTIN.

:::

## Turn on e-Invoicing {#e-invoice-settings}

If the total turnover of your PAN crossed ₹5 crore in any financial year since 2017-18, you must generate e-Invoices, unless your business is exempt.
<small>Source: [Steps for e-Invoicing, GST Portal](https://tutorial.gst.gov.in/downloads/news/pamphlet_e_invoice_overview_updated_on_17_08_2023_approved_final.pdf)</small>

1. On the **General** tab of **GST Settings**, tick **Enable e-Invoicing**.
2. In **e-Invoice Applicable From**, enter the first posting date that needs an e-Invoice.
3. Click **Save**.

![e-Invoice settings with Enable e-Invoicing ticked and e-Invoice Applicable From set to 1 Apr 2026](./assets/gst_settings_stills_e_invoice.png)

From that date, India Compliance gets the IRN of each Sales Invoice that you submit, if all of these are true:

- The customer has a GSTIN that is not your own, or the place of supply is outside India.
- At least 1 item is taxable or zero-rated. If you need an e-Invoice for other items too, [change this setting](#nil-exempt-and-non-gst-items).
- The posting date is not more than 30 days ago. You can change the 30 days in **e-Invoice Reporting Time Limit (in Days)**.

![Submitting a Sales Invoice to Malnad Silkweave Pvt Ltd and getting its IRN](./assets/e_invoice_setup.webm "Resilient Tech bills Malnad Silkweave Pvt Ltd ₹1,00,000 and IGST ₹18,000. The IRN shows on the invoice after the submit.")

If only some of your companies need e-Invoices, tick **Apply e-Invoice for Selected Companies**. Then add a row for each company with its own date.

If you buy under reverse charge from a supplier with no GSTIN, see [e-Invoice for reverse charge self-invoices](./generating_e_invoice#e-invoice-for-reverse-charge-self-invoices).

### Nil-rated, exempt and non-GST items {#nil-exempt-and-non-gst-items}

To choose how the e-Invoice shows these items, select a value in **Nil / Exempted / Non-GST Items in e-Invoice**:

| Value | If all the items are nil-rated, exempt or non-GST | How the e-Invoice shows these items |
| --- | --- | --- |
| **Do Not Generate**, the default | No e-Invoice | As Other Charges, with a taxable value of 0 |
| **Generate with Other Charges** | Gets an e-Invoice | As Other Charges, with a taxable value of 0 |
| **Generate with Taxable Values** | Gets an e-Invoice | With their taxable value. GSTR-1 then shows them as zero-rated, so use this only if you need it |

## Choose the documents for e-Waybills {#e-waybill-settings}

**Enable e-Waybill Features** is on for a new site, and it covers Sales Invoices. If you move goods with other documents too, tick the box for each one:

| Document | When you need it |
| --- | --- |
| Delivery Note | You deliver goods without a Sales Invoice, such as a transfer to your own branch |
| Purchase Invoice or Purchase Receipt | You arrange the transport of goods that you buy |
| Subcontracting and Material Transfer | You send goods to a job worker or get them back, or you make a Material Transfer or a Material Issue. See [e-Waybill for job work](./generating_e_waybill#e-waybill-for-subcontracting-inward) |
| Asset Movement | You move an asset to another location, version 16 onwards. See [e-Waybill for an asset movement](./generating_e_waybill#e-waybill-for-asset-movement) |

![e-Waybill settings with a tick box for each document](./assets/e_waybill_setup_documents.png)

### When an e-Waybill is due {#when-an-e-waybill-is-due}

By law, you must have an e-Waybill to move goods with a value over ₹50,000.
<small>Source: [Rule 138 of the CGST Rules, CBIC](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter16/rule138_v1.00.html)</small>

India Compliance looks at the grand total of the Sales Invoice. If the invoice has goods and its grand total is ₹50,000 or more, India Compliance marks the e-Waybill as due. Goods are the items with an HSN code that does not start with 99.

::: example
Aarav Textiles Pvt Ltd sends cotton fabric to Bengaluru at ₹185 a metre:

| Quantity | Value | IGST at 5% | Grand total | e-Waybill |
| --- | --- | --- | --- | --- |
| 250 m | ₹46,250 | ₹2,312.50 | ₹48,562.50 | Not due |
| 300 m | ₹55,500 | ₹2,775 | ₹58,275 | Due |
:::

To change the amount, enter it in **Default Threshold Value for e-Waybill Generation**.

If your state has its own amount for sales inside the state, add a row for the state in **e-Waybill Threshold for Intrastate**. If these sales need no e-Waybill, untick **Intrastate Applicable** in that row. All other sales use the default amount.

![Default Threshold Value for e-Waybill Generation at ₹50,000, above the table for sales inside a state](./assets/e_waybill_setup_threshold.png)

## Choose what happens on submit and cancel {#additional-api-specific-settings}

These settings are in the **e-Invoice** section of **GST Settings**:

| Setting | What it does | Default |
| --- | --- | --- |
| **Automatically Generate e-Invoice on Invoice Submission** | Gets the IRN when you submit the invoice. If you turn it off, [generate the e-Invoice yourself](./generating_e_invoice#manual-trigger) | On |
| **Generate e-Waybill with e-Invoice** | Gets the e-Waybill together with the IRN, if the e-Waybill is due and the invoice has the transport details | On |
| **Automatically Cancel e-Invoice on Invoice Cancellation** | Cancels the e-Invoice and its e-Waybill when you cancel the invoice within 24 hours of the IRN | Off |
| **Default Reason for e-Invoice Cancellation** | The reason that India Compliance sends when it cancels an e-Invoice by itself, for example when you [cancel invoices from the list](./generating_e_invoice#cancel-from-the-list) | Data Entry Mistake |
| **Restrict Cancellation if e-Invoice not Cancellable** | Stops users from cancelling an invoice when its IRN is more than 24 hours old. They can make a credit note | Off |

These settings are in the **e-Waybill** section:

| Setting | What it does | Default |
| --- | --- | --- |
| **Automatically Generate e-Waybill on Invoice Submission** | Gets the e-Waybill when you submit the Sales Invoice | On |
| **Automatically Cancel e-Waybill on Cancellation** | Cancels the e-Waybill when you cancel its document within 24 hours of generating it | Off |

If e-Invoicing is on, you cannot change these 2 e-Waybill settings. They follow the e-Invoice settings:

- The e-Waybill is automatic only if **Automatically Generate e-Invoice on Invoice Submission** and **Generate e-Waybill with e-Invoice** are both on.
- The cancellation is automatic only if **Automatically Cancel e-Invoice on Invoice Cancellation** is on.

### If a portal is down {#if-a-portal-is-down}

If the GSP or a government portal is down, India Compliance tries again every 5 minutes. It does this for e-Invoices, and for the e-Waybills of Sales Invoices. For any other document, generate the e-Waybill again yourself.

To stop this, untick **Enable Retry e-Invoice/e-Waybill Generation** in the **API** section. It is on for a new site.

## If something goes wrong

::: details Please set credentials for e-Waybill / e-Invoice to use API features.
**Why:** e-Invoicing or e-Waybill is on, but the **Credentials** tab has no row with the service **e-Waybill / e-Invoice**.

**Fix:** [add the API user](#adding-gsp). See [Fix e-Invoice and e-Waybill errors](./troubleshooting#please-set-the-relevant-credentials-for-gstin-in-gst-settings-to-use-the-e-invoice-api).
:::

For any other message, see [Fix e-Invoice and e-Waybill errors](./troubleshooting).
