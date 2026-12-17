"""configuration/reverse_charge: Resilient Tech's March 2026, with 2 bills under reverse charge.

Meera Trivedi, a lawyer, bills ₹10,000, and Cirrusfield Cloud Inc USD 500, ₹45,000 at ₹90 to the dollar. So Resilient
Tech owes ₹9,900 of reverse charge: CGST ₹900, SGST ₹900 and IGST ₹8,100.
Resilient Tech makes no sale under reverse charge, so the page shows none. Every document is dated in March 2026, the
only month this page uses. The video books the lawyer's bill itself; a re-run of the stills keeps the submitted bills.
"""

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from erpnext.setup.utils import get_exchange_rate
from seed import ensure
from worlds.resilient import ABBR, ADDRESSES, COMPANY, party

YEAR, MONTH = "2026", "March"
LAWYER, CLOUD = "Meera Trivedi", "Cirrusfield Cloud Inc"
LEGAL_BILL = "MT-009"
CLOUD_DATE, USD_RATE = "2026-03-10", 90
ITEMS = [
    # (item_code, sac)
    ("Legal Fees", "998212"),
    ("Cloud Backup Storage", "998315"),
]


def march():
    """The video's month: no bill from the lawyer yet, as the video books it."""
    masters()
    # The video books the lawyer's bill, so each run starts without it.
    take_back(LAWYER, LEGAL_BILL)
    # Sandbox would give the bill an e-Invoice on submit, which the e-Invoice page shows. The video turns it back on.
    automatic = frappe.db.get_single_value("GST Settings", "auto_generate_e_invoice")
    frappe.db.set_single_value("GST Settings", "auto_generate_e_invoice", 0)
    return {"bill_no": LEGAL_BILL, "automatic": automatic}


def march_stills():
    """The stills' month: both bills, the lawyer's as the video left it or made again, and a GSTR-3B of March."""
    docs = documents()
    docs["gstr3b"] = gstr3b()
    return docs


def documents():
    masters()
    # Sandbox gives a self-invoice an e-Invoice for any date; the e-Invoice page shows that, not this one.
    automatic = frappe.db.get_single_value("GST Settings", "auto_generate_e_invoice")
    frappe.db.set_single_value("GST Settings", "auto_generate_e_invoice", 0)
    legal = bill(LAWYER, LEGAL_BILL, "2026-03-05", "Legal Fees", 10000, "Input GST RCM In-state",
                 expense_account=f"Legal Expenses - {ABBR}")
    cloud = bill(CLOUD, "CF-86517", CLOUD_DATE, "Cloud Backup Storage", 500, "Input GST RCM Out-state",
                 currency="USD", expense_account=f"Miscellaneous Expenses - {ABBR}")
    frappe.db.set_single_value("GST Settings", "auto_generate_e_invoice", automatic)
    return {"legal": legal, "cloud": cloud}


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
    # A supplier abroad bills in dollars, at the rate an accountant records for the day.
    ensure(
        {"date": CLOUD_DATE, "from_currency": "USD", "to_currency": "INR"},
        {
            "doctype": "Currency Exchange",
            "date": CLOUD_DATE,
            "from_currency": "USD",
            "to_currency": "INR",
            "exchange_rate": USD_RATE,
            "for_buying": 1,
            "for_selling": 1,
        },
    )
    # The video picks the item on a new bill, so the item brings the expense account that the ledger shows.
    if not frappe.db.exists("Item Default", {"parent": "Legal Fees", "company": COMPANY}):
        item = frappe.get_doc("Item", "Legal Fees")
        item.append("item_defaults", {"company": COMPANY, "expense_account": f"Legal Expenses - {ABBR}"})
        item.save()


def bill(supplier, bill_no, date, item_code, rate, template, currency="INR", **item):
    """A submitted bill under reverse charge, made once."""
    filters = {"supplier": supplier, "bill_no": bill_no, "currency": currency, "docstatus": 1}
    if name := frappe.db.get_value("Purchase Invoice", filters):
        return name
    # The same bill in another currency is from an earlier version of this page.
    take_back(supplier, bill_no)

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
            "currency": currency,
            "conversion_rate": get_exchange_rate(currency, "INR", date, "for_buying"),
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


def take_back(supplier, bill_no):
    """Cancel and delete a bill, and a draft of it that a failed run left."""
    for name in frappe.get_all("Purchase Invoice", {"supplier": supplier, "bill_no": bill_no}, pluck="name"):
        doc = frappe.get_doc("Purchase Invoice", name)
        if doc.docstatus == 1:
            doc.cancel()
        frappe.delete_doc("Purchase Invoice", name, force=True)
