---
description: Learn how to set up the Purchase Reconciliation Tool in ERPNext.

og_title : Setting up Purchase Reconciliation Tool
og_url : https://docs.indiacompliance.app/docs/purchase-reconciliation/purchase_reconciliation_setup

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Setting up Purchase Reconciliation Tool"
    description: "Learn how to set up the Purchase Reconciliation Tool in ERPNext."

    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/purchase-reconciliation/purchase_reconciliation_setup"
---


# Setting up Purchase Reconciliation Tool

## Configuration on GST Portal

We need to enable API access from GST Portal.

<Steps>
<Step title="Log in to GST Portal">

Go to gst.gov.in and login to your GST Account.
</Step>
<Step title="Manage API Access">

Click on `My Profile` and then `Manage API Access`.
</Step>
<Step title="Enable API Request">

Click on `Yes`, specify the duration for which you wish to keep session active and click on `Confirm`.
</Step>
</Steps>

::: tip
Keep the session active for a longer duration (30 days) to avoid frequent OTP authentications. This will be helpful for auto reconciliation feature. Also see [Keep the GST Login Active](#keep-the-gst-login-active).
:::

![Enable API Access](./assets/enable_api_access.png)

## Update Credentials in ERP

Setup the credentials in GST Settings for the GST Returns API. 

Unlike with e-Invoice and e-Waybill, the GST Returns API authenticates with OTP and **does not** require a password. You also need not create a new user for this. 

You must use the same username that you use to log into the GST Portal at gst.gov.in.

![GST Settings for Returns Credentials](./assets/gst_settings_for_returns_credentials.png)

With this, you are ready to use the Purchase Reconciliation Tool.

## Keep the GST Login Active

After you authenticate a GSTIN with OTP, the login stays active for about 6 hours. India Compliance renews it before it ends, so you do not have to enter an OTP again and again.

- **By default**, the login is renewed from 8 AM to 8 PM every day. After 8 PM it is not renewed, so it ends within about 6 hours. Your first GST Returns action the next morning then asks for an OTP.
- **To keep the login active until the API access period set on the GST Portal ends** (for example, 30 days), enable **Keep GST Login Active Till API Access Ends** in GST Settings, in the Credentials tab.

![Keep GST Login Active Till API Access Ends](./assets/keep_gst_login_active.png)

::: tip
This option is always on when [Auto Reconciliation](auto_reconcile) is enabled, because the night download of GSTR-2A / 2B needs an active login.
:::

::: info
Each renewal is one API call. If you use the GST Returns API only during working hours, the default is enough.
:::

When the API access period on the GST Portal ends, the renewal stops and you must authenticate with OTP again.
