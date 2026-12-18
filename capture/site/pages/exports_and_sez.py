"""configuration/exports_and_sez: Resilient Tech's exports and SEZ sales of February 2026, and Aarav's export of fabric.

February 2026 is this page's own month, in a year no other page reads. The e-Invoice alone is dated 17 December 2026,
because the e-Invoice portal refuses an older invoice; the story cancels it.
"""

from unittest.mock import patch

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from seed import ensure
from worlds import aarav
from worlds.resilient import ABBR, ADDRESSES, COMPANY, party

from india_compliance.gst_india.utils import e_invoice

LONDON = "Harbourline Logistics Ltd"
# Harbourline pays in pounds: £500 at ₹120 is the ₹60,000 the returns show. The invoice, not the customer, carries the
# currency, as on the other pages that bill it.
POUNDS, POUND_RATE, SUPPORT_IN_POUNDS = "GBP", 120, 500
# Made up: an SEZ unit in GIFT City, so the reader sees IGST on a sale inside Gujarat.
SEZ_UNIT, SEZ_GSTIN = "Tarangini Analytics Pvt Ltd", "24AAKCT0000N1ZK"
EXPORTED_ON, SEZ_BILLED_ON, E_INVOICE_ON = "2026-02-10", "2026-02-16", "2026-12-17"
FEBRUARY = ("2026-02-01", "2026-02-28")
MONTH, YEAR = "February", "2026"

# Aarav ships cotton poplin from Surat to a made-up buyer in Dubai, through Hazira port.
DUBAI = "Qasr Linen Trading LLC"
GOODS_BILLED_ON = "2026-02-12"
SHIPPING_BILL = {"port_code": "INHZA1", "shipping_bill_number": "4718263", "shipping_bill_date": "2026-02-13"}


def fiscal_year():
    """Version 16 needs a fiscal year for a February 2026 posting date; the demo sites start in April 2026."""
    ensure(
        {"year_start_date": "2025-04-01"},
        {"doctype": "Fiscal Year", "year": "2025-2026", "year_start_date": "2025-04-01", "year_end_date": "2026-03-31"},
    )


def pound_rate():
    """The rate of the export's day; with stale rates allowed, as on a new site, later invoices read it too."""
    ensure(
        {"from_currency": POUNDS, "to_currency": "INR", "date": EXPORTED_ON},
        {
            "doctype": "Currency Exchange",
            "date": EXPORTED_ON,
            "from_currency": POUNDS,
            "to_currency": "INR",
            "exchange_rate": POUND_RATE,
            "for_selling": 1,
        },
    )


def february():
    """The video submits a new export to London; take back the one an earlier run submitted."""
    fiscal_year()
    pound_rate()
    take_back({"customer": LONDON, "posting_date": ("between", FEBRUARY)})
    return {"date": EXPORTED_ON}


def stills():
    """The SEZ unit, its sale under LUT, an export with its e-Invoice, and GSTR-3B for February."""
    fiscal_year()
    pound_rate()
    sez_unit()
    take_back({"customer": SEZ_UNIT})
    take_back({"customer": LONDON, "posting_date": E_INVOICE_ON})

    # The video books the export; a still run before it books the same one.
    if not frappe.db.exists("Sales Invoice", {"customer": LONDON, "posting_date": ("between", FEBRUARY), "docstatus": 1}):
        sale(LONDON, EXPORTED_ON, "Annual Support", SUPPORT_IN_POUNDS, POUNDS)
    sez = sale(SEZ_UNIT, SEZ_BILLED_ON, "ERPNext Implementation", 100000)

    # bench execute has no response to run a portal call after, and the demo bench no worker.
    with patch.object(e_invoice, "run_after_response_or_enqueue", lambda *args, **kwargs: None):
        export = sale(LONDON, E_INVOICE_ON, "Annual Support", SUPPORT_IN_POUNDS, POUNDS)
        e_invoice.generate_e_invoice(export)

    gstr1()
    report = f"GSTR3B-{MONTH}-{YEAR}-{ADDRESSES[0][2]}"
    if frappe.db.exists("GSTR 3B Report", report):
        frappe.delete_doc("GSTR 3B Report", report, force=True)
    gstr3b = frappe.get_doc(
        {
            "doctype": "GSTR 3B Report",
            "company": COMPANY,
            "company_gstin": ADDRESSES[0][2],
            "year": YEAR,
            "month_or_quarter": MONTH,
        }
    ).insert()

    return {
        "sez_unit": SEZ_UNIT,
        "sez": sez,
        "e_invoice": export,
        "gstr3b": gstr3b.name,
        "month": MONTH,
        "year": YEAR,
        "currency": POUNDS,
        "rate": POUND_RATE,
        "support": SUPPORT_IN_POUNDS,
    }


