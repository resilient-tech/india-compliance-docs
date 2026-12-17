---
description: Download GSTR-2A or GSTR-2B from the GST Portal and export it to Excel in ERPNext with India Compliance, one month or a whole year, in the layout of the GST Portal.

og_title : Export GSTR-2A or GSTR-2B to Excel - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/purchase-reconciliation/gst_return_export

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Export GSTR-2A or GSTR-2B to Excel - India Compliance Documentation"
    description: "Download GSTR-2A or GSTR-2B from the GST Portal and export it to Excel in ERPNext with India Compliance, one month or a whole year, in the layout of the GST Portal."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/purchase-reconciliation/gst_return_export"
---

# Export GSTR-2A or GSTR-2B to Excel

India Compliance downloads your <Term>GSTR-2A</Term> or <Term>GSTR-2B</Term> from the GST Portal, and makes an Excel file in the layout of the GST Portal. You can export one month, or many months together. Use it to send the return to your auditor, or to read it outside ERPNext.

![GST Return Export with GSTR-2B for September 2026, its summary, then Export to Excel](./assets/gst_return_export.webm "The example on this page: Resilient Tech exports its GSTR-2B of September 2026.")

## Before you begin

- Complete the [GST Returns API setup](./purchase_reconciliation_setup).

## Export the return

:::: steps

### Select the return and the months

Open **GST Return Export** from the search bar. Select the **Company GSTIN** and the **GST Return**. Then select the **From Month** and the **To Month**.

### Sync the months

If a month shows **Not synced**, click **Sync**. Tick the months, and India Compliance downloads them from the GST Portal. Then the summary shows each section of the return, with its documents and taxes. For GSTR-2B, it also shows the ITC that is available, not available and reversed.

::: example
Resilient Tech exports its GSTR-2B of September 2026. The [Purchase Reconciliation Tool](./reconciling_purchase) downloaded it already, so it is synced. It has 4 B2B invoices worth ₹1,10,000, with ITC of ₹19,800: IGST ₹10,800, CGST ₹4,500 and SGST ₹4,500.

![Summary of the GSTR-2B of September 2026 with ITC Available of ₹19,800 and 4 B2B documents worth ₹1,10,000](./assets/gst_return_export_summary.png)
:::

### Export to Excel

Click **Export to Excel**. If you selected more than one month, select how to split them in **One file**: **Monthly**, **Quarterly**, **Half Yearly**, **Yearly** or **All**. Many files come in a zip file. A file never has months from 2 financial years.

India Compliance makes the file in the background, and the download starts when it is ready.

::::

::: check
The Excel file has a sheet for each section of the return, such as **B2B**, **B2B-CDNR**, **ISD** and **IMPG**. For GSTR-2B, it also has the ITC summary sheets of the GST Portal.
:::

## If something goes wrong

::: details Enable the GST API in GST Settings to sync from the GST Portal.
**Why:** **Enable API Features** is off in **GST Settings**, so India Compliance cannot download the return.

**Fix:** complete the [GST Returns API setup](./purchase_reconciliation_setup).
:::
