"""configuration/credit_and_debit_notes: Resilient Tech's notes of December 2025, and a credit note with an e-Invoice.

Nobody else reads 2025-26, so its documents stay. The e-Invoice needs a date inside the reporting time limit, so the
credit note is dated 17 Dec 2026 against an invoice of 16 Dec 2026. The GSTR-9 page reads 2026-27, so the story takes
both back, and `take_back` clears what a failed run left.
"""

from unittest.mock import patch

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from seed import ensure
from worlds.resilient import ABBR, COMPANY, party, reco_parties

from india_compliance.gst_india.overrides import sales_invoice
from india_compliance.gst_india.utils import e_invoice

MALNAD, TANVI, RANGREZ = "Malnad Silkweave Pvt Ltd", "Tanvi Agro Foods LLP", "Rangrez Design Studio Pvt Ltd"
NAVRANG, NAVRANG_GSTIN = "Navrang Computers LLP", "24AAKFN0000D1Z5"
KEYBOARD = "Wireless Keyboard"
BILLED_ON, CREDITED_ON = "2026-12-16", "2026-12-17"
IN_STATE, OUT_STATE = "In-state", "Out-state"


def e_invoice_sale():
    """A fresh ₹1,00,000 invoice to Malnad Silkweave with its IRN from the sandbox. The video makes its credit note."""
    take_back()
    # bench execute has no response to run a portal call after, and the demo bench no worker.
    with patch.object(e_invoice, "run_after_response_or_enqueue", lambda *args, **kwargs: None), patch.object(
        sales_invoice, "run_after_response_or_enqueue", lambda *args, **kwargs: None
    ):
        name = sale(MALNAD, BILLED_ON, "ERPNext Implementation", 100000, OUT_STATE, due_date="2026-12-31")
        e_invoice.generate_e_invoice(name)
    # The credit note copies this tick, which a reader's invoice of yesterday would not have.
    frappe.db.set_value("Sales Invoice", name, "set_posting_time", 0, update_modified=False)
    return {"invoice": name, "credited_on": CREDITED_ON}


def take_back():
    """Cancel the invoices of 16 Dec 2026 and their credit notes, credit notes first."""
    invoices = frappe.get_all("Sales Invoice", {"customer": MALNAD, "posting_date": BILLED_ON, "is_return": 0}, pluck="name")
    if not invoices:
        return

    # Only this page's notes: an empty "in" list would match every invoice without Return Against.
    notes = frappe.get_all(
        "Sales Invoice",
        {"customer": MALNAD, "is_return": 1, "return_against": ("in", invoices), "docstatus": ("<", 2)},
        pluck="name",
    )
    with patch.object(e_invoice, "run_after_response_or_enqueue", lambda *args, **kwargs: None):
        for name in [*notes, *invoices]:
            doc = frappe.get_doc("Sales Invoice", name)
            if doc.docstatus == 0:
                doc.delete()
            elif doc.docstatus == 1:
                doc.cancel()


def december():
    """The 2025-26 invoice and bills that the stills make notes against. Returns their names."""
    masters()
    return {
        "tanvi": sale(TANVI, "2025-12-05", "Annual Support", 60000, IN_STATE),
        "navrang": bill(NAVRANG, "NCM/2526/0412", "2025-12-03", KEYBOARD, 10, 1500, IN_STATE),
        "rangrez": bill(RANGREZ, "RDS/25-26/0612", "2025-12-08", "Brochure Design", 1, 12000, OUT_STATE),
    }


def masters():
    ensure("2025-2026", {"doctype": "Fiscal Year", "year": "2025-2026", "year_start_date": "2025-04-01",
                         "year_end_date": "2026-03-31"})
    # Rangrez and its Brochure Design item.
    reco_parties()
    ensure(NAVRANG_GSTIN, {"doctype": "GSTIN", "gstin": NAVRANG_GSTIN, "status": "Active"})
    ensure(NAVRANG, party(NAVRANG, "Supplier", NAVRANG_GSTIN, "Registered Regular", "India"))
    ensure(
        {"address_title": NAVRANG},
        {
            "doctype": "Address",
            "address_title": NAVRANG,
            "address_type": "Billing",
            "address_line1": "G-7, Sigma Legacy, Productivity Road",
            "city": "Vadodara",
            "state": "Gujarat",
            "pincode": "390007",
            "country": "India",
            "gstin": NAVRANG_GSTIN,
            "gst_category": "Registered Regular",
            "is_primary_address": 1,
            "links": [{"link_doctype": "Supplier", "link_name": NAVRANG}],
        },
    )
    ensure(
        KEYBOARD,
        {
            "doctype": "Item",
            "item_code": KEYBOARD,
            "item_group": "Products",
            "stock_uom": "Nos",
            "gst_hsn_code": "84716060",
            "is_stock_item": 0,
            "is_sales_item": 0,
            "taxes": [{"item_tax_template": f"GST 18% - {ABBR}"}],
        },
    )


def sale(customer, date, item_code, rate, state, due_date=None):
    """Submit a sale once."""
    if name := frappe.db.get_value("Sales Invoice", {"customer": customer, "posting_date": date, "is_return": 0,
                                                     "docstatus": 1}):
        return name

    template = f"Output GST {state} - {ABBR}"
    doc = frappe.get_doc(
        {
            "doctype": "Sales Invoice",
            "company": COMPANY,
            "customer": customer,
            "set_posting_time": 1,
            "posting_date": date,
            "due_date": due_date or date,
            "items": [{"item_code": item_code, "qty": 1, "rate": rate}],
            "taxes_and_charges": template,
            "taxes": get_taxes_and_charges("Sales Taxes and Charges Template", template),
        }
    )
    doc.insert()
    doc.submit()
    return doc.name


def bill(supplier, bill_no, date, item_code, qty, rate, state):
    """Submit a bill once."""
    if name := frappe.db.get_value("Purchase Invoice", {"supplier": supplier, "bill_no": bill_no, "docstatus": 1}):
        return name

    template = f"Input GST {state} - {ABBR}"
    doc = frappe.get_doc(
        {
            "doctype": "Purchase Invoice",
            "company": COMPANY,
            "supplier": supplier,
            "set_posting_time": 1,
            "posting_date": date,
            "due_date": date,
            "bill_no": bill_no,
            "bill_date": date,
            "items": [{"item_code": item_code, "qty": qty, "rate": rate}],
            "taxes_and_charges": template,
            "taxes": get_taxes_and_charges("Purchase Taxes and Charges Template", template),
        }
    )
    doc.insert()
    doc.submit()
    return doc.name