def gstr1():
    """February's GSTR-1 from the books. Generate on the form would queue it, and the demo bench has no worker."""
    from india_compliance.gst_india.doctype.gst_return_log.gst_return_log import get_gst_return_log

    log = get_gst_return_log(f"GSTR1-022026-{ADDRESSES[0][2]}", company=COMPANY, filing_preference="Monthly")
    log.remove_json_for("books")
    log.db_set({"filing_status": "Not Filed", "filing_preference": "Monthly", "is_latest_data": 1})
    log.generate_gstr1_data(
        frappe._dict(
            company=COMPANY, company_gstin=log.gstin, month_or_quarter=MONTH, year=YEAR, filing_preference="Monthly"
        )
    )
    log.db_set({"generation_status": "Generated", "is_latest_data": 1})


def goods():
    """Aarav's draft export of 2,000 m of cotton poplin to Dubai, with its shipping bill."""
    frappe.db.set_single_value("GST Settings", "enable_overseas_transactions", 1)
    fiscal_year()
    ensure(
        DUBAI,
        {
            "doctype": "Customer",
            "customer_name": DUBAI,
            "customer_type": "Company",
            "customer_group": "Commercial",
            "territory": "Rest Of The World",
            "gst_category": "Overseas",
        },
    )
    ensure(
        {"address_title": DUBAI},
        {
            "doctype": "Address",
            "address_title": DUBAI,
            "address_type": "Billing",
            "address_line1": "Office 214, Al Maktoum Road, Deira",
            "city": "Dubai",
            "country": "United Arab Emirates",
            "gst_category": "Overseas",
            "is_primary_address": 1,
            "is_shipping_address": 1,
            "links": [{"link_doctype": "Customer", "link_name": DUBAI}],
        },
    )
    take_back({"customer": DUBAI})
    doc = frappe.get_doc(
        {
            "doctype": "Sales Invoice",
            "company": aarav.COMPANY,
            "customer": DUBAI,
            "set_posting_time": 1,
            "posting_date": GOODS_BILLED_ON,
            "due_date": GOODS_BILLED_ON,
            "taxes_and_charges": None,
            "taxes": [],
            "items": [{"item_code": "Cotton Poplin 60s", "qty": 2000, "rate": 185}],
            **SHIPPING_BILL,
        }
    ).insert()
    return {"draft": doc.name}


def sez_unit():
    ensure(SEZ_GSTIN, {"doctype": "GSTIN", "gstin": SEZ_GSTIN, "status": "Active"})
    ensure(SEZ_UNIT, party(SEZ_UNIT, "Customer", SEZ_GSTIN, "SEZ", "India"))
    ensure(
        {"address_title": SEZ_UNIT},
        {
            "doctype": "Address",
            "address_title": SEZ_UNIT,
            "address_type": "Billing",
            "address_line1": "Block 12, GIFT SEZ, GIFT City",
            "city": "Gandhinagar",
            "state": "Gujarat",
            "pincode": "382355",
            "country": "India",
            "gstin": SEZ_GSTIN,
            "gst_category": "SEZ",
            "is_primary_address": 1,
            "is_shipping_address": 1,
            "links": [{"link_doctype": "Customer", "link_name": SEZ_UNIT}],
        },
    )


def sale(customer, date, item_code, rate, currency="INR"):
    """A submitted sale under LUT: India Compliance leaves the taxes empty. ERPNext reads the rate of a foreign currency."""
    doc = frappe.get_doc(
        {
            "doctype": "Sales Invoice",
            "company": COMPANY,
            "customer": customer,
            "set_posting_time": 1,
            "posting_date": date,
            "due_date": date,
            "currency": currency,
            "taxes_and_charges": None,
            "taxes": [],
            "items": [{"item_code": item_code, "qty": 1, "rate": rate}],
        }
    ).insert()
    doc.submit()
    return doc.name


def take_back(filters):
    for name in frappe.get_all("Sales Invoice", {**filters, "docstatus": ("<", 2)}, pluck="name"):
        doc = frappe.get_doc("Sales Invoice", name)
        if doc.irn:
            # Within 24 hours the sandbox cancels the IRN, as the story does; after that, clear it as the portal would.
            try:
                e_invoice._cancel_e_invoice(doc, frappe._dict(reason="Data Entry Mistake", remark=""))
            except Exception:
                frappe.db.set_value("Sales Invoice", name, {"irn": "", "einvoice_status": "Cancelled"})
            doc = frappe.get_doc("Sales Invoice", name)
        doc.cancel() if doc.docstatus else doc.delete()
