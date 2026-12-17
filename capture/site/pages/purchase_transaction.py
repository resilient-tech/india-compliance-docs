"""configuration/purchase_transaction: Resilient Tech's bills from 1 to 15 December 2026.

The GSTR-9 page reads the whole year, so each story takes back what it books: `undo` lists it, and `take_back` clears
what a failed run left.
"""

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from seed import ensure
from worlds.resilient import ABBR, COMPANY, OOS_SUPPLIER, party, reco_parties

from india_compliance.gst_india.doctype.bill_of_entry.bill_of_entry import make_bill_of_entry

HOSTING_BILL = "FT/26-27/0687"
RENT, PANTRY, ADVOCATE = "Atulya Spaces LLP", "Rudra Facility Services Pvt Ltd", "Meera Trivedi"
RENT_BILL, PANTRY_BILL, LEGAL_BILL, IMPORT_BILL = "AS/26-27/009", "RFS/2627/0318", "MT-014", "LD-2298"
BANK, BANK_GSTIN, FOREX_BILL = "Aranya Bank Ltd", "24AABCA0000K1ZI", "FX-2612-0045"
BILLS = (HOSTING_BILL, RENT_BILL, PANTRY_BILL, LEGAL_BILL, IMPORT_BILL, FOREX_BILL)
SUPPLIERS = [
    # (title, country, gst_category, gstin, line1, city, state, pincode)
    (ADVOCATE, "India", "Unregistered", "", "3, Race Course Circle", "Vadodara", "Gujarat", "390007"),
    (OOS_SUPPLIER, "Singapore", "Overseas", "", "71 Ayer Rajah Crescent", "Singapore", "", "139951"),
    (BANK, "India", "Registered Regular", BANK_GSTIN, "12, Productivity Road, Alkapuri", "Vadodara", "Gujarat", "390007"),
]
CURRENT_ACCOUNT = f"Current Account - {ABBR}"
# Rule 32(2)(b)(i): 1% of ₹90,000, the rupees for USD 1,000 at ₹90.
FOREX_VALUE = 900
ITEMS = [
    # (item_code, hsn, GST rate, extra)
    ("Laptop", "84713010", 18,
     {"is_fixed_asset": 1, "asset_category": "Computers", "auto_create_assets": 1, "asset_naming_series": "ACC-ASS-.YYYY.-"}),
    ("Legal Fees", "998212", 18, {}),
    # Food for the team is blocked credit under Section 17(5)(b), and gifts are under Section 17(5)(h).
    ("Team Lunch", "996331", 0, {"is_ineligible_for_itc": 1, "is_sales_item": 0}),
    ("Wireless Earbuds", "85183000", 18, {"is_stock_item": 1, "is_ineligible_for_itc": 1}),
    ("Forex Conversion Charges", "997157", 18, {"is_sales_item": 0}),
]


def hosting_bill():
    """The video books this bill itself."""
    take_back()
    return {"bill_no": HOSTING_BILL}


def december():
    """Drafts for rent and legal fees, a submitted bill with blocked ITC, and an import with its Bill of Entry."""
    take_back()
    masters()

    rent = bill(RENT, RENT_BILL, "2026-12-01", "Input GST In-state",
                [{"item_code": "Office Rent", "rate": 50000, "expense_account": f"Office Rent - {ABBR}"}])
    legal = bill(ADVOCATE, LEGAL_BILL, "2026-12-02", "Input GST RCM In-state",
                 [{"item_code": "Legal Fees", "rate": 10000, "expense_account": f"Legal Expenses - {ABBR}"}],
                 is_reverse_charge=1)
    blocked = bill(PANTRY, PANTRY_BILL, "2026-12-04", "Input GST In-state",
                   [{"item_code": "Housekeeping", "rate": 10000, "expense_account": f"Office Maintenance Expenses - {ABBR}"},
                    {"item_code": "Team Lunch", "rate": 8000, "expense_account": f"Entertainment Expenses - {ABBR}",
                     "item_tax_template": f"GST 5% - {ABBR}"}])
    blocked.submit()

    gifts = bill(OOS_SUPPLIER, IMPORT_BILL, "2026-12-07", None,
                 [{"item_code": "Wireless Earbuds", "qty": 20, "rate": 2000, "warehouse": f"Stores - {ABBR}"}],
                 update_stock=1)
    gifts.submit()
    boe = make_bill_of_entry(gifts.name)
    boe.update({"posting_date": "2026-12-09", "bill_of_entry_no": "4602318", "bill_of_entry_date": "2026-12-09"})
    boe.items[0].customs_duty = 4000
    boe.insert()
    boe.submit()

    forex = forex_bill()

    return {
        "rent": rent.name,
        "legal": legal.name,
        "blocked": blocked.name,
        "boe": boe.name,
        "forex": forex.name,
        "undo": [[doc.doctype, doc.name, doc.docstatus] for doc in (forex, boe, gifts, blocked, legal, rent)],
    }


