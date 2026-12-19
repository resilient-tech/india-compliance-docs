---
description: Test e-Invoice and e-Waybill in the India Compliance sandbox. Turn it on in GST Settings, and see what works and what does not.

og_title : Test in the sandbox - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/developer-guide/sandbox

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Test in the sandbox - India Compliance Documentation"
    description: "Test e-Invoice and e-Waybill in the India Compliance sandbox. Turn it on in GST Settings, and see what works and what does not."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/developer-guide/sandbox"
---

# Test in the sandbox

The sandbox is a test environment for e-Invoice and e-Waybill. Your tests do not change your data on the government portals, and they do not use API credits.

## Before you begin

- Log in to your [India Compliance Account](../getting-started/india_compliance_account).

You do not need an API user for the e-Waybill portal. The sandbox has its own.

## Turn on the sandbox

1. Open **GST Settings**.
2. In the **API** section, tick **Enable API Features**.
3. Tick **Use API in Sandbox Mode?**.
4. Click **Save**.

![API section of GST Settings with Enable API Features and Use API in Sandbox Mode? ticked](./assets/sandbox_on.webp)

After your tests, untick **Use API in Sandbox Mode?**. Your site then uses the live portals.

::: info If you used `ic_api_sandbox_mode`
The `ic_api_sandbox_mode` key in `site_config.json` has no effect now. When you update India Compliance, it turns on **Use API in Sandbox Mode?** for a site that had this key on.
:::

## Test e-Waybills

You can generate, print, attach, update, extend and cancel an e-Waybill. There are 2 differences from the live portal:

- The sandbox does not calculate the distance. Enter a distance from 1 km to 3,999 km.
- If you need a transporter GSTIN, enter `05AAACG2140A1ZL`.

## Test e-Invoices

You can generate and cancel an e-Invoice, with or without its e-Waybill.

If you generate the e-Waybill together with the e-Invoice, you cannot do these tasks in the sandbox:

- Print or attach the e-Waybill
- Update the transporter or the vehicle

The sandbox uses different users for e-Invoice and for e-Waybill.

## What does not work in the sandbox

| Feature | In the sandbox |
| --- | --- |
| GSTR-2A, GSTR-2B and IMS | You cannot download or upload data, or use **Regenerate 2B** |
| GSTR-1 | You cannot upload or file it. You can [download the JSON file](../gst-reports/gstr1#file-with-json) |
| Auto reconciliation of purchases | It does not run |
| Details of a party from its GSTIN | India Compliance does not [check the GSTIN](../miscellaneous/gstin_verification) or fill in the details |

## If something goes wrong

::: details Sandbox mode not supported for Returns API
**Why:** you used a GST returns feature in the sandbox.

**Fix:** untick **Use API in Sandbox Mode?** in **GST Settings**.
:::

::: details Autofill Party Information based on GSTIN is not supported in sandbox mode
**Why:** the sandbox does not have the details of a GSTIN. This message also shows when you turn on the sandbox.

**Fix:** enter the details of the party yourself. You can continue to use the sandbox.
:::
