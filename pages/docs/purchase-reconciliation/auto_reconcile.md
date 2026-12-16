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

## Steps

::: steps

### Select the days

1. In **GST Settings**, open the **Purchase Reconciliation** tab and tick **Enable Auto Reconciliation**.
2. In **Inward Supply Period in months**, enter **2**. This is the current month and the month before it.
3. Under **Auto Reconciliation Days**, tick the days of the week.
4. Click **Save**.

![Purchase Reconciliation tab with Enable Auto Reconciliation, a period of 2 months, and Tuesday and Friday ticked](./assets/auto_reconciliation_settings.png)

On each of these days, India Compliance downloads at 2 AM and compares at 4 AM. It downloads only the months that you do not have. Each download uses [API credits](../getting-started/india_compliance_account#credits).

For example, if you pay your suppliers on Tuesday, tick **Tuesday**. The result is ready on Tuesday morning.

### Log in to the GST Portal for each GSTIN

1. In **Purchase Reconciliation Tool**, select **All** in **Company GSTIN**. Then click **Download 2A/2B**.
2. In **Period**, select **Last Month**. Then click **Download All**.
3. Enter the OTP for each GSTIN. The GST Portal sends it to the registered mobile number and email of the GSTIN.

![Purchase Reconciliation Tool with All in Company GSTIN, and the Download 2A/2B button](./assets/authenticate_with_otps.png)

If the login of a GSTIN ends, India Compliance stops the automatic download for that GSTIN. Do this step again.

:::

::: check
On the next day that you ticked, open **Purchase Reconciliation Tool** and click **Generate**. Then [decide by status](./reconciling_purchase#decide-by-status).
:::

## If auto reconciliation does not run

- If **Use API in Sandbox Mode?** is ticked in **GST Settings**, untick it. Auto reconciliation does not run in sandbox mode.
- If the API access period on the GST Portal is over, [turn on API access again](./purchase_reconciliation_setup#configuration-on-gst-portal). Then log in again for each GSTIN.
