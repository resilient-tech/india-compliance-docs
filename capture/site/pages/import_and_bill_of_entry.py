"""configuration/import_and_bill_of_entry: Resilient Tech's imports from Lumenport Devices in January 2026, billed in USD.

The headsets are an office expense. The label printers go into stock, so a Landed Cost Voucher adds their customs duty.
January 2026 is in the year before the one the GSTR-9 page reads, so these documents stay on the site.
"""

import frappe
from erpnext.accounts.doctype.payment_entry.payment_entry import get_payment_entry
from frappe.utils import add_days
from seed import ensure
from worlds.resilient import ABBR, ADDRESSES, COMPANY, OOS_SUPPLIER, party

from india_compliance.gst_india.doctype.bill_of_entry.bill_of_entry import (
    make_bill_of_entry,
    make_journal_entry_for_payment,
    make_landed_cost_voucher,
)

SUPPLIER_ADDRESS, COMPANY_ADDRESS = f"{OOS_SUPPLIER}-Billing", f"{COMPANY}-Billing"
BANK = f"Current Account - {ABBR}"
ITEMS = [
    # (item_code, hsn, extra), all at 18%; Headset as the reports page defines it.
    ("Headset", "85183000", {"is_stock_item": 0}),
    ("Label Printer", "84433290", {"is_stock_item": 1, "is_sales_item": 1}),
]
# Rupees to the US dollar in January 2026: the Bill of Entry values each bill in rupees at this rate.
USD_RATE = 90
# Each import: (bill no, bill date, item, qty, rate in USD, Bill of Entry no, its date, customs duty in rupees)
HEADSETS = ("LD-2163", "2026-01-05", "Headset", 20, 30, "4213876", "2026-01-12", 10800)
PRINTERS = ("LD-2171", "2026-01-14", "Label Printer", 10, 100, "4226519", "2026-01-20", 9000)
GSTR3B = f"GSTR3B-January-2026-{ADDRESSES[0][2]}"
# A fixed name far above the series, so the video's url opens the bill for the headsets.
HEADSETS_BILL = "PINV-26-00601"


def video():
    """The submitted bill for the headsets, with no Bill of Entry yet: the video creates it."""
    masters()
    bill = import_bill(*HEADSETS[:5], name=HEADSETS_BILL)
    for boe in frappe.get_all("Bill of Entry Item", {"purchase_invoice": bill}, pluck="parent", distinct=True):
        remove_bill_of_entry(boe)
    _, _, _, _, _, boe_no, boe_date, duty = HEADSETS
    return {"bill": bill, "boe_no": boe_no, "boe_date": boe_date, "duty": duty}


def january():
    """Both imports with their Bills of Entry, the payment to customs, the Landed Cost Voucher and January's GSTR-3B."""
    masters()
    headsets = import_bill(*HEADSETS[:5], name=HEADSETS_BILL)
    boe = bill_of_entry(headsets, *HEADSETS[5:])
    payment = pay_customs(boe)

    printers = import_bill(*PRINTERS[:5], update_stock=1, warehouse=f"Stores - {ABBR}")
    printers_boe = bill_of_entry(printers, *PRINTERS[5:])
    landed_cost = landed_cost_voucher(printers_boe, PRINTERS[6])

    # A second report for the month is refused, so make it again from the books.
    if frappe.db.exists("GSTR 3B Report", GSTR3B):
        frappe.delete_doc("GSTR 3B Report", GSTR3B, force=True)
    frappe.get_doc(
        {
            "doctype": "GSTR 3B Report",
            "company": COMPANY,
            "company_gstin": ADDRESSES[0][2],
            "year": "2026",
            "month_or_quarter": "January",
        }
    ).insert()

    return {
        "bill": headsets,
        "boe": boe,
        "payment": payment,
        "printers": printers,
        "printers_boe": printers_boe,
        "landed_cost": landed_cost,
        "gstr3b": GSTR3B,
    }


