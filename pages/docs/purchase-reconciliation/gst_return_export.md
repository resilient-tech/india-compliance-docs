---
description: Download GSTR-2A or GSTR-2B from the GST Portal and export it to Excel in ERPNext with India Compliance, one month or a whole year, in the layout of the GST Portal's Excel file.

og_title : Export GSTR-2A or GSTR-2B to Excel - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/purchase-reconciliation/gst_return_export

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Export GSTR-2A or GSTR-2B to Excel - India Compliance Documentation"
    description: "Download GSTR-2A or GSTR-2B from the GST Portal and export it to Excel in ERPNext with India Compliance, one month or a whole year, in the layout of the GST Portal's Excel file."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/purchase-reconciliation/gst_return_export"
---

# Export GSTR-2A or GSTR-2B to Excel

India Compliance downloads your <Term>GSTR-2A</Term> or <Term>GSTR-2B</Term> from the GST Portal. Then it makes an Excel file with the same sheets and columns as the Excel file from the GST Portal. You can export 1 month, or many months together. Use it to send the return to your auditor, or to read it outside ERPNext.

![GST Return Export with GSTR-2B for September 2026, its summary, then Export to Excel](./assets/gst_return_export.webm "The example on this page: Resilient Tech exports its GSTR-2B of September 2026.")

## Before you begin

- Complete the [GST Returns API setup](./purchase_reconciliation_setup).

## Export the return

:::: steps

### Select the return and the months

Open **GST Return Export** from the search bar. Select the **Company GSTIN** and the **GST Return**. Then select the **From Month** and the **To Month**.

::: example
Resilient Tech exports its GSTR-2B of September 2026. The [Purchase Reconciliation Tool](./reconciling_purchase) downloaded it already, so it is synced. It has 4 B2B invoices worth ₹1,10,000, with ITC of ₹19,800: IGST ₹10,800, CGST ₹4,500 and SGST ₹4,500.

![Summary of the GSTR-2B of September 2026 with ITC Available of ₹19,800 and 4 B2B documents worth ₹1,10,000](./assets/gst_return_export_summary.png)
:::

### Sync the months

If the form says that some months are not synced, click **Sync**. In the dialog, India Compliance ticks the months that are not synced. Click **Sync** to download them from the GST Portal.

If India Compliance asks for an OTP, enter it. The GST Portal sends it to the registered mobile number and email of the GSTIN.

Wait for the message **Successfully Synced**. The summary then includes those months.

![Sync from GST Portal dialog with 09-2026 and the time it was last synced](./assets/gst_return_export_sync.png)

### Export to Excel

Click **Export to Excel**. If you selected more than 1 month, select in **One file** how many months go in each Excel file. **All** puts every month in 1 file. The other choices make 1 file for each month, quarter, half year or financial year. More than 1 file comes in a zip file. Then click **Export**.

![Export to Excel dialog with All selected in One file](./assets/gst_return_export_split.png)

India Compliance makes the file in the background, and the download starts when it is ready.

::::

::: check
The Excel file has a sheet for each section of the return, such as **B2B**, **B2B-CDNR**, **ISD** and **IMPG**. For GSTR-2B, it also has the ITC summary sheets of the GST Portal.
:::

## If something goes wrong

::: details Enable the GST API in GST Settings to sync from the GST Portal.
**Fix:** complete the [GST Returns API setup](./purchase_reconciliation_setup). See [Fix GST returns errors](../gst-reports/troubleshooting#enable-the-gst-api-in-gst-settings-to-sync-from-the-gst-portal).
:::

::: details Not synced yet: … Use Sync to fetch it from the GST Portal.
**Fix:** click **Sync**, then **Export to Excel** again. See [Fix GST returns errors](../gst-reports/troubleshooting#not-synced-yet-use-sync-to-fetch-it-from-the-gst-portal).
:::

For other messages, see [Fix GST returns errors](../gst-reports/troubleshooting).
