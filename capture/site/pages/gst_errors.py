"""miscellaneous/transaction_validations: Resilient Tech's June 2026 merchandise sales, set up to raise GST errors."""

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from seed import ensure
from worlds.resilient import ABBR, COMPANY

DATE = "2026-06-15"
CUSTOMER = "Tanvi Agro Foods LLP"
# Each template is missing the CGST and SGST accounts an in-state sale uses.
APPAREL, BOOKS = f"GST 5% Apparel - {ABBR}", f"Printed Books - {ABBR}"
ITEMS = [
    # (item_code, hsn, row in the item's Taxes table)
    # The category matches no transaction, so the T-shirt never gets its 5% template.
    ("Event T-Shirt", "61091000", {"item_tax_template": f"GST 5% - {ABBR}", "tax_category": "In-State"}),
    ("Event Hoodie", "61102000", {"item_tax_template": APPAREL}),
    ("ERPNext User Guide", "490110", {"item_tax_template": BOOKS}),
]
# Fixed names, far above the series, so the story can open each draft.
DRAFTS = {
    # key: (doctype, name, party, tax template, item)
    "tshirt": ("Sales Invoice", "SINV-26-00601", CUSTOMER, "Output GST In-state",
               {"item_code": "Event T-Shirt", "qty": 100, "rate": 400}),
    "hoodie": ("Sales Invoice", "SINV-26-00602", CUSTOMER, "Output GST In-state",
               {"item_code": "Event Hoodie", "qty": 25, "rate": 1200}),
    "hsn": ("Sales Invoice", "SINV-26-00603", CUSTOMER, "Output GST In-state",
            {"item_code": "Annual Support", "qty": 1, "rate": 60000, "gst_hsn_code": "9983"}),
    "mysuru": ("Sales Invoice", "SINV-26-00604", "Malnad Silkweave Pvt Ltd", "Output GST Out-state",
               {"item_code": "ERPNext Implementation", "qty": 1, "rate": 100000}),
    "frappe": ("Purchase Invoice", "PINV-26-00601", "Frappe Technologies Pvt Ltd", "Input GST Out-state",
               {"item_code": "Frappe Cloud Hosting", "qty": 1, "rate": 25000}),
}


def june():
    """Put the items, their templates and the drafts back to the state that raises each error."""
    for title, treatment, rate in ((APPAREL, "Taxable", 5), (BOOKS, "Exempted", 0)):
        ensure(
            title,
            {
                "doctype": "Item Tax Template",
                "title": title.removesuffix(f" - {ABBR}"),
                "company": COMPANY,
                "gst_treatment": treatment,
                "gst_rate": rate,
                "taxes": [{"tax_type": f"Output Tax IGST - {ABBR}", "tax_rate": rate}],
            },
        )

    for item_code, hsn, tax in ITEMS:
        ensure(
            item_code,
            {
                "doctype": "Item",
                "item_code": item_code,
                "item_group": "Products",
                "stock_uom": "Nos",
                "gst_hsn_code": hsn,
                "is_stock_item": 0,
                "taxes": [tax],
            },
        )

    for doctype, name, party, template, item in DRAFTS.values():
        if frappe.db.exists(doctype, name):
            frappe.delete_doc(doctype, name)
        is_sale = doctype == "Sales Invoice"
        master = f"{'Sales' if is_sale else 'Purchase'} Taxes and Charges Template"
        party_fields = (
            {"customer": party, "customer_address": f"{party}-Billing", "company_address": f"{COMPANY}-Billing"}
            if is_sale
            else {"supplier": party, "supplier_address": f"{party}-Billing", "billing_address": f"{COMPANY}-Billing",
                  "bill_no": "FT/26-27/0298", "bill_date": DATE}
        )
        frappe.get_doc(
            {
                "doctype": doctype,
                "company": COMPANY,
                **party_fields,
                "set_posting_time": 1,
                "posting_date": DATE,
                "due_date": DATE,
                "items": [item],
                "taxes_and_charges": f"{template} - {ABBR}",
                "taxes": get_taxes_and_charges(master, f"{template} - {ABBR}"),
            }
        ).insert(set_name=name)

    return {key: draft[1] for key, draft in DRAFTS.items()}