def masters():
    # The bills are in USD, and Lumenport stays in the rupee Creditors account.
    frappe.db.set_single_value("Accounts Settings", "allow_multi_currency_invoices_against_single_party_account", 1)
    # The site starts in April 2026, and January 2026 is in the year before.
    ensure(
        "2025-2026",
        {"doctype": "Fiscal Year", "year": "2025-2026", "year_start_date": "2025-04-01", "year_end_date": "2026-03-31"},
    )
    ensure(OOS_SUPPLIER, party(OOS_SUPPLIER, "Supplier", "", "Overseas", "Singapore"))
    ensure(
        {"address_title": OOS_SUPPLIER},
        {
            "doctype": "Address",
            "address_title": OOS_SUPPLIER,
            "address_type": "Billing",
            "address_line1": "71 Ayer Rajah Crescent",
            "city": "Singapore",
            "pincode": "139951",
            "country": "Singapore",
            "gst_category": "Overseas",
            "is_primary_address": 1,
            "links": [{"link_doctype": "Supplier", "link_name": OOS_SUPPLIER}],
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
    for item_code, hsn, extra in ITEMS:
        ensure(
            item_code,
            {
                "doctype": "Item",
                "item_code": item_code,
                "item_group": "Products",
                "stock_uom": "Nos",
                "gst_hsn_code": hsn,
                "taxes": [{"item_tax_template": f"GST 18% - {ABBR}"}],
                **extra,
            },
        )


def import_bill(bill_no, date, item_code, qty, rate, name=None, **fields):
    """Submit the supplier's bill once. India Compliance leaves out the GST, because customs charges it."""
    filters = {"supplier": OOS_SUPPLIER, "bill_no": bill_no, "docstatus": 1}
    if existing := frappe.db.get_value("Purchase Invoice", filters):
        return existing

    item = {"item_code": item_code, "qty": qty, "rate": rate}
    if not fields.get("update_stock"):
        item["expense_account"] = f"Office Maintenance Expenses - {ABBR}"
    if warehouse := fields.pop("warehouse", None):
        item["warehouse"] = warehouse

    doc = frappe.get_doc(
        {
            "doctype": "Purchase Invoice",
            "company": COMPANY,
            "supplier": OOS_SUPPLIER,
            "supplier_address": SUPPLIER_ADDRESS,
            "billing_address": COMPANY_ADDRESS,
            "currency": "USD",
            "conversion_rate": USD_RATE,
            "set_posting_time": 1,
            "posting_date": date,
            "due_date": date,
            "bill_no": bill_no,
            "bill_date": date,
            "items": [item],
            **fields,
        }
    ).insert(set_name=name)
    doc.submit()
    pay_supplier(doc, date)
    return doc.name


def pay_supplier(bill, date):
    """Pay Lumenport 4 days after its bill, so the bill does not show as overdue."""
    payment = get_payment_entry("Purchase Invoice", bill.name, bank_account=BANK)
    payment.update(
        {"posting_date": add_days(date, 4), "reference_no": f"SWIFT-{bill.bill_no}", "reference_date": add_days(date, 4)}
    )
    payment.insert()
    payment.submit()


def bill_of_entry(bill, boe_no, date, duty):
    """Submit the Bill of Entry of the bill once."""
    if name := frappe.db.get_value("Bill of Entry", {"bill_of_entry_no": boe_no, "docstatus": 1}):
        return name

    boe = make_bill_of_entry(bill)
    boe.update({"posting_date": date, "bill_of_entry_no": boe_no, "bill_of_entry_date": date})
    boe.items[0].customs_duty = duty
    boe.insert()
    boe.submit()
    return boe.name


def pay_customs(boe):
    """Pay customs from the bank on the day of the Bill of Entry, once."""
    filters = {"reference_type": "Bill of Entry", "reference_name": boe, "docstatus": 1}
    if name := frappe.db.get_value("Journal Entry Account", filters, "parent"):
        return name

    date, boe_no = frappe.db.get_value("Bill of Entry", boe, ["bill_of_entry_date", "bill_of_entry_no"])
    payment = make_journal_entry_for_payment(boe)
    payment.update({"posting_date": date, "cheque_no": boe_no, "cheque_date": date})
    payment.accounts[1].account = BANK
    payment.insert()
    payment.submit()
    return payment.name


def landed_cost_voucher(boe, date):
    """Add the customs duty to the value of the printers in stock, once."""
    filters = {"receipt_document": frappe.db.get_value("Bill of Entry Item", {"parent": boe}, "purchase_invoice"), "docstatus": 1}
    if name := frappe.db.get_value("Landed Cost Purchase Receipt", filters, "parent"):
        return name

    voucher = make_landed_cost_voucher(boe)
    voucher.posting_date = date
    voucher.insert()
    voucher.submit()
    return voucher.name


def remove_bill_of_entry(name):
    """Take back a Bill of Entry of this page, and its payment first."""
    filters = {"reference_type": "Bill of Entry", "reference_name": name, "docstatus": ("<", 2)}
    for payment in frappe.get_all("Journal Entry Account", filters, pluck="parent", distinct=True):
        remove("Journal Entry", payment)
    remove("Bill of Entry", name)


def remove(doctype, name):
    doc = frappe.get_doc(doctype, name)
    if doc.docstatus == 1:
        doc.cancel()
    frappe.delete_doc(doctype, name, force=True)
    # The next document takes the same name, and would show this one's activity in the video.
    frappe.db.delete("Version", {"ref_doctype": doctype, "docname": name})
    frappe.db.delete("Comment", {"reference_doctype": doctype, "reference_name": name})
