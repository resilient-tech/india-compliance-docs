---
description: Add the doctypes of your custom app to the India Compliance audit trail with the audit_trail_doctypes hook in hooks.py.

og_title : Add your app's doctypes to the audit trail - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/developer-guide/audit_trail_doctypes

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Add your app's doctypes to the audit trail - India Compliance Documentation"
    description: "Add the doctypes of your custom app to the India Compliance audit trail with the audit_trail_doctypes hook in hooks.py."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/developer-guide/audit_trail_doctypes"
---

# Add your app's doctypes to the audit trail

If you have a custom app, you can add its doctypes to the [audit trail](../miscellaneous/audit_trail). Each doctype needs a `company` field. Without it, the **Audit Trail** report shows an error.

## Add the doctypes to hooks.py {#adding-custom-doctypes}

1. In the `hooks.py` file of your custom app, add this code. Replace `Custom Doctype Name` with the name of your doctype.

   ```py
   audit_trail_doctypes = [
       "Custom Doctype Name",
   ]
   ```

2. Migrate your site. Replace `[site-name]` with the name of your site.

   ```sh
   bench --site [site-name] migrate
   ```

If the audit trail is on, you cannot turn off **Track Changes** for this doctype after the migration.
