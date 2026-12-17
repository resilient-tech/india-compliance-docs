---
description: "Install India Compliance on Frappe Cloud, on your own server with Bench, or in a Docker image."
og_title : Install India Compliance
og_url : https://docs.indiacompliance.app/docs/getting-started/installation

structured_data:
  - "@context": "https://schema.org"
    "@type": "HowTo"
    name: "Install India Compliance"
    description: "Install India Compliance on Frappe Cloud, on your own server with Bench, or in a Docker image."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/getting-started/installation"
---

# Install India Compliance {#installation}

India Compliance is an app for ERPNext. The fastest way to try it is a new site on Frappe Cloud. If you host ERPNext on your own server, [install it with Bench](#manual) or [with Docker](#docker).

## On Frappe Cloud {#frappe-cloud}

For a new site:

1. [Sign up for Frappe Cloud](https://frappecloud.com/dashboard/signup?referrer=99df7a8f). You get a free trial.
2. Open the **Sites** tab and click **New Site**.
3. In the list of apps, select ERPNext.
4. Select **Version 16** or **Version 15**.
5. Tick **Install Local Compliance App?**. In **Select Country**, select **India**. Frappe Cloud then installs India Compliance with ERPNext.
6. Do the other steps on the screen and click **Create site**. For help, see [Creating a new site, Frappe Cloud](https://docs.frappe.io/cloud/sites/creating-a-new-site).

For a site that you have already:

1. Open the dashboard of the site on Frappe Cloud. Open the **Apps** tab.
2. Click **Install App**, then select India Compliance.

If your site is on a private bench group, add India Compliance to the bench group first. See [Installing an app, Frappe Cloud](https://docs.frappe.io/cloud/installing-an-app).

## On your own server {#manual}

You need a [Frappe site](https://docs.frappe.io/framework/user/en/installation) with ERPNext.

1. Download the app with Bench:

   ```sh
   bench get-app --branch version-16 https://github.com/resilient-tech/india-compliance.git
   ```

   Use the branch of your Frappe version: `version-16` or `version-15`. Without `--branch`, you get `develop`, which is not released.

2. Install the app. Replace `[site name]` with the name of your site:

   ```sh
   bench --site [site name] install-app india_compliance
   ```

## With Docker {#docker}

Build a Docker image that has India Compliance. Follow [Build Setup, Frappe Docker](https://github.com/frappe/frappe_docker/blob/main/docs/02-setup/02-build-setup.md), and use this `apps.json`:

```json
[
  {
    "url": "https://github.com/frappe/erpnext",
    "branch": "version-16"
  },
  {
    "url": "https://github.com/resilient-tech/india-compliance",
    "branch": "version-16"
  }
]
```

## After you install

- To use India Compliance, [set up GST](../configuration/gst_setup).
- To test with no effect on your data on the GST Portal, use the [sandbox](../developer-guide/sandbox.md).
- If you come from ERPNext version 13, see [Migrating from v13](../developer-guide/migrating-from-v13.md).
- For help, write to [hello@indiacompliance.app](mailto:hello@indiacompliance.app).

This line breaks the lint on purpose — a trial only.
