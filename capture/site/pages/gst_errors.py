"""miscellaneous/transaction_validations: Resilient Tech's June 2026 T-shirt sale at 18% GST, and a template without accounts."""

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from seed import ensure
from worlds.resilient import ABBR, COMPANY

DATE = "2026-06-15"
CUSTOMER = "Tanvi Agro Foods LLP"
ITEM = "Event T-Shirt"
# A fixed name, far above the series, so every run replaces the same draft.
INVOICE = "SINV-26-00601"


def june():
    """Put the template, the item and the draft back to the state the page starts from; return the draft's name."""
    ensure(
        f"GST 5% Apparel - {ABBR}",
        {
            "doctype": "Item Tax Template",
            "title": "GST 5% Apparel",
            "company": COMPANY,
            "gst_treatment": "Taxable",
            "gst_rate": 5,
            # No CGST or SGST account, which an in-state sale uses.
            "taxes": [{"tax_type": f"Output Tax IGST - {ABBR}", "tax_rate": 5}],
        },
    )
    ensure(
        ITEM,
        {
            "doctype": "Item",
            "item_code": ITEM,
            "item_group": "Products",
            "stock_uom": "Nos",
            "gst_hsn_code": "61091000",
            "is_stock_item": 0,
            # The category matches no transaction, so the T-shirt never gets its 5% template.
            "taxes": [{"item_tax_template": f"GST 5% - {ABBR}", "tax_category": "In-State"}],
        },
    )

    if frappe.db.exists("Sales Invoice", INVOICE):
        frappe.delete_doc("Sales Invoice", INVOICE)
    template = f"Output GST In-state - {ABBR}"
    frappe.get_doc(
        {
            "doctype": "Sales Invoice",
            "company": COMPANY,
            "customer": CUSTOMER,
            "customer_address": f"{CUSTOMER}-Billing",
            "company_address": f"{COMPANY}-Billing",
            "set_posting_time": 1,
            "posting_date": DATE,
            "due_date": DATE,
            "items": [{"item_code": ITEM, "qty": 100, "rate": 400}],
            "taxes_and_charges": template,
            "taxes": get_taxes_and_charges("Sales Taxes and Charges Template", template),
        }
    ).insert(set_name=INVOICE)
    return INVOICE