def forex_bill():
    """The bank's GST on converting a client's USD 1,000: the charges come off again, so the bill is the GST alone."""
    doc = bill(BANK, FOREX_BILL, "2026-12-08", "Input GST In-state",
               [{"item_code": "Forex Conversion Charges", "rate": FOREX_VALUE, "expense_account": f"Bank Charges - {ABBR}"}])
    # The bank has already debited the GST.
    doc.update({"is_paid": 1, "cash_bank_account": CURRENT_ACCOUNT})
    doc.append(
        "taxes",
        {
            "charge_type": "Actual",
            "account_head": f"Bank Charges - {ABBR}",
            "description": "Forex Conversion Charges",
            "tax_amount": FOREX_VALUE,
            "add_deduct_tax": "Deduct",
            "category": "Total",
        },
    )
    doc.save()
    doc.submit()
    return doc


def masters():
    reco_parties()
    ensure(
        CURRENT_ACCOUNT,
        {
            "doctype": "Account",
            "account_name": "Current Account",
            "parent_account": f"Bank Accounts - {ABBR}",
            "account_type": "Bank",
            "company": COMPANY,
        },
    )
    ensure(BANK_GSTIN, {"doctype": "GSTIN", "gstin": BANK_GSTIN, "status": "Active"})
    ensure(
        "Computers",
        {
            "doctype": "Asset Category",
            "asset_category_name": "Computers",
            "accounts": [{"company_name": COMPANY, "fixed_asset_account": f"Electronic Equipment - {ABBR}"}],
        },
    )
    for title, country, gst_category, gstin, line1, city, state, pincode in SUPPLIERS:
        ensure(title, party(title, "Supplier", gstin, gst_category, country))
        ensure(
            {"address_title": title},
            {
                "doctype": "Address",
                "address_title": title,
                "address_type": "Billing",
                "address_line1": line1,
                "city": city,
                "state": state,
                "pincode": pincode,
                "country": country,
                "gstin": gstin,
                "gst_category": gst_category,
                "is_primary_address": 1,
                "links": [{"link_doctype": "Supplier", "link_name": title}],
            },
        )
    frappe.db.set_value("Supplier", ADVOCATE, "is_reverse_charge_applicable", 1)

    for item_code, hsn, rate, extra in ITEMS:
        ensure(
            item_code,
            {
                "doctype": "Item",
                "item_code": item_code,
                "item_group": "Services" if hsn.startswith("99") else "Products",
                "stock_uom": "Nos",
                "gst_hsn_code": hsn,
                "is_stock_item": 0,
                "taxes": [{"item_tax_template": f"GST {rate}% - {ABBR}"}] if rate else [],
                **extra,
            },
        )


def bill(supplier, bill_no, date, template, items, **fields):
    """A saved draft, with the taxes of its template."""
    template = template and f"{template} - {ABBR}"
    return frappe.get_doc(
        {
            "doctype": "Purchase Invoice",
            "company": COMPANY,
            "supplier": supplier,
            "set_posting_time": 1,
            "posting_date": date,
            "due_date": "2026-12-31",
            "bill_no": bill_no,
            "bill_date": date,
            "items": [{"qty": 1, **item} for item in items],
            "taxes_and_charges": template,
            "taxes": get_taxes_and_charges("Purchase Taxes and Charges Template", template) if template else [],
            **fields,
        }
    ).insert()


def take_back():
    filters = {"bill_no": ("in", BILLS), "docstatus": ("<", 2)}
    for name in frappe.get_all("Purchase Invoice", filters=filters, pluck="name"):
        for boe in frappe.get_all("Bill of Entry", {"purchase_invoice": name, "docstatus": ("<", 2)}, pluck="name"):
            remove("Bill of Entry", boe)
        remove("Purchase Invoice", name)


def remove(doctype, name):
    doc = frappe.get_doc(doctype, name)
    doc.cancel() if doc.docstatus else doc.delete()
