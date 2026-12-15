---
description: Learn how to set up API credentials for e-Waybill and e-Invoice, add GSP credentials, and configure e-Waybill and e-Invoice settings in ERPNext for seamless integration and compliance.

og_title : Setting Up API for e-Waybill and e-Invoice
og_url : https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/gst_settings

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Setting Up API for e-Waybill and e-Invoice"
    description: "Learn how to set up API credentials for e-Waybill and e-Invoice, add GSP credentials, and configure e-Waybill and e-Invoice settings in ERPNext for seamless integration and compliance."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/gst_settings"
---

# Setting Up API

## GSP Credentials

Setup Credentials for e-Waybill or e-Invoice on GSP Portal

You need to create a new GSP User to generate and avail the features of e-Waybill or e-Invoice using APIs.  
**The following steps will help you create a new user for GSP.**

1. Login to the e-Waybill portal using your existing credentials.
2. Go to Registration --> For GSP and authenticate yourself with OTP.
3. Add New User. Choose GSP Name as **Adaequare Info Private Limited**.
4. Enter the appropriate Username and Password and add the user.

![Create e-Waybill Credentials](./assets/create_e_waybill_e_invoice_credentials.gif)

**Are the credentials for e-Waybill and e-Invoice the same?**  
**Yes**, Portal shares the same credentials for e-Waybill or e-Invoice. Updating your password on any portal will also update it on other portal.

**Is it necessary to create GSP Login to make API Access?**
**Absolutely**, in a way, you are authorizing GSP to create/upload e-Waybill and e-Invoice transactions on your account. You shall not be able to access APIs if the credentials are different for GSP or you are using personal login credentials.

## Adding GSP 
In the next step, the same GSP Credentials have to be added in ERPNext.
To add GSP credentials to the ERPNext:

**Go to GST Settings --> Select Credentials Tab --> Add new user with same Username and Password** 

![Adding GSP](./assets/gst_settings_credentials.png)

## e-Waybill Settings

- **Enable e-Waybill Features**  
Enable this setting to avail e-Waybill Features like generating e-Waybill, Update Transporter and vehicle Information, and extending the validity of e-Waybill.

- **Enable e-Waybill Generation from Delivery Note**:  
Do you want to generate an e-Waybill from the delivery note? Do you want to transfer goods for Job Work or to your different warehouse? Enable "e-Waybill generation from Delivery Note" to start generating e-Waybills from Delivery Note.

::: tip
You should ideally generate an e-Waybill from the sales invoice. e-Waybill generation from delivery notes should be restricted only to the movement of goods without an Invoice (Say, for Job Work or Transfer of goods to different warehouses)
:::

- **Enable e-Waybill Generation from Purchase Invoice**
Enable this setting to generate e-Waybill from Purchase Invoice. Businesses are generally required to generate e-Waybills for Purchases involving the movement of goods to ensure compliance, transparency and accurate taxation.

- **Enable e-Waybill Generation from Purchase Receipt**
Enable this setting to generate e-Waybill from Purchase Receipt.

