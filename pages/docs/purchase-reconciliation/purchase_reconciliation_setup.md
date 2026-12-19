---
description: Set up the GST Returns API for GSTR-1, IMS and purchase reconciliation in ERPNext. Turn on API access on the GST Portal, then add your GST Portal username in GST Settings.

og_title : Set up the GST Returns API - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/purchase-reconciliation/purchase_reconciliation_setup

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Set up the GST Returns API - India Compliance Documentation"
    description: "Set up the GST Returns API for GSTR-1, IMS and purchase reconciliation in ERPNext. Turn on API access on the GST Portal, then add your GST Portal username in GST Settings."

    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/purchase-reconciliation/purchase_reconciliation_setup"
---

# Set up the GST Returns API

India Compliance uses the GST Returns API to send data to the GST Portal and to get data from it. You need this setup for GSTR-1, GSTR-3B, IMS and purchase reconciliation. If you have more than one GSTIN, do these steps for each GSTIN.

## Before you begin

- Sign up for an [India Compliance Account](../getting-started/india_compliance_account). If your site is on Frappe Cloud, you do not need one.
- Keep your GST Portal username and password ready.

## Steps

:::: steps

### Turn on API access on the GST Portal {#configuration-on-gst-portal}

1. Log in to the [GST Portal](https://www.gst.gov.in/).
2. Click your name at the top right, then click **My Profile**.
3. Under **Quick Links**, click **Manage API Access**.
4. For **Enable API Request**, select **Yes**.
5. In **Duration**, select **30 days**.
6. Click **Confirm**.

![GST Portal with My Profile in the user menu and Manage API Access under Quick Links](./assets/enable_api_access.webp)

### Select the GSP and the ASP {#gsp-asp}

The GST Portal gives API access only to the companies that you select. Resilient Tech makes India Compliance, and it connects to the GST Portal through Adaequare.

1. On the same page, go to **Select Duration, GSP-ASP combination**. Select these values:

   | Field | Value |
   | --- | --- |
   | **GSP** | **Adaequare Info Pvt Ltd** |
   | **ASP** | **Resilient Tech** |
   | **Duration** | **30 days** |

2. Click **Select**. The GSP and the ASP then show in **GSP/ASP Access History Table**.

![Manage API Access with Adaequare Info Pvt Ltd as the GSP, Resilient Tech as the ASP and a duration of 30 days](./assets/select_gsp_asp.webp)

::: warning API access ends after 30 days
After 30 days, do steps 1 and 2 again.
:::

### Add your GST Portal username in GST Settings {#update-credentials-in-erp}

1. In ERPNext, open **GST Settings**. On the **General** tab, tick **Enable API Features**.
2. Open the **Credentials** tab and add a row with these values:

   | Field | Value |
   | --- | --- |
   | **Company** | The company that has this GSTIN |
   | **Service** | **Returns** |
   | **GSTIN** | The GSTIN from step 1 |
   | **Username** | The username that you use to log in to the GST Portal |
   | **Password** | Keep it empty |

3. Click **Save**.

![Credentials tab with a Returns row for Resilient Tech, which has its own username and an empty password](./assets/reconciling_purchase_stills_credentials.webp)

Do not use your e-Invoice and e-Waybill username here. You do not have to create a new user for the GST Returns API.

::::

::: check
The setup is complete. The first time you use the GST Returns API, India Compliance asks for an OTP. The GST Portal sends it to the registered mobile number and email of the GSTIN. Enter the OTP and click **Submit**. A login lasts about 6 hours. After that, India Compliance asks for a new OTP.
:::

## What you can do now

- [Prepare and file GSTR-1](../gst-reports/gstr1). Tick **Enable GSTR-1 API Features** in **GST Settings** first.
- [Reconcile purchases with GSTR-2B](./reconciling_purchase).
- [Reconcile purchases automatically](./auto_reconcile) on the days that you select.
- [Accept or reject supplier invoices in IMS](../gst-reports/gst_ims).
- [Prepare GSTR-3B](../gst-reports/gstr3b).

## If something goes wrong

::: details API access is not available or user expiry Duration is less than or equal to auth token expiry duration
**Why:** API access is off for the GSTIN, or its **Duration** is over. This message also shows if the **Returns** row has your e-Invoice username.

**Fix:** do [steps 1 and 2](#configuration-on-gst-portal) again. Then check the **Username** in the **Returns** row. See [Fix GST returns errors](../gst-reports/troubleshooting#api-access-is-not-available-or-user-expiry-duration-is-less-than-or-equal-to-auth-token-expiry-duration).
:::

::: details Sandbox mode not supported for Returns API
**Why:** **Use API in Sandbox Mode?** is ticked in **GST Settings**. The GST Returns API does not work in sandbox mode.

**Fix:** untick **Use API in Sandbox Mode?** and click **Save**. Your e-Invoices and e-Waybills then go to the live portals too. See [Fix GST returns errors](../gst-reports/troubleshooting#sandbox-mode-not-supported-for-returns-api).
:::

For other messages, see [Fix GST returns errors](../gst-reports/troubleshooting).
