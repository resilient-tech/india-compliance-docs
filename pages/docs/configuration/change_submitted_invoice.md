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

India Compliance lets you change some GST details on a submitted invoice, without cancelling it. It checks each change against the GST on the invoice. To change an item, an amount or the tax, cancel the invoice and amend it.

![A submitted Purchase Invoice with IGST, its supplier address changed from Mumbai to Bengaluru, and the new supplier GSTIN after Update](./assets/change_submitted_invoice.webm "The example on this page: Resilient Tech booked a bill from Vistaar Coworking Pvt Ltd against the Mumbai office of the supplier. The bill came from the Bengaluru office.")

## What you can change

| Details | You can change them | See |
| --- | --- | --- |
| The address of the customer or supplier, and the place of supply | If the tax stays the same: CGST and SGST, or IGST. The invoice cannot have an e-Invoice or an e-Waybill. | [Correct the address](#address) |
| The vehicle, the transporter and the distance | Until you generate the e-Waybill. After that, only the vehicle and the transporter, with an e-Waybill update. | [Change the transport details](#transport) |
| The HSN/SAC code of an item | At any time | [HSN/SAC missing in GSTR-1](../gst-reports/troubleshooting#gst-hsn-code-is-missing-in-one-or-more-invoices-please-ensure-all-invoices-include-the-hsn-code-as-it-is-mandatory-for-filing-gstr-1) |
| The ITC claim period of a Purchase Invoice | At any time | [ITC claim period](../gst-reports/itc_claim_period#change-the-itc-claim-period) |
| The port code and the shipping bill of an export | Not released yet. The next release adds them. | [Export goods](./exports_and_sez#export-goods) |

## Correct the address {#address}

:::: steps

### Select the new address

Open the submitted invoice. On the **Address & Contact** tab, select the address in **Customer Address** on a Sales Invoice, or in **Select Supplier Address** on a Purchase Invoice. India Compliance fills in the GSTIN and the GST category from the address.

::: example
On 4 Dec 2026, Resilient Tech books a bill of ₹20,000 for a meeting room from Vistaar Coworking Pvt Ltd, with IGST of ₹3,600. It books the bill against the Mumbai office, GSTIN 27AAECV0000K1ZO. But the bill came from the Bengaluru office, GSTIN 29AAECV0000K1ZK. Both offices are outside Gujarat, so the IGST stays when the address changes.

![Address & Contact tab of the bill with the Bengaluru office in Select Supplier Address and Supplier GSTIN 29AAECV0000K1ZK](./assets/change_submitted_invoice_address.png)
:::

### Click Update

Click **Update**. India Compliance saves the new GSTIN on the invoice.

::::

::: check
The invoice shows the new address and GSTIN. If it is a Sales Invoice and you already generated the GSTR-1 of its month, click **Recompute** on the **Books** tab of GSTR-1. If it is a Purchase Invoice, [reconcile it](../purchase-reconciliation/reconciling_purchase) with the new GSTIN.
:::

## Change the transport details {#transport}

Before you generate the e-Waybill, change the vehicle or the transporter on the submitted invoice, and click **Update**.

After you generate the e-Waybill, do the same while the e-Waybill is valid. When you click **Update**, India Compliance opens the dialog that changes the e-Waybill on the portal. See [Update the vehicle](../ewaybill-and-einvoice/generating_e_waybill#update-vehicle-information) and [Update the transporter](../ewaybill-and-einvoice/generating_e_waybill#update-transporter-details).

## If something goes wrong

::: details You are not allowed to update Sales Invoice as GSTR-1 has been filed upto 30-11-2026
**Fix:** ask a user with the role in **Role Allowed to Modify Transactions** to make the change. See [Fix GST returns errors](../gst-reports/troubleshooting#you-are-not-allowed-to-submit-sales-invoice-as-gstr-1-has-been-filed-upto-30-11-2026).
:::

::: details Row #1: Cannot charge IGST for intra-state supplies
**Fix:** the new address changes the tax, so cancel the invoice and amend it. See [Fix GST errors on invoices](../miscellaneous/transaction_validations#row-1-cannot-charge-igst-for-intra-state-supplies).
:::

::: details Row #1: Cannot charge CGST/SGST for inter-state supplies
**Fix:** the new address changes the tax, so cancel the invoice and amend it. See [Fix GST errors on invoices](../miscellaneous/transaction_validations#row-1-cannot-charge-cgst-sgst-for-inter-state-supplies).
:::

::: details Cannot change the Place of Supply or address after the e-Waybill or e-Invoice has been generated. Cancel it first.
**Fix:** cancel the e-Waybill, or cancel the invoice and amend it within 24 hours of the e-Invoice. See [Fix e-Invoice and e-Waybill errors](../ewaybill-and-einvoice/troubleshooting#cannot-change-the-place-of-supply-or-address-after-the-e-waybill-or-e-invoice-has-been-generated-cancel-it-first).
:::

::: details Cannot change transporter details after the e-Waybill has been generated without updating the portal.
**Fix:** reload the invoice, then click **e-Waybill > Update Vehicle Info** or **e-Waybill > Update Transporter**. See [Fix e-Invoice and e-Waybill errors](../ewaybill-and-einvoice/troubleshooting#cannot-change-transporter-details-after-the-e-waybill-has-been-generated-without-updating-the-portal).
:::