- **Enable e-Waybill Generation for Subcontracting and Material Transfer**
Enable this setting to generate e-Waybills for the Subcontracting Workflow: when you send materials to a subcontractor for job work, and when you process materials for a customer (delivering finished goods or returning raw materials). It also covers Stock Entries for **Material Transfer** and **Material Issue**. See [e-Waybill for Subcontracting](generating_e_waybill#e-waybill-for-subcontracting-inward) for details.

- **Enable e-Waybill Generation from Asset Movement**
Enable this setting to generate e-Waybill from Asset Movement. This setting is not available on version 15.

- **Default Threshold Value for e-Waybill Generation**  
The default is 50,000. Set it as per applicable laws or for tighter internal controls. Applicability of e-Waybill for Sales Invoice is checked based on this value.

- **e-Waybill Threshold for Intrastate**  
For a supply within one state, add a row for that state with **Intrastate Applicable** and **Intrastate Threshold**. Uncheck **Intrastate Applicable** if e-Waybill is not needed within the state. States not in this table use the default threshold.

- **Automatically Cancel e-Waybill on Cancellation**  
When you cancel the document, its e-Waybill is cancelled too, if it is within 24 hours of generation.

- **Default Reason for e-Waybill Cancellation**  
The reason used when the e-Waybill is cancelled automatically. The default is **Data Entry Mistake**.

![e-Waybill Settings](./assets/e_waybill_settings.png)

### Additional API-Specific Settings

- **Automatically Generate e-Waybill on Invoice Submission**  
e-Waybill generation will be attempted if all required fields are present and e-Waybill is applicable.

::: warning
e-Waybill applicability is checked based on the threshold limit set above. Also, at least one item with HSN of **goods** must be present.
:::

- **Fetch e-Waybill Data After Generation**  
On the generation of e-Waybill, complete data of e-Waybill (as per NIC Portal) is not available. However, this may be necessary to generate the e-Waybill Print Format as per the e-Waybill Portal. *Additional API request is required to fetch the e-Waybill data.* If enabled, it shall be updated in your logs.

- **Attach e-Waybill Print After Generation**  
On enabling this option, e-Waybill print will be attached to the invoice automatically on the generation of the e-Waybill (after fetching the data). It can be used for emails or records.

![e-Waybill Settings](./assets/e_waybill_settings.png)

## e-Invoice Settings

::: warning
You need to first enable API to access e-Invoice Settings
:::

- **Enable e-Invoicing**  
Enable e-Invoicing if it is applicable to you.

- **Automatically Generate e-Invoice on Invoice Submission**  
If this setting is enabled, an e-Invoice will automatically be generated on submission of the Sales Invoice, or of a [reverse charge self-invoice](generating_e_invoice#e-invoice-for-reverse-charge-self-invoices).

- **Generate e-Waybill with e-Invoice**
e-Waybill will be generated along with e-Invoice if the invoice value threshold is met, and data is available and valid.

    > e-Invoice is automatically generated for all invoices except for supplies
    > to Unregistered Person or Non-GST Supplies.

- **Nil / Exempted / Non-GST Items in e-Invoice**
Use this option to control how Nil-Rated, Exempted, and Non-GST items are
reported in e-Invoice data.

  - **Do Not Generate** — e-Invoice will not be generated for such invoices.
  - **Generate with Other Charges** — taxable value is reported as item-level
    Other Charges.
  - **Generate with Taxable Values** — taxable value is reported in the item
    details.

  ::: warning
  **Generate with Taxable Values** is not recommended. These items are
  auto-populated in GSTR-1 as Zero-Rated, which can cause inconsistencies.
  Use only if specifically required.
  :::

![e-Invoice Settings](./assets/e_invoice_settings_1.png)

- **e-Invoice Applicable From**  
e-Invoices will only be generated for invoices generated after this date. You
can pre-configure this if it's going to be applicable at a later date. This
date will be applicable only if **Apply e-Invoice for Selected Companies**
option is disabled.

- **Apply e-Invoice for Selected Companies**
This setting will allow you to configure e-Invoicing for Selected Companies only.

- **e-Invoice Applicable Companies**
Set **Applicable From** date for each Company. Validation checks will be performed based on this setting.

- **e-Invoice from Purchase Invoice Applicable From**  
Reverse charge self-invoices dated on or after this date need an e-Invoice. When you save GST Settings with this date empty, it is set to the later of 15 December 2026 and the company's e-Invoice date. Change it to start later. See [e-Invoice for Reverse Charge Self-Invoices](generating_e_invoice#e-invoice-for-reverse-charge-self-invoices).

- **Enable Retry e-Invoice/e-Waybill Generation**
If this setting is enabled, India Compliance retries generation every 5 minutes when the GSP or GST server returns an error. It retries e-Invoices, and e-Waybills for Sales Invoices. For an e-Waybill from any other document, generate it again yourself.

- **Automatically Cancel e-Invoice on Invoice Cancellation**
When you cancel the invoice, its e-Invoice is cancelled too, if it is within 24 hours of generation.

- **Restrict Cancellation if e-Invoice not Cancellable**
When enabled, you cannot cancel an invoice whose e-Invoice is more than 24 hours old. Create a return against it instead.

- **Default Reason for e-Invoice Cancellation**
The reason used when the e-Invoice is cancelled automatically. The default is **Data Entry Mistake**.

- **e-Invoice Reporting Time Limit (in Days)**
e-Invoice is not generated for an invoice whose posting date is older than this number of days. The default is 30.

- **Fetch e-Invoice details from GST Portal**
If the e-Invoice Portal does not return the details of an existing e-Invoice, India Compliance fetches them from the GST Portal. This is on by default.

![e-Invoice Settings](./assets/e_invoice_settings.png)
