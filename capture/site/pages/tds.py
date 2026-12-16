"""configuration/tds_configuration and miscellaneous/lower_deduction_certificate: Chirag Chauhan's wiring bills, August 2026."""

import frappe
from seed import ensure
from worlds.resilient import ABBR, COMPANY

CONTRACTOR = "Chirag Chauhan"
CATEGORY = "Payment to Contractors (Individual / HUF) - Individual"
ITEM = "Office Wiring"
# TDS adds up over the year, so the order counts: 1 stays under ₹30,000, 2 crosses, 3 and 4 fall in the certificate's dates.
BILLS = [("CC-01", "2026-08-03", 25000), ("CC-02", "2026-08-17", 95000), ("CC-03", "2026-08-24", 40000),
         ("CC-04", "2026-08-31", 80000)]
CERTIFICATE = "LDC-2627-0081"


def before_threshold():
    """The video books the 2nd bill itself."""
    return _book(1)


def after_threshold():
    return _book(2)


def with_certificate():
    ensure(
        CERTIFICATE,
        {
            "doctype": "Lower Deduction Certificate",
            "certificate_no": CERTIFICATE,
            "company": COMPANY,
            "supplier": CONTRACTOR,
            "tax_withholding_category": CATEGORY,
            "fiscal_year": "2026-2027",
            "valid_from": "2026-08-20",
            "valid_upto": "2027-03-31",
            "rate": 0.5,
            "certificate_limit": 100000,
        },
    )
    return _book(4)


def _book(count):
    """Submit the first bills in order and take back any later one, so each story starts from the same TDS."""
    frappe.db.set_value("Supplier", CONTRACTOR, "tax_withholding_category", CATEGORY)
    ensure(
        ITEM,
        {
            "doctype": "Item",
            "item_code": ITEM,
            "item_group": "Services",
            "stock_uom": "Nos",
            "gst_hsn_code": "995461",
            "is_stock_item": 0,
            "is_sales_item": 0,
            "taxes": [{"item_tax_template": f"GST 18% - {ABBR}"}],
        },
    )

    for bill_no, _, _ in reversed(BILLS[count:]):
        for name in _find(bill_no, ("<", 2)):
            doc = frappe.get_doc("Purchase Invoice", name)
            doc.cancel() if doc.docstatus else doc.delete()

    return [_submitted(*bill) for bill in BILLS[:count]]


def _find(bill_no, docstatus):
    filters = {"supplier": CONTRACTOR, "bill_no": bill_no, "docstatus": docstatus}
    return frappe.get_all("Purchase Invoice", filters=filters, pluck="name")


def _submitted(bill_no, date, amount):
    if names := _find(bill_no, 1):
        return names[0]

    # The video saves this bill as a draft.
    for name in _find(bill_no, 0):
        frappe.delete_doc("Purchase Invoice", name)

    doc = frappe.get_doc(
        {
            "doctype": "Purchase Invoice",
            "company": COMPANY,
            "supplier": CONTRACTOR,
            "set_posting_time": 1,
            "posting_date": date,
            # Far enough out that no still shows the bill as Overdue.
            "due_date": "2027-03-31",
            "bill_no": bill_no,
            "bill_date": date,
            "items": [{"item_code": ITEM, "qty": 1, "rate": amount}],
        }
    )
    doc.set_missing_values()
    doc.insert()
    doc.submit()
    return doc.name
