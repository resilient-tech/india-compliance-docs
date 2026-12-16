---
description: Turn on the audit trail in ERPNext with India Compliance. It records who changed an accounting or stock document and when, and nobody can turn it off.

og_title : Keep an audit trail - India Compliance App Documentation
og_url : https://docs.indiacompliance.app/docs/miscellaneous/audit_trail

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Keep an audit trail - India Compliance App Documentation"
    description: "Turn on the audit trail in ERPNext with India Compliance. It records who changed an accounting or stock document and when, and nobody can turn it off."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/miscellaneous/audit_trail"
---

# Keep an audit trail

The audit trail records each change to your accounting and stock documents. You can see who made the change and when.

If your business is a company registered in India, your accounting software must record each transaction and each change to the books. It must not be possible to turn this record off.
<small>Source: [Companies (Accounts) Amendment Rules 2021, Gazette of India](https://egazette.gov.in/WriteReadData/2021/226081.pdf)</small>

## Turn on the audit trail

::: danger You cannot turn it off later
After you save this setting, nobody can turn off the audit trail.
:::

1. Open **Accounts Settings**.
2. On the **Invoice and Billing** tab, tick **Enable Audit Trail**.
3. Click **Save**.

![Enable Audit Trail on the Invoice and Billing tab of Accounts Settings](./assets/audit_trail_setting.png)

If you set up a new site, you can tick **Enable Audit Trail** in the setup wizard instead.

India Compliance then makes 2 changes:

- **Track Changes** stays on for [the documents in the audit trail](#documents). You cannot turn it off for these documents.
- **Delete Accounting and Stock Ledger entries on deletion of transaction** in **Accounts Settings** stays off. You cannot delete a transaction that has accounting or stock entries.

## See who changed a document {#audit-trail-report}

1. Open the **Audit Trail** report. You need the System Manager role.
2. In **Report**, select what you want to see:

   | Report | What it shows |
   | --- | --- |
   | **Detailed** | Each document that has its last change in the period, with its party and amount. **Created By** shows who created it. **Modified By** shows who changed it last |
   | **Summary by DocType** | For each type of document, the number of new documents and the number of changes |
   | **Summary by User** | For each user, the number of new documents and the number of changes |

3. In **Select Day**, select the period.
4. To see only 1 type of document, select it in **DocType**.

![Audit Trail report of Sales Invoices with the time of the last change, the party, the amount and the users](./assets/audit_trail_report.png)

If you select a **User** in the **Detailed** report, it shows only the documents that this user created. To count the changes of 1 user, use **Summary by User**.

To see what changed in a document, open the document. The activity at the bottom shows the old value and the new value of each change. If a change has more than 3 values, click it to see all of them.

## What the audit trail records

For each change, ERPNext records:

- The user
- The date and time
- The type of action, for example create, update or delete
- The data that changed

ERPNext calls this [document versioning](https://docs.frappe.io/erpnext/document-versioning). Without the audit trail, a user can turn it off.

## Documents in the audit trail {#documents}

The audit trail is always on for [these documents](https://github.com/resilient-tech/india-compliance/blob/version-16/india_compliance/hooks.py):

| Area | Documents |
| --- | --- |
| Accounts | Sales Invoice, POS Invoice, Purchase Invoice, Payment Entry, Journal Entry, Dunning, Invoice Discounting, Period Closing Voucher, Process Deferred Accounting, Cost Center Allocation, Exchange Rate Revaluation, Accounts Settings |
| Stock | Delivery Note, Purchase Receipt, Stock Entry, Stock Reconciliation, Landed Cost Voucher, Subcontracting Receipt |
| Assets | Asset, Asset Capitalization, Asset Depreciation Schedule, Asset Repair, Asset Value Adjustment, Asset Movement (version 16 onwards) |
| GST | Bill of Entry, ISD Distribution Invoice, ISD Recipient Invoice |

## Add your own doctype to the audit trail {#adding-custom-doctypes}

If you have a custom app, you can add its doctypes to the audit trail. Each doctype needs a `company` field. Without it, the **Audit Trail** report shows an error.

1. Open `hooks.py` in your custom app.
2. Add this code. Replace "Custom Doctype Name" with the name of your doctype.

   ```py
   audit_trail_doctypes = [
   	"Custom Doctype Name",
   ]
   ```

3. Save the file.
4. Migrate your site. Replace `[site-name]` with the name of your site.

   ```sh
   bench --site [site-name] migrate
   ```

If the audit trail is on, you cannot turn off **Track Changes** for this doctype after the migration.
