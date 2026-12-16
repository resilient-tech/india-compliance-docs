---
description: Add the e-Invoice QR code to your own Sales Invoice print format in ERPNext, in an HTML print format or in the print format builder.

og_title : Add the e-Invoice QR code to a print format - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/developer-guide/e_invoice_qr

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Add the e-Invoice QR code to a print format - India Compliance Documentation"
    description: "Add the e-Invoice QR code to your own Sales Invoice print format in ERPNext, in an HTML print format or in the print format builder."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/developer-guide/e_invoice_qr"
---

# Add the e-Invoice QR code to a print format

You can print the e-Invoice QR code on your own Sales Invoice print format. The **e-Invoice** and **GST Tax Invoice** print formats already have it.

- If **Custom Format** is ticked on your print format, [add the code to the HTML](#custom-print-format).
- If you made your print format in the print format builder, [add it in the builder](#standard-print-format).

## Add it to an HTML print format {#custom-print-format}

In the **HTML** of the print format, paste this code where you want the QR code:

```html
{% if doc.irn %}
{% set e_invoice_log = frappe.db.get_value(
 "e-Invoice Log", doc.irn, ("invoice_data", "signed_qr_code"), as_dict=True
) %}

{% if e_invoice_log.signed_qr_code %}
{%- set invoice_data = dict(json.loads(e_invoice_log.invoice_data)) -%}

<img src="data:image/png;base64,{{ get_qr_code(e_invoice_log.signed_qr_code, scale=2) }}" class="qrcode">
{% endif %}
{% endif %}
```

The QR code shows only on an invoice that has an <Term>IRN</Term>. If you used **Mark as Generated** for the e-Invoice, ERPNext does not have its QR code.

`invoice_data` has the other details of the e-Invoice, for example `AckNo`. For a full example, see the [HTML of the e-Invoice print format](https://github.com/resilient-tech/india-compliance/blob/version-16/india_compliance/gst_india/print_format/e_invoice/e_invoice.html).

## Add it in the print format builder {#standard-print-format}

1. Open your print format and click **Edit Format**.
2. Drag **Custom HTML** to the place where you want the QR code.
3. Click **Edit HTML** and paste this code:

   ```html
   {% if doc.irn %}
   {% set qr_text = frappe.db.get_value("e-Invoice Log", doc.irn, "signed_qr_code") %}
   {% if qr_text %}
   {{ web_block('e-Invoice QR', values={'e_invoice_qr_text': qr_text}) }}
   {% endif %}
   {% endif %}
   ```

4. Click **Update**. Then click **Save**.

`e-Invoice QR` is a Web Template that comes with India Compliance. You do not need to create one.
