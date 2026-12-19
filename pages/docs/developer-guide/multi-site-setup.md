---
description: Use 1 India Compliance Account on many ERPNext sites. Log in on each site, or set the API secret once for all the sites on a bench.

og_title : Use one India Compliance Account on many sites - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/developer-guide/multi-site-setup

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Use one India Compliance Account on many sites - India Compliance Documentation"
    description: "Use 1 India Compliance Account on many ERPNext sites. Log in on each site, or set the API secret once for all the sites on a bench."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/developer-guide/multi-site-setup"
---

# Use one India Compliance Account on many sites

You can use the same India Compliance Account on any number of sites and for any number of GSTINs. An account has only 1 billing GSTIN.

- If you have a few sites, [log in on each site](#log-in-on-each-site).
- If you host the sites of many clients, [set the API secret for all sites](#set-the-api-secret-for-all-sites).

## Log in on each site

On each site, open **India Compliance Account** and log in with the same email.

## Set the API secret for all sites

::: steps

### Create the account

On the first site, [create an India Compliance Account](../getting-started/india_compliance_account#open-your-account).

### Get the API secret

On the first site, open the **System Console** and run this code. It prints the API secret.

```python
log(frappe.get_doc("GST Settings").get_password("api_secret"))
```

### Set the API secret for the bench

In the bench directory, run this command. Replace `[yourapisecret]` with the API secret.

```sh
bench set-config -g ic_api_secret [yourapisecret]
```

All the sites on this bench now use your account. If you have more than one bench, run the command on each bench.

If a client site is already logged in to its own account, it continues to use that account. To change this, log out on that site.

### Turn off the account page

In the bench directory, run this command for each client site. Replace `[site-name-here]` with the name of the site. It turns off the **India Compliance Account** page.

```sh
bench --site [site-name-here] execute india_compliance.install.disable_ic_account_page
```

If you install India Compliance on a new site after you set the API secret, you do not need this command. The installation turns off the page.

### Check the setup

Open **GST Settings** on a client site. If you see **Enable API Features**, the setup works. Tick it and click **Save**, so that the site can use the API.

:::

## If something goes wrong

::: details Server Scripts are disabled. Please enable server scripts from bench configuration.
**Why:** the **System Console** runs code only if server scripts are on. They are off by default.

**Fix:** in the bench directory, run this command. Then run the code in the **System Console** again.

```sh
bench set-config -g server_script_enabled true
```

This turns on server scripts for all the sites on the bench. After you get the API secret, set it to `false`.
:::
