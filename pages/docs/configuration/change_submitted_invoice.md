---
description: Change the address, the transport details or the HSN code on a submitted Sales Invoice or Purchase Invoice in ERPNext with India Compliance, and see when you must cancel and amend it.

og_title : Change a submitted invoice - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/change_submitted_invoice

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Change a submitted invoice - India Compliance Documentation"
    description: "Change the address, the transport details or the HSN code on a submitted Sales Invoice or Purchase Invoice in ERPNext with India Compliance, and see when you must cancel and amend it."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/change_submitted_invoice"
---

# Change a submitted invoice

India Compliance lets you change some GST details on a submitted invoice, without a cancel. It checks each change against the GST on the invoice. To change an item, an amount or the tax, cancel the invoice and amend it.

![A submitted Purchase Invoice with IGST, its supplier address changed from Mumbai to Bengaluru, and the new supplier GSTIN after Update](./assets/change_submitted_invoice.webm "The example on this page: Resilient Tech booked a bill from Vistaar Coworking Pvt Ltd against the Mumbai office of the supplier. The bill came from the Bengaluru office.")

## What you can change

| Details | You can change them | See |
| --- | --- | --- |
| The address of the customer or supplier, and the place of supply | If the tax stays the same: CGST and SGST, or IGST. The invoice must have no e-Invoice and no e-Waybill. | [Correct the address](#address) |
| The vehicle, the transporter and the distance | Until you generate the e-Waybill. After that, update the e-Waybill. | [Change the transport details](#transport) |
| The HSN/SAC code of an item | At any time | [GSTR-1 errors](../gst-reports/gstr1#if-something-goes-wrong) |
| The ITC claim period of a Purchase Invoice | At any time | [ITC claim period](../gst-reports/itc_claim_period) |
| The port code and the shipping bill of an export | Not released yet. The next release adds them. | [Export goods](./exports_and_sez) |

## Correct the address {#address}

:::: steps

### Select the new address

Open the submitted invoice. On the **Address & Contact** tab, select the address in **Customer Address** on a Sales Invoice, or in **Select Supplier Address** on a Purchase Invoice. India Compliance fills in the GSTIN and the GST category from the address.

::: example
On 4 Dec 2026, Resilient Tech books a bill of ₹20,000 for a meeting room, with IGST of ₹3,600. The bill came from the Bengaluru office of Vistaar Coworking Pvt Ltd. But the bill has the Mumbai address, with GSTIN 27AAECV0000K1ZO. Both offices are outside Gujarat, so the IGST stays when the address changes.

![Address & Contact tab of the bill with the Bengaluru office in Select Supplier Address and Supplier GSTIN 29AAECV0000K1ZK](./assets/change_submitted_invoice_address.png)
:::

### Click Update

Click **Update**. India Compliance saves the new GSTIN on the invoice.

::::

::: check
The invoice shows the new address and GSTIN. If you already generated the GSTR-1 of that month, click **Recompute** on its **Books** tab. For a bill, [reconcile it](../purchase-reconciliation/reconciling_purchase) with the new GSTIN.
:::

If the new address changes the tax, India Compliance stops the update. For example, a supplier in your own state charges CGST and SGST, not IGST. Cancel the invoice and amend it.

If the invoice has an e-Invoice or an e-Waybill, cancel it first. The portal keeps the address from the time when you generated it.

## Change the transport details {#transport}

Before you generate the e-Waybill, change the vehicle or the transporter on the submitted invoice, and click **Update**.

After you generate the e-Waybill, click **Update** too. India Compliance then opens the dialog that changes the e-Waybill on the portal. See [Update the vehicle](../ewaybill-and-einvoice/generating_e_waybill#update-vehicle-information) and [Update the transporter](../ewaybill-and-einvoice/generating_e_waybill#update-transporter-details).

## If something goes wrong

- If you see "You are not allowed to update Sales Invoice as GSTR-1 has been filed upto", see [GST returns errors](../gst-reports/troubleshooting#you-are-not-allowed-to-submit-sales-invoice-as-gstr-1-has-been-filed-upto-30-11-2026).
- If you see "Cannot charge IGST for intra-state supplies" or "Cannot charge CGST/SGST for inter-state supplies", the new address changes the tax. Cancel the invoice and amend it.
- For the messages about an e-Invoice or an e-Waybill, see [Changing a submitted invoice](../ewaybill-and-einvoice/troubleshooting#changing-a-submitted-invoice).
