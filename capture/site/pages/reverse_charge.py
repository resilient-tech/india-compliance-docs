"""configuration/reverse_charge: Resilient Tech's March 2026, with 2 bills under reverse charge.

Meera Trivedi, a lawyer, bills ₹10,000 and Cirrusfield Cloud Inc ₹40,000, so Resilient Tech owes ₹9,000 of reverse charge.
Resilient Tech makes no sale under reverse charge, so the page shows none. Every document is dated in March 2026, the
only month this page uses. A re-run keeps the submitted documents.
"""

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from seed import ensure
from worlds.resilient import ABBR, ADDRESSES, COMPANY, party

YEAR, MONTH = "2026", "March"
LAWYER, CLOUD = "Meera Trivedi", "Cirrusfield Cloud Inc"
BANK = f"Current Account - {ABBR}"
PAID = "Reverse charge for March 2026, paid in cash with GSTR-3B"
ITEMS = [
    # (item_code, sac)
    ("Legal Fees", "998212"),
    ("Cloud Backup Storage", "998315"),
]


def march():
    """The video's month: no payment yet, and a GSTR-3B of March to open."""
    take_back_payment()
    docs = documents()
    docs["gstr3b"] = gstr3b()
    return docs


def march_stills():
    """The stills' month: the same documents, and the payment the video made, if any."""
    docs = documents()
    docs["gstr3b"] = gstr3b()
    return docs


def documents():
    masters()
    # Sandbox gives a self-invoice an e-Invoice for any date; the e-Invoice page shows that, not this one.
    automatic = frappe.db.get_single_value("GST Settings", "auto_generate_e_invoice")
    frappe.db.set_single_value("GST Settings", "auto_generate_e_invoice", 0)
    legal = bill(LAWYER, "MT-009", "2026-03-05", "Legal Fees", 10000, "Input GST RCM In-state",
                 expense_account=f"Legal Expenses - {ABBR}")
    cloud = bill(CLOUD, "CF-86517", "2026-03-10", "Cloud Backup Storage", 40000, "Input GST RCM Out-state",
                 expense_account=f"Miscellaneous Expenses - {ABBR}")
    frappe.db.set_single_value("GST Settings", "auto_generate_e_invoice", automatic)
    return {"legal": legal, "cloud": cloud, "bank": BANK, "remark": PAID}


def masters():
    # March 2026 is in the year before the one the world's wizard made.
    ensure(
        "2025-2026",
        {
            "doctype": "Fiscal Year",
            "year": "2025-2026",
            "year_start_date": "2025-04-01",
            "year_end_date": "2026-03-31",
            "companies": [{"company": COMPANY}],
        },
    )
    # The purchase page books the same lawyer; ensure() skips her when that page ran first.
    ensure(LAWYER, {**party(LAWYER, "Supplier", "", "Unregistered", "India"), "is_reverse_charge_applicable": 1})
    ensure(
        {"address_title": LAWYER},
        {
            "doctype": "Address",
            "address_title": LAWYER,
            "address_type": "Billing",
            "address_line1": "3, Race Course Circle",
            "city": "Vadodara",
            "state": "Gujarat",
            "pincode": "390007",
            "country": "India",
            "gst_category": "Unregistered",
            "is_primary_address": 1,
            "links": [{"link_doctype": "Supplier", "link_name": LAWYER}],
        },
    )
    ensure(
        BANK,
        {
            "doctype": "Account",
            "account_name": "Current Account",
            "parent_account": f"Bank Accounts - {ABBR}",
            "account_type": "Bank",
            "company": COMPANY,
        },
    )
    for item_code, sac in ITEMS:
        ensure(
            item_code,
            {
                "doctype": "Item",
                "item_code": item_code,
                "item_group": "Services",
                "stock_uom": "Nos",
                "gst_hsn_code": sac,
                "is_stock_item": 0,
                "is_sales_item": 0,
                "taxes": [{"item_tax_template": f"GST 18% - {ABBR}"}],
            },
        )


def bill(supplier, bill_no, date, item_code, rate, template, **item):
    """A submitted bill under reverse charge, made once."""
    if name := frappe.db.get_value("Purchase Invoice", {"supplier": supplier, "bill_no": bill_no, "docstatus": 1}):
        return name

    template = f"{template} - {ABBR}"
    doc = frappe.get_doc(
        {
            "doctype": "Purchase Invoice",
            "company": COMPANY,
            "supplier": supplier,
            "set_posting_time": 1,
            "posting_date": date,
            "due_date": "2026-03-31",
            "bill_no": bill_no,
            "bill_date": date,
            "is_reverse_charge": 1,
            "items": [{"item_code": item_code, "qty": 1, "rate": rate, **item}],
            "taxes_and_charges": template,
            "taxes": get_taxes_and_charges("Purchase Taxes and Charges Template", template),
        }
    )
    doc.insert()
    doc.submit()
    return doc.name


def gstr3b():
    """A GSTR-3B of March, generated from the books."""
    name = f"GSTR3B-{MONTH}-{YEAR}-{ADDRESSES[0][2]}"
    if frappe.db.exists("GSTR 3B Report", name):
        frappe.delete_doc("GSTR 3B Report", name, force=True)
    doc = frappe.get_doc(
        {
            "doctype": "GSTR 3B Report",
            "company": COMPANY,
            "company_gstin": ADDRESSES[0][2],
            "year": YEAR,
            "month_or_quarter": MONTH,
        }
    )
    doc.insert()
    return doc.name


def take_back_payment():
    """The video records the payment, so each run starts without it."""
    for name in frappe.get_all("Journal Entry", {"user_remark": PAID}, pluck="name"):
        doc = frappe.get_doc("Journal Entry", name)
        if doc.docstatus == 1:
            doc.cancel()
        frappe.delete_doc("Journal Entry", name, force=True)
