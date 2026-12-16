---
description: Check your item tax templates after you update India Compliance to version 14.21.0, 15.2.0 or later. Items that were nil-rated or exempted are now Nil-Rated.

og_title : Check your item tax templates after an update - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/developer-guide/migration-guide

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Check your item tax templates after an update - India Compliance Documentation"
    description: "Check your item tax templates after you update India Compliance to version 14.21.0, 15.2.0 or later. Items that were nil-rated or exempted are now Nil-Rated."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/developer-guide/migration-guide"
---

# Check your item tax templates after an update

If you update India Compliance from a version before 14.21.0 or 15.2.0, the GST treatment moves from the item to its item tax template.

India Compliance moves your items for you. It cannot know if an item was nil-rated or exempted, so it makes both **Nil-Rated**. If you have exempted items, change them to **Exempted**.

## Change items to Exempted {#item-tax-templates}

If all the items with an HSN code are exempted, change them together:

1. Open the **GST HSN Code**.
2. In the **Taxes** table, select the **Exempted** item tax template.
3. Click **Save**.
4. Click **Update Taxes for Items**, then click **Yes**. This replaces the taxes of all the items with this HSN code.

![GST HSN Code with the Exempted template in Taxes and the Update Taxes for Items button](./assets/migration_guide_update_taxes.png)

If only some of the items are exempted, open each item. On its **Tax** tab, select the **Exempted** item tax template in the **Taxes** table.

## What changed

| Before | Now |
| --- | --- |
| **Is Nil Rated or Exempted** on the item | The item tax template **Nil-Rated** |
| **Is Non GST** on the item | The item tax template **Non-GST** |

- Each item tax template has a [**GST Treatment**](../configuration/how_gst_is_applied#item-tax-templates). **Nil-Rated** and **Exempted** are now separate.
- Each transaction shows the [**GST Details**](../configuration/sales_transaction#gst-details) of its items.
- Your old transactions with nil-rated or exempted items are now **Nil-Rated** too.
