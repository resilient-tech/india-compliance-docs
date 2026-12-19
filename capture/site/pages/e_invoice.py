"""ewaybill-and-einvoice/generating_e_invoice: Resilient Tech bills Malnad Silkweave. Every run makes new invoices, dated today."""

import json
from unittest.mock import patch

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from frappe.utils import today
from seed import ensure
from worlds.resilient import ABBR, COMPANY, RATES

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


# The last run's 2 invoices, kept on the site so the next run takes them back: GSTR-9's year shows only 1 pair.
LAST_RUN = "docs_e_invoice_documents"


def documents():
    """One invoice that waits for its e-Invoice, and one that has it, from the sandbox. The last run's pair goes first."""
    # bench execute has no response to run a portal call after, and the demo bench no worker.
    with patch.object(e_invoice, "run_after_response_or_enqueue", lambda *args, **kwargs: None):
        for name in json.loads(frappe.db.get_default(LAST_RUN) or "[]"):
            if frappe.db.exists("Sales Invoice", name):
                take_back(frappe.get_doc("Sales Invoice", name))
        waiting, generated = sale(), sale()
        e_invoice.generate_e_invoice(generated)
    frappe.db.set_default(LAST_RUN, json.dumps([waiting, generated]))
    return {"waiting": waiting, "generated": generated}


def take_back_setup_sales():
    """Remove the invoices the e-Invoice setup video submits, dated the day it runs; documents() keeps its own pair."""
    keep = json.loads(frappe.db.get_default(LAST_RUN) or "[]")
    names = frappe.get_all(
        "Sales Invoice",
        {
            "company": COMPANY, "customer": "Malnad Silkweave Pvt Ltd", "docstatus": 1, "is_return": 0,
            "grand_total": 118000, "po_no": ("is", "not set"), "posting_date": (">=", "2026-12-17"),
            "name": ("not in", keep or [""]),
        },
        pluck="name",
    )
    with patch.object(e_invoice, "run_after_response_or_enqueue", lambda *args, **kwargs: None):
        for name in names:
            take_back(frappe.get_doc("Sales Invoice", name))
    return {"taken_back": names}


def tidy_year():
    """GSTR-9 reads the whole year, so the e-Invoice videos' own documents go first."""
    return {**take_back_self_invoices(), **{"sales": take_back_setup_sales()["taken_back"]}}


def take_back(doc):
    if doc.docstatus == 1:
        doc.cancel()
    frappe.delete_doc(doc.doctype, doc.name, force=True)


# --- e-Invoice for reverse charge self-invoices: Resilient Tech buys cloud storage from Cirrusfield Cloud Inc. ---


def self_invoice():
    """A new draft Purchase Invoice under reverse charge, for an import of services, dated today. The video submits it."""
    template = f"Input GST RCM Out-state - {ABBR}"
    supplier, item_code = "Cirrusfield Cloud Inc", "Cloud Backup Storage"
    # The GSTR-3B page bills the same service; ensure() skips it when that page ran first.
    ensure(
        item_code,
        {
            "doctype": "Item",
            "item_code": item_code,
            "item_group": "Services",
            "stock_uom": "Nos",
            "gst_hsn_code": "998315",
            "is_stock_item": 0,
            "is_sales_item": 0,
            "taxes": [{"item_tax_template": f"GST 18% - {ABBR}"}],
        },
    )
    take_back_self_invoices()
    # ERPNext refuses a bill number twice for one supplier, and every run submits one.
    count = frappe.db.count("Purchase Invoice", {"supplier": supplier})
    doc = frappe.get_doc(
        {
            "doctype": "Purchase Invoice",
            "company": COMPANY,
            "supplier": supplier,
            "bill_no": f"CF-{90400 + count}",
            "bill_date": today(),
            "posting_date": today(),
            "due_date": today(),
            "is_reverse_charge": 1,
            # $500 at ₹90 is ₹45,000, with IGST ₹8,100: the bill of the GSTR-3B page.
            "currency": "USD",
            "conversion_rate": RATES["USD"],
            "taxes_and_charges": template,
            "taxes": get_taxes_and_charges("Purchase Taxes and Charges Template", template),
            "items": [{"item_code": item_code, "qty": 1, "rate": 500}],
        }
    )
    doc.insert()
    return {"draft": doc.name}


def take_back_self_invoices():
    """Remove the bills earlier runs made, so a year's reports show only the world's own Cirrusfield bill."""
    names = frappe.get_all(
        "Purchase Invoice", {"supplier": "Cirrusfield Cloud Inc", "bill_no": ("like", "CF-904%")}, pluck="name"
    )
    with patch.object(e_invoice, "run_after_response_or_enqueue", lambda *args, **kwargs: None):
        for name in names:
            take_back(frappe.get_doc("Purchase Invoice", name))
    return {"taken_back": names}


# --- Cancel many e-Invoices from the list: 2 invoices to Malnad Silkweave, raised a second time by mistake. ---

# The video filters the list on this order number, so it shows only the invoices of its own run.
DUPLICATE_PO = "MSW/PO/2612"


def list_cancel():
    """Turn on automatic cancellation, and make 2 invoices with e-Invoices from the sandbox, dated today."""
    frappe.db.set_single_value(
        "GST Settings", {"auto_cancel_e_invoice": 1, "reason_for_e_invoice_cancellation": "Duplicate"}
    )
    # The browser reads GST Settings from the cached boot info, which set_single_value leaves as it was.
    frappe.clear_document_cache("GST Settings", "GST Settings")
    frappe.cache.delete_key("bootinfo")
    names = []
    with patch.object(e_invoice, "run_after_response_or_enqueue", lambda *args, **kwargs: None):
        # The video lists every invoice with this order number, so an earlier run's invoices go first.
        for name in frappe.get_all("Sales Invoice", filters={"po_no": DUPLICATE_PO, "docstatus": ("!=", 0)}, pluck="name"):
            doc = frappe.get_doc("Sales Invoice", name)
            if doc.docstatus == 1:
                doc.cancel()
            frappe.delete_doc("Sales Invoice", name, force=True)
        for _ in range(2):
            name = sale()
            frappe.db.set_value("Sales Invoice", name, "po_no", DUPLICATE_PO)
            e_invoice.generate_e_invoice(name)
            names.append(name)
    return {"invoices": names, "po_no": DUPLICATE_PO}
