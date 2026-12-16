"""ewaybill-and-einvoice/generating_e_invoice: Resilient Tech bills Malnad Silkweave. Every run makes new invoices, dated today."""

from unittest.mock import patch

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from frappe.utils import today
from worlds.resilient import ABBR, COMPANY

from india_compliance.gst_india.utils import e_invoice


def sale():
    template = f"Output GST Out-state - {ABBR}"
    doc = frappe.get_doc(
        {
            "doctype": "Sales Invoice",
            "company": COMPANY,
            "customer": "Malnad Silkweave Pvt Ltd",
            "posting_date": today(),
            "due_date": today(),
            "taxes_and_charges": template,
            "taxes": get_taxes_and_charges("Sales Taxes and Charges Template", template),
            "items": [{"item_code": "ERPNext Implementation", "qty": 1, "rate": 100000}],
        }
    )
    doc.insert()
    doc.submit()
    return doc.name


def documents():
    """One invoice that waits for its e-Invoice, and one that has it, from the sandbox."""
    # bench execute has no response to run a portal call after, and the demo bench no worker.
    with patch.object(e_invoice, "run_after_response_or_enqueue", lambda *args, **kwargs: None):
        waiting, generated = sale(), sale()
        e_invoice.generate_e_invoice(generated)
    return {"waiting": waiting, "generated": generated}
