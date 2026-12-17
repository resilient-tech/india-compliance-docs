"""configuration/input_service_distribution: Aarav Textiles' ISD office shares 2 advertising bills with its branches.

The branches' GSTINs are on the company's own made-up PAN. The other stories of this world show 1 GSTIN for the company,
so each story of this page enables these records in its prepare function and runs disable() at its end.
"""

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from frappe.utils import add_days, today
from seed import ensure
from worlds.aarav import ABBR, ADDRESSES, COMPANY

BRANCHES = [
    # (title, gstin, gst_category, line1, city, state, pincode)
    ("ISD Office", "24AANCA0000J2Z7", "Input Service Distributor", "3rd Floor, Ratnadeep Arcade, Ring Road", "Surat", "Gujarat", "395002"),
    ("Bhiwandi Branch", "27AANCA0000J1Z2", "Registered Regular", "Gala 14, Kalher Compound", "Bhiwandi", "Maharashtra", "421302"),
    ("Tiruppur Branch", "33AANCA0000J1Z9", "Registered Regular", "27, Avinashi Road", "Tiruppur", "Tamil Nadu", "641602"),
    ("Panipat Branch", "06AANCA0000J1Z6", "Registered Regular", "Shed 9, Sector 25", "Panipat", "Haryana", "132103"),
]
MAIN, ISD = f"{COMPANY}-Billing", "ISD Office-Billing"
SUPPLIER = "Kesariya Adworks Pvt Ltd"
SUPPLIERS = [
    (SUPPLIER, "24AABCK0000L1Z6", "Registered Regular", "5, Sindhu Bhavan Road", "Ahmedabad", "Gujarat", "380059"),
    # The same ISD as a branch sees it when the ISD office is outside this ERPNext: an internal supplier.
    ("Aarav Textiles ISD Office", *BRANCHES[0][1:]),
]
INTERNAL_SUPPLIER = SUPPLIERS[1][0]
# The addresses that only this page shows.
TITLES = [b[0] for b in BRANCHES] + [INTERNAL_SUPPLIER]
ITEM = "Advertising Campaign"
# Fixed names, so a story can open a bill by its URL.
CAMPAIGN = ("PINV-26-00041", "KA-0184", 100000)
HOARDINGS = ("PINV-26-00042", "KA-0191", 40000)


def draft_bill():
    """The campaign bill before anyone puts the ISD address on it; the video does that."""
    _setup()
    _bill(*CAMPAIGN, MAIN)


def submitted_bills():
    _setup()
    for bill in (CAMPAIGN, HOARDINGS):
        _bill(*bill, ISD).submit()


def disable():
    """Returns the records it disabled, so a run on another site shows what was left enabled."""
    names = frappe.get_all("Address", filters={"address_title": ("in", TITLES), "disabled": 0}, pluck="name")
    if frappe.db.get_value("Supplier", INTERNAL_SUPPLIER, "disabled") == 0:
        names.append(INTERNAL_SUPPLIER)
    _toggle(1)
    return names


def _toggle(disabled):
    frappe.db.set_value("Address", {"address_title": ("in", TITLES)}, "disabled", disabled)
    frappe.db.set_value("Supplier", {"name": INTERNAL_SUPPLIER}, "disabled", disabled)


def _setup():
    for branch in BRANCHES:
        _address(branch, "Company", COMPANY)

    for supplier in SUPPLIERS:
        title, gstin, gst_category = supplier[:3]
        ensure(
            title,
            {
                "doctype": "Supplier",
                "supplier_name": title,
                "supplier_group": "Services",
                "gstin": gstin,
                "gst_category": gst_category,
                "is_internal_supplier": int(gst_category == "Input Service Distributor"),
            },
        )
        _address(supplier, "Supplier", title)
    _toggle(0)
    ensure(
        ITEM,
        {
            "doctype": "Item",
            "item_code": ITEM,
            "item_group": "Services",
            "stock_uom": "Nos",
            "gst_hsn_code": "998361",
            "is_stock_item": 0,
            "is_sales_item": 0,
            "taxes": [{"item_tax_template": f"GST 18% - {ABBR}"}],
        },
    )
    _clear()


def _address(party, link_doctype, link_name):
    title, gstin, gst_category, line1, city, state, pincode = party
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
            "country": "India",
            "gstin": gstin,
            "gst_category": gst_category,
            "is_your_company_address": int(link_doctype == "Company"),
            "links": [{"link_doctype": link_doctype, "link_name": link_name}],
        },
    )


def _clear():
    """Take back the last run's bills, their ISD invoices and the turnover they saved, so each run starts the same."""
    gstins = [ADDRESSES[0][1], *(b[1] for b in BRANCHES)]
    for doctype, filters in (
        ("ISD Recipient Invoice", {"company_gstin": ("in", gstins)}),
        ("ISD Distribution Invoice", {"company_gstin": ("in", gstins)}),
        ("Purchase Invoice", {"supplier": SUPPLIER}),
        ("Turnover Record", {"gstin": ("in", gstins)}),
    ):
        for name in frappe.get_all(doctype, filters=filters, order_by="creation desc", pluck="name"):
            doc = frappe.get_doc(doctype, name)
            if doc.docstatus == 1:
                doc.cancel()
            for ledger in ("GL Entry", "Payment Ledger Entry"):
                frappe.db.delete(ledger, {"voucher_no": name})
            doc.delete()
            # The next run reuses the name, and its activity would show this run's cancel.
            frappe.db.delete("Version", {"ref_doctype": doctype, "docname": name})
            frappe.db.delete("Comment", {"reference_doctype": doctype, "reference_name": name})


def _bill(name, bill_no, amount, billing_address):
    template = f"Input GST In-state - {ABBR}"
    taxes = get_taxes_and_charges("Purchase Taxes and Charges Template", template)
    for row in taxes:
        # This company's template has its usual 2.5%; the item's 18% sets the amounts, so show the rate that gives them.
        row["rate"] = 9
    doc = frappe.get_doc(
        {
            "doctype": "Purchase Invoice",
            "company": COMPANY,
            "supplier": SUPPLIER,
            "supplier_address": f"{SUPPLIER}-Billing",
            "billing_address": billing_address,
            # The ISD shares a bill in the month of the bill, and the dialog starts from today.
            "posting_date": today(),
            "due_date": add_days(today(), 30),
            "bill_no": bill_no,
            "bill_date": today(),
            "items": [{"item_code": ITEM, "qty": 1, "rate": amount}],
            "taxes_and_charges": template,
            "taxes": taxes,
        }
    )
    doc.set_missing_values()
    return doc.insert(set_name=name)
