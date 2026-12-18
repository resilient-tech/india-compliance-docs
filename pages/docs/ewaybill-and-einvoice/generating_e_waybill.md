---

description: Generate an e-Waybill from ERPNext with India Compliance. Update its vehicle or transporter, extend, print or cancel it, generate e-Waybills in bulk or with a JSON file, and cover goods sent for job work.

og_title : Generate an e-Waybill - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/generating_e_waybill

changes:
  - v: 16
    text: e-Waybill for Subcontracting Inward and for Asset Movement.

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Generate an e-Waybill - India Compliance Documentation"
    description: "Generate an e-Waybill from ERPNext with India Compliance. Update its vehicle or transporter, extend, print or cancel it, generate e-Waybills in bulk or with a JSON file, and cover goods sent for job work."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/ewaybill-and-einvoice/generating_e_waybill"
---

# Generate an e-Waybill {#e-waybill}

India Compliance gets the <Term>e-Waybill</Term> for your goods from the [e-Waybill portal](https://ewaybillgst.gov.in/). If you are not sure that you need one, see [When an e-Waybill is due](./gst_settings#when-an-e-waybill-is-due).

## Before you begin {#prerequisites}

- [Connect to the portals and choose your documents](./gst_settings) for e-Waybills.

If you do not have API access, [use a JSON file](#e-waybill-json-genration).

## Generate it when you submit {#e-waybill-generation-using-api}

![Sales Invoice for 300 m of cotton to Bengaluru with a vehicle, submitted, then its e-Waybill number](./assets/generating_e_waybill.webm "Aarav Textiles Pvt Ltd sells 300 m of cotton fabric to Rangoli Apparels Pvt Ltd for ₹58,275. An e-Waybill is due.")

1. On the **More Info** tab of the Sales Invoice, open **Transporter Info**. For road, enter the **Vehicle No**. In **Distance (in km)**, enter the distance, or 0 to let the e-Waybill portal find it.

   ![Transporter Info on the More Info tab with the Vehicle No and the distance entered](./assets/generating_e_waybill_transport.png)

2. Submit the invoice. If an e-Waybill is due, India Compliance gets it. Its number shows in **e-Waybill No.** on the **Details** tab.

## Generate it from the menu {#supported-doctypes-to-generate-e-waybill}

If the Sales Invoice has no e-Waybill after you submit it, generate the e-Waybill from the menu. Do the same for every other document: a Purchase Invoice, Delivery Note, Purchase Receipt, Stock Entry, Subcontracting Receipt or Asset Movement (version 16 onwards).

1. Open the submitted document and click **e-Waybill > Generate**.

   ![e-Waybill menu of a Sales Invoice that has no e-Waybill, with Generate at the top](./assets/generating_e_waybill_menu.png)

2. In **Part A**, enter the **GST Transporter ID** if a transporter moves the goods.
3. In **Distance (in km)**, enter the distance, or 0. If you enter 0, the e-Waybill portal finds the distance between the 2 PIN codes, and India Compliance saves it in the document.
4. In **Part B**, select the **Mode Of Transport**. For road, enter the **Vehicle No**. For rail or air, enter the **Transport Receipt No**. For a ship, enter both.
5. Click **Generate**.

![Generate e-Waybill dialog with Part A and Part B complete](./assets/generating_e_waybill_dialog.png)

If the button says **Generate (Part A)**, the details in Part B are not complete. With a **GST Transporter ID**, you can generate Part A now and [update the vehicle](#update-vehicle-information) later.

## Update, extend or print an e-Waybill {#change-an-e-waybill}

These actions are in the **e-Waybill** menu of the document. You need API access for them.

![e-Waybill menu of a Sales Invoice that has an e-Waybill](./assets/e_waybill_menu_menu.png)

When you update or extend an e-Waybill, keep **Update e-Waybill Print/Data** ticked to get the new details from the portal. If **Attach e-Waybill Print After Generation** is on in **GST Settings**, a new PDF then replaces the old one.

### Update the transporter {#update-transporter-details}

If another transporter moves the goods, update the e-Waybill before it expires.

1. Click **e-Waybill > Update Transporter**.
2. Select the **Transporter**, or enter the **GST Transporter ID**.
3. Click **Update**.

![Update Transporter dialog with Sahyog Roadlines Pvt Ltd and its GST Transporter ID](./assets/e_waybill_menu_transporter.png)

### Update the vehicle {#update-vehicle-information}

If the vehicle changes, or if the e-Waybill has only Part A, update the vehicle before the e-Waybill expires.

1. Click **e-Waybill > Update Vehicle Info**.
2. Enter the **Place of Change**, its **State** and the new **Vehicle No**. Then select the **Reason**.
3. Click **Update**.

![Update Vehicle Information dialog with the new vehicle at Pune and the reason Due to Break Down](./assets/e_waybill_menu_vehicle.png)

### Extend the validity {#extend-e-waybill-validity}

You can extend an e-Waybill from 8 hours before it expires until 8 hours after it expires.

1. Click **e-Waybill > Extend Validity**.
2. Enter the **Remaining Distance (in km)** and the place where the goods are now.
3. Select the **Reason** and click **Extend**.

![Extend Validity dialog with 70 km remaining and the goods at Tumakuru](./assets/e_waybill_menu_extend.png)

If it is too early to extend the e-Waybill, click **Schedule** in place of **Extend**. India Compliance then extends the e-Waybill after it expires.

If the e-Waybill has the **GST Transporter ID** of another company, you cannot extend it. The transporter must extend it.

### Print or attach the e-Waybill {#print-e-waybill}

- To print it, click **e-Waybill > Print**. If the latest details are not in ERPNext, India Compliance gets them from the portal first.
- To attach its PDF to the document, click **e-Waybill > Attach**. The new PDF replaces the old one.

There are 2 print formats. **e-Waybill Detailed** also shows each item and the taxes. The PDF has the default print format of the **e-Waybill Log**. To change it, set another print format as the default.

<div style="display: flex; gap:5px;">
  <div width="50%" style="text-align:center; margin:5px;">
    <img src="./assets/e_waybill_menu_print.png" alt="e-Waybill print format with the QR code, Part A and Part B"  style="border-radius:8px; height:100%;">
    <strong>e-Waybill</strong>
  </div>
  <div width="50%" style="text-align:center; margin:5px;">
    <img src="./assets/e_waybill_menu_print_detailed.png" alt="e-Waybill Detailed print format with the addresses, each item and its tax rate"  style="border-radius:8px; height:100%;">
    <strong>e-Waybill Detailed</strong>
  </div>
</div>

## Cancel an e-Waybill {#cancel-e-waybill}

::: warning
You can cancel an e-Waybill within 24 hours of generating it.
<small>Source: [Rule 138 of the CGST Rules, CBIC](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter16/rule138_v1.00.html)</small>
:::

1. Click **e-Waybill > Cancel**.
2. Select the **Reason**. If you select **Others**, enter a **Remark** too.
3. Click **Cancel**. India Compliance cancels the e-Waybill on the portal, and deletes its PDF from the document.

![Cancel e-Waybill dialog with the reason Order Cancelled](./assets/e_waybill_menu_cancel.png)

If you do not have API access, cancel the e-Waybill on the e-Waybill portal. Then click **e-Waybill > Mark as Cancelled** to record it.

## See the history of an e-Waybill {#e-waybill-logs}

Open the **e-Waybill Log**. India Compliance creates one for each e-Waybill, with its validity and its cancellation.

![e-Waybill Log with the validity and the cancellation of an e-Waybill](./assets/e_waybill_menu_log.png)

Each later change is a comment on the log.

![Comment on an e-Waybill Log with the old and the new vehicle](./assets/e_waybill_menu_log_comment.png)

## Generate e-Waybills in bulk {#bulk-e-waybill-generation}

If you have API access, generate the e-Waybills of many Sales Invoices together:

1. In the **Sales Invoice** list, select the submitted invoices.
2. If the transport details are missing, click **Actions > Bulk Update Transporter Detail**. Enter the details and click **Update Invoices**.
3. Click **Actions > Enqueue Bulk e-Waybill Generation**. India Compliance generates the e-Waybills in the background.

![3 Sales Invoices selected, with the e-Waybill actions in the Actions menu](./assets/generating_e_waybill_bulk.png)

## Generate e-Waybills with a JSON file {#e-waybill-json-genration}

If you do not have API access, generate the e-Waybills on the e-Waybill portal yourself.

1. Open the submitted document and click **e-Waybill > Generate**.
2. Enter the transport details, as in [steps 2 to 4](#supported-doctypes-to-generate-e-waybill). Then click **Download JSON**.
3. Log in to the [e-Waybill portal](https://ewaybillgst.gov.in/) and open **e-Waybill > Generate Bulk**.
4. Choose the JSON file and click **Upload**. Then click **Generate**.
5. In ERPNext, open the document and click **e-Waybill > Mark as Generated**. Enter the number, the date and the validity of the e-Waybill, then click **Update**.

   ![Update e-Waybill Details dialog with the number, the date and the validity](./assets/generating_e_waybill_mark_generated.png)

To download 1 JSON file for many Sales Invoices:

1. In the **Sales Invoice** list, select the submitted invoices.
2. If the transport details are missing, click **Actions > Bulk Update Transporter Detail**. Enter the details and click **Update Invoices**.
3. Click **Actions > Generate e-Waybill JSON**. India Compliance puts the transport details of each invoice in the file.

If the document has no **e-Waybill** menu, **Enable API Features** is off in **GST Settings**. You can turn it on only if your site has API access. Until then, download the JSON file from the **Sales Invoice** list.

## e-Waybill for job work {#e-waybill-for-subcontracting-inward}

In job work, the goods move on a delivery challan, without a tax invoice. In ERPNext, the delivery challan is a **Stock Entry**. You can generate an e-Waybill from it when you send goods for job work, and when you are the job worker.

First, tick **Enable e-Waybill Generation for Subcontracting and Material Transfer** in [GST Settings](./gst_settings#e-waybill-settings).

1. Create the Stock Entry with the purpose for your case:

   | Who you are | What you move | Purpose of the Stock Entry |
   | --- | --- | --- |
   | The company that sends the goods | Raw materials, to your subcontractor | **Send to Subcontractor** |
   | The job worker | Finished goods, back to your customer | **Subcontracting Delivery**, version 16 onwards |
   | The job worker | Raw materials that you did not use, back to your customer | **Return Raw Material to Customer**, version 16 onwards |

   If you are the job worker, create the Stock Entry from the **Subcontracting Inward Order**. India Compliance copies the **Bill From** address (your company) and the **Bill To** address (your customer) from the order. You can change them.

2. Submit the Stock Entry.
3. [Generate the e-Waybill from the menu](#supported-doctypes-to-generate-e-waybill). India Compliance sets the **Document Type** to **Delivery Challan**, and it sets the **Sub Supply Type** from the purpose. For a job worker, this is **Others** with the description "Job Work Delivery" or "Return Raw Material".

### Value of the materials from your customer {#value-of-customer-provided-materials}

The raw materials from your customer are not in your stock value. But the delivery challan and the e-Waybill must show their value.
<small>Source: [Rule 55 of the CGST Rules, CBIC](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule55_v1.00.html)</small>

India Compliance calculates this value from the materials that you received against the **Subcontracting Inward Order**. It shows the value in **Additional Taxable Value** on the item of the Stock Entry, and adds it to the taxable value. You do not enter it yourself.

## e-Waybill for an asset movement {#e-waybill-for-asset-movement}

Version 16 onwards, you can generate an e-Waybill from an Asset Movement. Use it when you move a machine or other asset to another place, with no sale.

First, tick **Enable e-Waybill Generation from Asset Movement** in [GST Settings](./gst_settings#e-waybill-settings). You need API access for it, even to download a JSON file.

![Asset Movement of a rapier loom to the weaving unit, then its e-Waybill number](./assets/e_waybill_asset_movement.webm "Aarav Textiles moves a rapier loom from its mill in Pandesara to its weaving unit in Sachin. Both are in Surat, with the same GSTIN.")

1. Create the Asset Movement, with the assets and their locations. India Compliance takes the value of each asset after depreciation. The e-Waybill shows this value.

   ![Asset Movement from Pandesara Mill to Sachin Weaving Unit, with no taxes and a Grand Total of ₹6,50,000](./assets/e_waybill_asset_movement_stills_value.png)

   ::: example
   Aarav Textiles bought the rapier loom for ₹6,50,000 in November 2026. No depreciation is booked on it yet, so its value on the e-Waybill is ₹6,50,000.
   :::

2. On the **E-Waybill Info** tab, India Compliance fills in your company address in **Bill From (Company)**. In **Bill To**, select the address that gets the asset.

   ![E-Waybill Info tab with Bill From at the Pandesara mill and Bill To at the weaving unit, both with GSTIN 24AANCA0000J1Z8](./assets/e_waybill_asset_movement_stills_addresses.png)

   If the purpose is **Receipt**, the asset comes to you. India Compliance then fills in **Bill To (Company)**. Select the sender in **Bill From**.

   If the asset goes to another GSTIN, select the GST template in **Taxes and Charges Template** on the **Details** tab, as on a sale.

3. Submit the Asset Movement. India Compliance does not generate the e-Waybill on submit.
4. [Generate the e-Waybill from the menu](#supported-doctypes-to-generate-e-waybill). In **Sub Supply Type**, select why the asset moves. If both addresses have the same GSTIN, you can select **For Own Use**.

   ![Generate e-Waybill dialog for the Asset Movement with Delivery Challan and For Own Use](./assets/e_waybill_asset_movement_stills_dialog.png)

## If something goes wrong

::: details The e-Waybill portal does not find the distance
**Why:** the portal does not have the distance between the 2 PIN codes.

**Fix:** generate the e-Waybill again, and enter your own estimate in **Distance (in km)**. See [Fix e-Invoice and e-Waybill errors](./troubleshooting#the-e-waybill-portal-does-not-find-the-distance).
:::

For any other message, see [Fix e-Invoice and e-Waybill errors](./troubleshooting).
