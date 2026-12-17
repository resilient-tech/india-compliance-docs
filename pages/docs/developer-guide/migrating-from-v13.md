---
description: Migrate an Indian company from ERPNext version 13. Install India Compliance, then check your GST accounts, parties, addresses and e-Invoice settings.

og_title : Migrate from ERPNext version 13 - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/developer-guide/migrating-from-v13

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Migrate from ERPNext version 13 - India Compliance Documentation"
    description: "Migrate an Indian company from ERPNext version 13. Install India Compliance, then check your GST accounts, parties, addresses and e-Invoice settings."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/developer-guide/migrating-from-v13"
---

# Migrate from ERPNext version 13

ERPNext version 14 does not have the features for India. They are now in a separate app, India Compliance.

When you install India Compliance, it moves your GST data to the new fields. If the correct value is not clear, it does not change your data. Do the checks on this page before you use the site.

## Upgrade and install

1. Upgrade your ERPNext site from version 13 to version 14.
2. [Install India Compliance with the Bench CLI](../getting-started/installation#manual). Use the `version-14` branch.
3. Do all the checks below.
4. Upgrade to version 15 or 16. [Version 14 is no longer supported](../versions).

## Check GST Settings

**GST Settings** has new features and a new layout. Check each setting again. The [GST setup](../configuration/gst_setup) and the [e-Invoice and e-Waybill setup](../ewaybill-and-einvoice/gst_settings) explain the settings.

![GST Settings with the tabs General, Accounts, Purchase Reconciliation and Credentials](./assets/migrating_from_v13_settings.png)

## Check your company

Open your company and each of its addresses. Check that **GSTIN / UIN** and **GST Category** have a value. India Compliance uses them to check each transaction.

## Check your GST accounts {#gst-accounts}

In version 13, a company could have any number of GST accounts. Now a company has only 1 row for each **Account Type** in **GST Settings**, on the **Accounts** tab. You can use an account in only 1 row.

### If you use the same accounts for input and output tax {#same-accounts}

In version 13, your GST accounts looked like this:

![GST Accounts in version 13 with 1 row for CGST, SGST and IGST](./assets/single_account.png)

1. Keep these accounts in the row with the type **Output**.
2. Create new accounts for input tax. Add them in a row with the type **Input**.
3. Create new accounts for reverse charge. Add them in a row with the type **Purchase Reverse Charge**.

You need a row with the type **Sales Reverse Charge** only if you make sales under reverse charge.

![Accounts tab of GST Settings with a separate row for each account type](./assets/migrating_from_v13_accounts.png)

If you want to see the net GST balance in 1 account, create a Journal Entry. Move the balance to the input GST account. The final balance is the GST that you need to pay.

### If you use different accounts for each rate or state {#accounts-by-rate}

In version 13, your GST accounts looked like this:

![GST Accounts in version 13 with a row for 5% and a row for 9%](./assets/multiple_account.png)

1. Merge the accounts of the same type into 1 account. For example, merge "Output Tax CGST 5%" and "Output Tax CGST 9%" into "Output Tax CGST". To merge an account, open it and click **Actions > Merge Account**.
2. Do the same for SGST and IGST.
3. If you have separate input accounts, merge them in the same way.
4. In **GST Settings**, select the merged accounts in the row of their type.

If you use the same accounts for input and output tax, merge them first. Then [create the new accounts](#same-accounts).

## Check your customers, suppliers and addresses

Each customer, supplier and address now has a **GSTIN / UIN** and a **GST Category**. If a party has no GSTIN, keep the field empty. Do not enter "URP" or "NA".

India Compliance fills in these fields when you install it, but some can stay empty. If they stay empty, your transactions can fail. To find the empty fields, open the Customer, Supplier and Address lists and use these filters:

| Find | Filters |
| --- | --- |
| No GST category | **GST Category** is not set |
| No GSTIN for a registered party | **GST Category** not in Unregistered, Overseas, and **GSTIN / UIN** is not set |

In the Address list, also filter for addresses that have a link to a Customer, Supplier or Company.

## Check your exempted items

In version 13, 1 tick box marked an item as nil-rated or exempted. India Compliance makes all these items **Nil-Rated**. If an item is exempted, [change its item tax template](../configuration/how_gst_is_applied#item-tax-templates) to **Exempted**.

## Know the new fields in transactions

All sales and purchase documents now have the same GST fields.

- The fields that you fill in are now above the GST section.
- **GST Category** is now next to the GSTIN.
- **Is Reverse Charge** and **Is Export With Payment of GST** are now check boxes.

## Check e-Invoice

| In version 13 | Now | What to do |
| --- | --- | --- |
| E Invoice Settings | In **GST Settings** | Check the settings, then tick **Enable e-Invoicing** |
| E Invoice Request Log | In **Integration Request** | Nothing |
| Acknowledgement number, acknowledgement date and other e-Invoice fields on the Sales Invoice | In **e-Invoice Log**, with a link from the Sales Invoice | If your own reports or print formats use these fields, get them from **e-Invoice Log** |
| QR code attached to the Sales Invoice | Not attached | If you have your own print format, [add the QR code to it](./e_invoice_qr) |
| Report Eway Bill | Removed | Use the [e-Waybill features](../ewaybill-and-einvoice/generating_e_waybill) |
