---
description: Bill an export or a sale to an SEZ unit in ERPNext with India Compliance, under an LUT or with IGST. Add the LUT number and the shipping bill, and see where each sale goes in the e-Invoice, GSTR-1 and GSTR-3B.

og_title : Export or sell to an SEZ unit - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/exports_and_sez

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Export or sell to an SEZ unit - India Compliance Documentation"
    description: "Bill an export or a sale to an SEZ unit in ERPNext with India Compliance, under an LUT or with IGST. Add the LUT number and the shipping bill, and see where each sale goes in the e-Invoice, GSTR-1 and GSTR-3B."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/exports_and_sez"
---

# Export or sell to an SEZ unit

An export and a sale to a unit in a Special Economic Zone (SEZ) are zero-rated. You sell under an <Term>LUT</Term> with no IGST, or you pay IGST and claim a refund of it. India Compliance adds IGST only if you pay it, and puts each sale in its section of <Term k="gstr-1">GSTR-1</Term> and <Term k="gstr-3b">GSTR-3B</Term>.
<small>Source: [Zero rating of supplies, GST Council](https://www.gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/Zero%20ratings%20of%20suplies.pdf)</small>

![Invoice to Harbourline Logistics Ltd in London, in GBP at ₹120 to the pound, submitted under LUT with no GST: £500, or ₹60,000](./assets/exports_and_sez.webm "The example on this page: in February 2026, Resilient Tech, in Gujarat, bills Harbourline Logistics Ltd, in London, £500 for annual support.")

## Before you begin

- Tick **Enable SEZ / Overseas Transactions** in [GST Settings](./gst_setup#general-settings).
- Add the customer [with its address](./gst_setup#customers-and-suppliers). For a customer abroad, select **Overseas** in **GST Category**.
- To sell with no IGST, [file an LUT on the GST Portal](https://tutorial.gst.gov.in/userguide/refund/Furnishing_of_Letter_of_Undertaking_for_Export_of_Goods_or_Services.htm) for the financial year, before the first sale.

## Export services under LUT {#export-under-lut}

::: steps

### Make the invoice

On a new **Sales Invoice**, select the **Customer** and add the items, in the currency of the customer. India Compliance adds no GST.

![Sales Invoice to Harbourline Logistics Ltd in GBP at an exchange rate of 120, with Annual Support at £500](./assets/exports_and_sez_items.png)

### Check the GST details

On the **Address & Contact** tab, India Compliance sets the **GST Category** to **Overseas** and the **Place of Supply** to **96-Other Countries**, from the address of the customer. Then click **Save**, and click **Submit**.

![Address & Contact tab with the GST Category Overseas and the Place of Supply 96-Other Countries](./assets/exports_and_sez_customer.png)

:::

::: check
The invoice to Harbourline Logistics Ltd has no GST. Its total is £500, or ₹60,000.
:::

## Export with payment of IGST {#export-with-igst}

If you pay IGST and claim a refund of it, tick **Is Export With Payment of GST** on the **Details** tab. India Compliance then selects the **Output GST Out-state** template and adds IGST.

![Is Export With Payment of GST ticked on an invoice in GBP to Harbourline Logistics Ltd](./assets/exports_and_sez_stills_igst.png)

::: example
On the invoice to Harbourline Logistics Ltd, IGST at 18% on £500 is £90, or ₹10,800 at ₹120 to the pound. The total is £590.
:::

## Print your LUT number {#lut-number}

The **GST Tax Invoice** print format can print the ARN of your LUT next to your GSTIN.

1. Open your company, then open the **Print Options** tab.
2. In **Registration Details**, add a row. Select **LUT No.** in **Print Label**. Enter the ARN of your LUT in **Print Value**.
3. Click **Save**.

![Registration Details on the Print Options tab of Resilient Tech, with LUT No. and its ARN](./assets/exports_and_sez_stills_lut.png)

An LUT is for 1 financial year. When you file the LUT for the next year, change the number.
<small>Source: [Letter of Undertaking FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/refund/Furnishing_of_Letter_of_Undertaking_for_Export_of_Goods_or_Services.htm)</small>

## Export goods {#export-goods}

[Make the invoice](#export-under-lut) as for services. Then add the details of the shipping bill:

1. Open the **More Info** tab. Under **GST Details**, select the **Port Code** of the port where the goods leave India.
2. Enter the **Shipping Bill Number** and the **Shipping Bill Date**.

![GST Details with the Port Code INHZA1, the Shipping Bill Number 4718263 and the Shipping Bill Date 13-02-2026](./assets/exports_and_sez_goods_shipping_bill.png "Aarav Textiles Pvt Ltd, in Surat, exports 2,000 m of cotton poplin to Qasr Linen Trading LLC in Dubai. The goods leave from Hazira.")

India Compliance sends these details in GSTR-1, and in the e-Invoice if you add them before you submit. If you get the shipping bill later, add it on the submitted invoice and click **Update**. India Compliance then sends the invoice again when you upload GSTR-1.

You can add it until you file the GSTR-1 of the month of the invoice. After that, add it on the GST Portal, in the amendment section of the GSTR-1 of the month when you get it.
<small>Source: [Form GSTR-1 FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/GSTR_1.htm)</small>

If you move the goods to the port with an [e-Waybill](../ewaybill-and-einvoice/generating_e_waybill), select the address of the port in **Origin Port / Border Checkpost Address Name**, on the **Address & Contact** tab. India Compliance then sends the port as the ship-to address of the e-Waybill.

## Sell to an SEZ unit {#sez}

A sale to an SEZ unit is an inter-State sale, even if the unit is in your state. So it gets IGST, never CGST and SGST.
<small>Source: [Exports FAQs, GST Council](https://gstcouncil.gov.in/sites/default/files/2024-02/sectoral-booklets-export.pdf)</small>

1. On the customer, select **SEZ** in **GST Category**. Do the same on its address. If India Compliance gets the details of the GSTIN from the GST Portal, it selects **SEZ** for you.

   ![Address of Tarangini Analytics Pvt Ltd in GIFT City, Gandhinagar, with its GSTIN and the GST Category SEZ](./assets/exports_and_sez_stills_sez_address.png)

2. [Make the invoice](#export-under-lut) as for an export. To pay IGST, tick **Is Export With Payment of GST**.

::: example
Resilient Tech bills Tarangini Analytics Pvt Ltd, an SEZ unit in GIFT City, Gandhinagar, ₹1,00,000 for ERPNext implementation. Under the LUT, the invoice has no GST. With **Is Export With Payment of GST** ticked, it has IGST of ₹18,000. The unit is in Gujarat, but the invoice has no CGST and SGST.

![Sales Taxes and Charges with the template Output GST Out-state and IGST of ₹18,000 on the invoice to the SEZ unit](./assets/exports_and_sez_stills_sez_igst.png)
:::

## e-Invoice of an export or an SEZ sale {#e-invoice}

If [e-Invoicing applies to you](../ewaybill-and-einvoice/generating_e_invoice), an export and a sale to an SEZ unit need an e-Invoice too. India Compliance generates it when you submit the invoice, as for any sale.

- The **Category** of the e-Invoice shows the kind of sale, for example **EXPWOP** for an export under LUT. [In your returns](#returns) lists all 4.
- For a customer abroad, the e-Invoice shows `URP` as the GSTIN of the buyer, with the state **Other Countries** and the PIN 999999. It also has the country of the customer, and the currency if it is not INR.
- For goods, it has the shipping bill and the port code, if you add them before you submit.

![e-Invoice of the export to Harbourline Logistics Ltd with the Category EXPWOP](./assets/exports_and_sez_stills_e_invoice.png)

## In your returns {#returns}

| Sale | **Is Export With Payment of GST** | GSTR-1 section | e-Invoice **Category** | GSTR-3B row |
| --- | --- | --- | --- | --- |
| Export under LUT | Not ticked | **Export Without Payment of Tax** | EXPWOP | 3.1(b) |
| Export with IGST | Ticked | **Export With Payment of Tax** | EXPWP | 3.1(b), with the IGST |
| Sale to an SEZ unit under LUT | Not ticked | **SEZ Without Payment of Tax** | SEZWOP | 3.1(b) |
| Sale to an SEZ unit with IGST | Ticked | **SEZ With Payment of Tax** | SEZWP | 3.1(b), with the IGST |

In GSTR-1, an export is in **Exports**. An SEZ unit has a GSTIN, so its sale is in **B2B, SEZ, DE**.

::: example
In February 2026, Resilient Tech has 2 sales under LUT: the export of £500 (₹60,000) to Harbourline Logistics Ltd, and the sale of ₹1,00,000 to Tarangini Analytics Pvt Ltd. Returns show the value in rupees.

![Books tab of GSTR-1 for February 2026 with SEZ Without Payment of Tax at ₹1,00,000 and Export Without Payment of Tax at ₹60,000](./assets/exports_and_sez_stills_gstr1.png)

GSTR-3B has both in row 3.1(b), **Outward taxable supplies(zero rated)**: ₹1,60,000, with no IGST.

![Table 3.1 of GSTR-3B for February 2026 with ₹1,60,000 in row (b)](./assets/exports_and_sez_stills_gstr3b.png)
:::

## If something goes wrong

If a message stops you on the invoice, find it in [Fix GST errors on invoices](../miscellaneous/transaction_validations). For example, "Cannot charge GST in Row #1 since export is without payment of GST" shows when the invoice has GST rows, but **Is Export With Payment of GST** is not ticked.
