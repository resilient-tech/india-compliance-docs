---
description: Download GSTR-2A and GSTR-2B and compare them with your purchase invoices in ERPNext automatically, on the days of the week that you select.

og_title : Reconcile purchases automatically - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/purchase-reconciliation/auto_reconcile

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Reconcile purchases automatically - India Compliance Documentation"
    description: "Download GSTR-2A and GSTR-2B and compare them with your purchase invoices in ERPNext automatically, on the days of the week that you select."

    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/purchase-reconciliation/auto_reconcile"
---

# Reconcile purchases automatically

India Compliance downloads <Term>GSTR-2A</Term> and <Term>GSTR-2B</Term> on the days that you select, and compares them with your purchase invoices. Use this to know which suppliers reported their bills before you pay them.

## Before you begin

- Complete the [GST Returns API setup](./purchase_reconciliation_setup).

## Steps {#setup-auto-reconciliation}

:::: steps

### Select the days

1. In **GST Settings**, open the **Purchase Reconciliation** tab and tick **Enable Auto Reconciliation**.
2. In **Inward Supply Period in months**, enter **2**. This is the current month and the month before it.
3. Under **Auto Reconciliation Days**, tick only the days that you need.
4. Click **Save**.

![Purchase Reconciliation tab with Enable Auto Reconciliation, a period of 2 months, and Tuesday ticked](./assets/reconciling_purchase_stills_auto_days.webp)

On each of these days, India Compliance downloads at 2 AM and compares at 4 AM. Each download uses [API credits](../getting-started/india_compliance_account#credits).

::: example
Resilient Tech pays its suppliers on Tuesday, so it ticks **Tuesday**. The result is ready on Tuesday morning.
:::

India Compliance downloads each month only once. To get the bills that suppliers report later, click **Download All** in **Purchase Reconciliation Tool**.

### Log in to the GST Portal for each GSTIN

A login lasts about 6 hours, and the download starts at 2 AM. Do this step after 9 PM on the evening before each day that you ticked.

1. In **Purchase Reconciliation Tool**, click **Download 2A/2B**. Keep **All** in **Company GSTIN**.
2. In **Period**, select **Last Month**. Then click **Download All**.
3. Enter the OTP for each GSTIN. The GST Portal sends it to the registered mobile number and email of the GSTIN.

![Download Data from GSTN dialog with All in Company GSTIN and Last Month in Period](./assets/reconciling_purchase_stills_download_all.webp)

If the login of a GSTIN ends before 2 AM, India Compliance does not download for that GSTIN. It compares only the months that you already have.

::::

::: check
On the next day that you ticked, open **Purchase Reconciliation Tool** and click **Generate**. Then [decide by status](./reconciling_purchase#decide-by-status).
:::

## If auto reconciliation does not run

- If **Use API in Sandbox Mode?** is ticked in **GST Settings**, untick it. Auto reconciliation does not run in sandbox mode.
- If the API access period on the GST Portal is over, [turn on API access and select the GSP and the ASP again](./purchase_reconciliation_setup#configuration-on-gst-portal). Then do [step 2](#log-in-to-the-gst-portal-for-each-gstin) again.
