---
description: Send goods to a job worker from ERPNext with India Compliance, get them back with the original challan, and file Form GST ITC-04 from the GST Job Work Stock Movement report.

og_title : Job work and ITC-04 - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/job_work

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Job work and ITC-04 - India Compliance Documentation"
    description: "Send goods to a job worker from ERPNext with India Compliance, get them back with the original challan, and file Form GST ITC-04 from the GST Job Work Stock Movement report."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/job_work"
---

# Job work and ITC-04

India Compliance adds GST details to the challans of your job work. It links the goods that come back to the challan that sent them. Then it makes the ITC-04 file for the GST Portal.

You pay no GST on the goods that you send for job work, but you report them in ITC-04:

| Your turnover in the last financial year | File ITC-04 | Due date |
| --- | --- | --- |
| More than ₹5 crore | Every half-year | 25 Oct for April to September, 25 Apr for October to March |
| ₹5 crore or less | Once a year | 25 Apr |

<small>Source: [Form GST ITC-04 FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/inputtaxcredit/FAQs_itc04.htm)</small>

![A Subcontracting Receipt linked to its original challan, then the same receipt in the ITC-04 report and its export](./assets/job_work.webm "The example on this page: Aarav Textiles sends grey cotton fabric to Shreeji Dyeing Works in Surat, and gets it back dyed.")

## Before you begin

- [Set up e-Waybill](../ewaybill-and-einvoice/gst_settings), and tick **Enable e-Waybill Generation for Subcontracting and Material Transfer** in its documents. Without it, the challans have no GST.
- Set up the job work in ERPNext: the finished item, its BOM and a Subcontracting Order. If this is new to you, read [the subcontracting workflow](/blog/posts/subcontracting-workflow).

## Send goods, get them back and file ITC-04

:::: steps

### Send the materials to the job worker

On the submitted Subcontracting Order, click **Transfer > Material to Supplier**. ERPNext creates a Stock Entry, the challan for the goods. India Compliance fills in your GSTIN and the GSTIN of the job worker from the order.

In **Taxes and Charges Template**, select the GST template for the state of the job worker. India Compliance calculates the **Estimated Taxes** at the GST rate of each item. Then submit the Stock Entry.

ITC-04 shows the GST rate of each item, so the challan needs the template. You do not pay this GST.

::: example
On 6 Aug 2026, Aarav Textiles sends 1,000 m of grey cotton fabric at ₹90 to Shreeji Dyeing Works, in Surat. The challan is for ₹90,000, with CGST of ₹2,250 and SGST of ₹2,250 at 5%.

![Taxes section of the Stock Entry with Output GST In-state selected, CGST and SGST of ₹2,250 each, and a Grand Total of ₹94,500](./assets/job_work_stills_challan.png)
:::

If the goods are worth more than ₹50,000, generate an [e-Waybill for job work](../ewaybill-and-einvoice/generating_e_waybill#e-waybill-for-subcontracting-inward) from the Stock Entry.

### Receive the finished goods

On the Subcontracting Order, click **Create > Subcontracting Receipt**. In **Job Worker Delivery Note**, enter the number of the challan that came with the goods.

On the **Other Info** tab, click **Fetch Original Document Reference**. India Compliance adds the Stock Entry that sent the materials to **Original Document References**. ITC-04 needs this link to show which challan the goods came back on. Then submit the receipt.

::: example
On 20 Aug 2026, the 1,000 m come back dyed, with challan SDW/0214 from Shreeji Dyeing Works.

![Original Document References of the Subcontracting Receipt with the Stock Entry of 6 Aug 2026](./assets/job_work_stills_references.png)
:::

### Check the ITC-04 report

Open **GST Job Work Stock Movement**. It opens on the last half-year. If you file once a year, set **From Date** and **To Date** to the financial year. Select your **Company GSTIN**.

Select each list in **Invoice Category**, and compare it with your challans. **Sent for Job Work (Table 4)** has the goods that you sent. **Received back from Job Worker (Table 5A)** has the goods that came back.

![Sent for Job Work (Table 4) with the Stock Entry of 6 Aug 2026 for 1,000 m of Grey Cotton Fabric, a taxable value of ₹90,000 and CGST and SGST of ₹2,250 each](./assets/job_work_stills_table_4.png)

![Received back from Job Worker (Table 5A) with challan SDW/0214 for 1,000 m of Dyed Cotton Fabric against the original challan of 6 Aug 2026](./assets/job_work_stills_table_5a.png)

### Upload the file on the GST Portal

Click **Export JSON**. The file has both lists. On the GST Portal, open **Services > Returns > ITC Forms**. In **ITC-04**, select the period and upload the file with **Prepare Offline**. Then file the form.

::::

::: check
The GST Portal shows the challan of 6 Aug 2026 in Table 4 and challan SDW/0214 in Table 5A.
:::

## If goods come back without processing {#return-of-components}

On the Subcontracting Order, click **Create > Return of Components**. On the Stock Entry, click **Fetch Original Document Reference**, then submit it. ITC-04 shows these goods in Table 5A.

## If you send finished goods back for rework {#rework}

On the Subcontracting Receipt, click **Create > Subcontract Return**. ITC-04 shows the goods that you send back in Table 4. When they come back, receive them on a new Subcontracting Receipt, and fetch its original challans too.

## If something goes wrong

::: details Some entries are skipped in Table 5A because Original Challan No is missing.
**Why:** a Subcontracting Receipt has no **Original Document References**.

**Fix:** cancel the receipt and amend it. Click **Fetch Original Document Reference**, then submit it. Then export the file again.
:::

::: details Please Select Original Document Reference for ITC-04 Reporting
**Why:** the Stock Entry or the Subcontracting Receipt has no link to the challan that sent the goods.

**Fix:** click **Fetch Original Document Reference**. If no row comes, add the Stock Entry that sent the goods in **Original Document References**.
:::

::: details Date range does not belong to any Quarterly, Half Yearly or Annual Returns.
**Why:** **From Date** and **To Date** are not a full half-year or a full financial year.

**Fix:** set the dates to 1 Apr and 30 Sep, to 1 Oct and 31 Mar, or to the full financial year.
:::
