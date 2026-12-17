"""configuration/sales_transaction: the GST Tax Invoice that Resilient Tech prints for Malnad Silkweave on 10 December 2026.

The GSTR-9 page reads the whole year, so the story takes the invoice back: `undo` lists it, and `take_back` clears what a
failed run left.
"""

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from worlds.resilient import ABBR, COMPANY

CUSTOMER = "Malnad Silkweave Pvt Ltd"
BILLED_ON = "2026-12-10"
TEMPLATE = f"Output GST Out-state - {ABBR}"


def print_invoice():
    """₹1,00,000 of ERPNext implementation, with IGST of ₹18,000."""
    take_back()
    # With a worker running, a queued e-Invoice would lock the invoice, and the story cancels it.
    automatic = frappe.db.get_single_value("GST Settings", "auto_generate_e_invoice")
    frappe.db.set_single_value("GST Settings", "auto_generate_e_invoice", 0)
    doc = frappe.get_doc(
        {
            "doctype": "Sales Invoice",
            "company": COMPANY,
            "customer": CUSTOMER,
            "set_posting_time": 1,
            "posting_date": BILLED_ON,
            "due_date": "2026-12-31",
            # The print shows the description, and the item has none.
            "items": [{"item_code": "ERPNext Implementation", "description": "ERPNext Implementation", "qty": 1, "rate": 100000}],
            "taxes_and_charges": TEMPLATE,
            "taxes": get_taxes_and_charges("Sales Taxes and Charges Template", TEMPLATE),
        }
    ).insert()
    doc.submit()
    frappe.db.set_single_value("GST Settings", "auto_generate_e_invoice", automatic)
    # The print says when the invoice was made; on the day it was billed, not the day of the capture.
    frappe.db.set_value("Sales Invoice", doc.name, "creation", f"{BILLED_ON} 11:20:00", update_modified=False)
    return {"invoice": doc.name, "undo": [[doc.doctype, doc.name]]}


def take_back():
    for name in frappe.get_all(
        "Sales Invoice", {"customer": CUSTOMER, "posting_date": BILLED_ON, "docstatus": ("<", 2)}, pluck="name"
    ):
        doc = frappe.get_doc("Sales Invoice", name)
        doc.cancel() if doc.docstatus else doc.delete()
