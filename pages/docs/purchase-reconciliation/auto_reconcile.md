---
description: Learn how to set up Auto Reconciliation of Purchases in ERPNext.

og_title : Setting up Auto Reconciliation of Purchases
og_url : https://docs.indiacompliance.app/docs/purchase-reconciliation/auto_reconcile

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Setting up Auto Reconciliation of Purchases"
    description: "Learn how to set up Auto Reconciliation of Purchases in ERPNext."

    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/purchase-reconciliation/auto_reconcile"
---

# Auto Reconcile Purchases

Run your purchase reconciliation process on Auto-Pilot with Auto Reconciliation feature. With e-Invoicing, invoices are auto-populated in GSTR-2A of the buyer in real-time. 

This feature is designed to automate the reconciliation process by fetching GSTR-2A and GSTR-2B data from the GST Portal and reconciling it with your purchase invoices on a periodic basis.

With this feature, you can:
- Save time and effort by automating the reconciliation process
- Ensure that your vendors are compliant
- Have better vendor payment workflows by knowing the status of your vendors' invoices


## Setup Auto Reconciliation

With this simple steps you can enable auto reconciliation for your site.

<Steps>
<Step title="Enable Auto Reconciliation">

Go to GST Settings and enable **Enable Auto Reconciliation** from the **Purchase Reconciliation** tab.
</Step>
<Step title="Setup Number of Months">

Set **Inward Supply Period in months**. This is the number of months for which the system will download GSTR-2A and GSTR-2B automatically. So if you set it to 2, the system will download them for the current and previous month.

![Auto Reconciliation Settings](./assets/auto_reconciliation_settings.png)
</Step>
<Step title="Setup Auto Reconciliation Days">

Under **Auto Reconciliation Days**, check the days of the week when the system should run. On each of these days, it downloads GSTR-2A and GSTR-2B at 2 AM and reconciles them with your purchases at 4 AM. eg: If you check Tuesday, your reconciliation is ready every Tuesday morning. This could be useful if you are processing payments on every Tuesday.
</Step>
<Step title="Authenticate with OTPs">

Authenticate all your GSTINs once manually. For this, you can go to Purchase Reconciliation Tool and download GSTR-2A / 2B for all GSTINs. You will be prompted to authenticate with OTPs for each GSTIN. You'll need to do this every 30 days after your session expires. The system downloads data only for GSTINs with an active login.

![Authenticate with OTPs](./assets/authenticate_with_otps.png)
</Step>
</Steps>

::: tip
**Inward Supply Period in months** and **Auto Reconciliation Days** control the number of API requests made to the GST Portal.
:::

::: info
Auto Reconciliation does not run when **Use API in Sandbox Mode?** is on.
:::

::: warning
Make sure your session is active for [30 days](purchase_reconciliation_setup#configuration-on-gst-portal) to avoid frequent OTP authentications.
:::