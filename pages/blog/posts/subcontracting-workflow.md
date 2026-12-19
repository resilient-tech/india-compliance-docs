---
date: 2024-09-25
title: Subcontracting workflow in ERPNext with India Compliance
authors: [ninad-parikh]
updated: 2026-12-19
description: Follow the subcontracting documents in ERPNext from Purchase Order to Subcontracting Receipt, and report job work in ITC-04.
topics: [subcontracting]
related_docs:
  - /docs/configuration/job_work
  - /docs/gst-reports/miscellaneous_reports#gst-job-work-stock-movement-report
---

The [ERPNext subcontracting guide](https://docs.erpnext.com/docs/user/manual/en/subcontracting) explains the complete process.

This post explains the documents in the subcontracting process and shows several scenarios. It also shows how India Compliance reports them.

## What is subcontracting?

Subcontracting, or job work, means that you send raw materials or semi-finished goods to an outside vendor for further processing or assembly. This lets you focus on your core work. It also uses outside skills, can lower production costs and makes it easier to scale.

## ITC-04 reporting for subcontracting

The principal files Form GST ITC-04 every half-year if its turnover in the last financial year was more than ₹5 crore, and once a year if it was ₹5 crore or less. See [Job work and ITC-04](/docs/configuration/job_work) for the due dates. The return must include the details of the challans for goods that are:

- sent to a job worker,
- received from a job worker, or
- sent from one job worker to another.

### Details to enter in ITC-04

- **Goods sent to job worker (Table-4)**

Enter details such as the GSTIN, the challan number and the tax rates. All of these details are in the challans.

For example, a furniture maker, XYZ, sends 50 unfinished wooden chairs to Subcontractor-A to stain and finish. Both are in Gujarat, so the challan shows central tax and state tax at 9% each. Table-4 of the ITC-04 of XYZ has this row:

<div class="blog-table">
<table>
<thead>
<tr><th>Column</th><th>Heading on the form</th><th>Entry</th></tr>
</thead>
<tbody>
<tr><td>1</td><td>GSTIN / State in case of unregistered job worker</td><td>24AAKFS0000P1ZB</td></tr>
<tr><td>2</td><td>Challan No.</td><td>MAT-STE-2024-00012</td></tr>
<tr><td>3</td><td>Challan date</td><td>5 Aug 2024</td></tr>
<tr><td>4</td><td>Description of goods</td><td>Unfinished wooden chair</td></tr>
<tr><td>5</td><td>UQC</td><td>NOS</td></tr>
<tr><td>6</td><td>Quantity</td><td>50</td></tr>
<tr><td>7</td><td>Taxable value</td><td>₹1,50,000</td></tr>
<tr><td>8</td><td>Type of goods (Inputs/capital goods)</td><td>Inputs</td></tr>
<tr><td>9</td><td>Rate of tax (%): Central tax</td><td>9</td></tr>
<tr><td>10</td><td>Rate of tax (%): State/UT tax</td><td>9</td></tr>
<tr><td>11</td><td>Rate of tax (%): Integrated tax</td><td>0</td></tr>
<tr><td>12</td><td>Rate of tax (%): Cess</td><td>0</td></tr>
</tbody>
</table>
</div>

- **Goods received back from the job worker (Table-5)**

Table-5 has 3 parts:

- **5A:** the goods come back from the job worker that you sent them to.
- **5B:** the goods come back from another job worker. For example, the first job worker sends them to a second job worker, and the second job worker sends them back to you.
- **5C:** you sell the goods directly from the premises of the job worker. Enter your invoice in place of the challan of the job worker.

Each part links the goods to the original challan, and gives the nature of the job work and any losses and wastes. If the job worker issues a new challan for the goods, also enter its number and date.

When Subcontractor-A sends the 50 chairs back, Table-5A has this row:

<div class="blog-table">
<table>
<thead>
<tr><th>Column</th><th>Heading on the form</th><th>Entry</th></tr>
</thead>
<tbody>
<tr><td>1</td><td>GSTIN / State of job worker if unregistered</td><td>24AAKFS0000P1ZB</td></tr>
<tr><td>2</td><td>Challan No. issued by job worker under which goods have been received back</td><td>SA/JW/031</td></tr>
<tr><td>3</td><td>Date of challan issued by job worker under which goods have been received back</td><td>28 Aug 2024</td></tr>
<tr><td>4</td><td>Description of goods</td><td>Stained wooden chair</td></tr>
<tr><td>5</td><td>UQC</td><td>NOS</td></tr>
<tr><td>6</td><td>Quantity</td><td>50</td></tr>
<tr><td>7</td><td>Original challan No. under which goods have been sent for job work</td><td>MAT-STE-2024-00012</td></tr>
<tr><td>8</td><td>Original challan date under which goods have been sent for job work</td><td>5 Aug 2024</td></tr>
<tr><td>9</td><td>Nature of job work done by job worker</td><td>Staining and finishing</td></tr>
<tr><td>10</td><td>Losses &amp; wastes: UQC</td><td>NOS</td></tr>
<tr><td>11</td><td>Losses &amp; wastes: Quantity</td><td>0</td></tr>
</tbody>
</table>
</div>

To see how ERPNext reports ITC-04 with India Compliance, read the [GST Job Work Stock Movement report](/docs/gst-reports/miscellaneous_reports#gst-job-work-stock-movement-report).

## Subcontracting workflow

### Items

- **Service Item:** records and charges the cost of the service in the job work. It shows the labour or services of the job worker.

- **Raw Materials/Capital Goods:** In subcontracting, raw materials are items that you give to a subcontractor to process into a semi-finished or finished product. Capital goods are tangible assets that a company uses to produce goods and services, such as buildings, machinery, equipment, vehicles and tools.

- **Finished Item:** the final product that the job work produces.

### Bill of Material

A Bill of Materials (BOM) lists all the raw materials, components and parts that you need to make a product, with the exact quantity of each. It is the plan for production. It keeps material planning and assembly accurate and consistent.

For example, you manufacture a pen. The processed pen is the item of the BOM. The nib, the plastic and the ink are its sub-items.

### Purchase Order

In the subcontracting workflow, the Purchase Order records the service that you receive from the job worker for the job work. It tracks the subcontracted services and is the formal record of the transaction.

### Subcontracting Order

A Subcontracting Order lists the finished goods that the subcontractor must produce after the job work. It shows what you get from the subcontracting and the specifications of the raw materials used.

### Stock Entry

A Stock Entry records the transfer of goods from your warehouse to the supplier. It keeps stock levels accurate during the process.

### Subcontracting Receipt

Use a Subcontracting Receipt to receive items from your supplier. In **Supplier Warehouse**, select the warehouse that supplies the raw materials. In **Accepted Warehouse**, select the warehouse that receives the finished goods. The receipt works as a backflush for subcontracting. It adjusts the stock of both the raw materials and the finished products automatically.

In **References**, link the receipt with the **Stock Entries** and the **Subcontracting Returns**. This records all the information that ITC-04 reporting needs.

To enable e-Waybill generation for subcontracting in ERPNext with India Compliance, read the [e-Waybill settings](/docs/ewaybill-and-einvoice/gst_settings#e-waybill-settings).

## Subcontracting scenarios

### Resend the finished good for rework

If the finished goods come back from the supplier and need rework, send them back to the supplier. In ERPNext, use Subcontract Returns to document and track the items that you return to the subcontractor for changes.

- From the **Subcontracting Receipt**, generate **Subcontract Returns** for the finished goods that you send to the supplier.
  ITC-04 reporting includes this transaction in Table-4.

![Subcontract Return in the Create menu of a submitted Subcontracting Receipt](../assets/subcontracting_workflow_subcontract_return.png)

- If you also need to send raw materials back to the supplier with the finished goods, create a stock entry return from the subcontracting order.
- On the **Additional Costs** tab of the stock entry return, in **References**, link the stock entry that it returns. ITC-04 reporting uses this link as the Original Challan Reference in Table-4.

![Original Document References of a stock entry return, linked to the stock entry it returns](../assets/subcontracting_workflow_stock_entry_references.png)

- Receive the returned goods through the subcontracting receipt. This completes the cycle.
- In **References** on the **Other Info** tab, link the stock entries and subcontracting returns of the subcontracting receipt.
  ITC-04 reporting includes this transaction in Table-5.

![Original Document References of a Subcontracting Receipt, linked to the subcontract return and the stock entry](../assets/subcontracting_workflow_receipt_references.png)

### Multilevel subcontracting process

In multilevel subcontracting, several subcontractors work on one final product. A primary subcontractor can give some tasks to secondary subcontractors. This makes a layered supply chain.

For example, a furniture manufacturer, **XYZ (Warehouse-X)**, makes unfinished wooden chairs in-house. It then outsources the further processing. **Subcontractor-A (Warehouse-A)** stains and finishes the chairs. **Subcontractor-B (Warehouse-B)** assembles the cushions.

In ERPNext, the multilevel process has these stages:

- **Initial Subcontracting:** Company XYZ creates a Purchase Order and a Subcontracting Order for **Subcontractor-A**. A stock entry transfers the raw materials from **Warehouse-X** to **Warehouse-A**.
  ITC-04 reporting includes this transaction in Table-4.

- **Completion by Subcontractor-A:** When the job work is complete, Subcontractor-A creates a Subcontracting Receipt for **Warehouse-A** to **Warehouse-A**. This receives the first part of the finished goods.
  ITC-04 reporting includes this transaction in Table-5A.

- **Further Subcontracting:** Subcontractor-A creates a Purchase Order and a Subcontracting Order for subcontracting by **Subcontractor-B**. A stock entry transfers the goods from **Warehouse-A** to **Warehouse-B**.
  India Compliance does not report this move. If you must report it, add the challan on the GST Portal yourself.

- **Completion by Subcontractor-B:** When Subcontractor-B completes the work, **Company XYZ** creates a Subcontracting Receipt. It receives the goods from **Warehouse-B** to **Warehouse-X**.
  India Compliance reports this transaction in Table-5A. On the GST Portal, it belongs in 5B, because the goods come back from a job worker that you did not send them to. Move it to 5B before you file.

This completes the multilevel subcontracting workflow in ERPNext.

### Excess raw materials return

If the job worker does not use all the raw materials that you sent, the job worker must return the rest. In ERPNext, use Stock Entry Returns for this.

- The first steps for sending goods to the subcontractor stay the same.

- Create a Stock Entry Return to receive the unused raw materials. Under **References**, link it to the original stock entry. ITC-04 reporting uses that stock entry as the original challan in Table-5.

- Receive the finished goods through the Subcontracting Receipt. This completes the cycle. ITC-04 reporting includes this transaction in Table-5.

::: info
The principal manufacturer has a time limit to receive the goods:

- Capital Goods: 3 years from the effective date.
- Input Goods: 1 year from the effective date.

If the goods do not come back within this period, the law treats them as a supply from the effective date. The principal manufacturer must pay tax on this deemed supply. The law treats the issued challan as an invoice for the supply.
:::
