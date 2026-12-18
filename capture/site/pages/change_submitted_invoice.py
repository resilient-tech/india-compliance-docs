"""miscellaneous/change_submitted_invoice: a consulting bill from Vistaar Consulting, booked against the wrong office of the supplier.

The bill came from the Bengaluru office, but it was submitted with the Mumbai address. Consulting is supplied where the buyer is, Gujarat,
so from either office the tax stays IGST
and India Compliance lets the address change after submit. Every run puts the Mumbai address back.
"""

import frappe
from seed import ensure
from worlds.resilient import ABBR, ADDRESSES, COMPANY, party

SUPPLIER = "Vistaar Consulting Pvt Ltd"
# The same company in 2 states, so 2 GSTINs on 1 PAN.
MUMBAI, BENGALURU = f"{SUPPLIER}-Billing", f"{SUPPLIER}-Office"
OFFICES = [
    # (address_type, gstin, line1, city, state, pincode, primary)
    ("Billing", "27AAECV0000K1ZO", "7th Floor, Kamala Mills Compound, Lower Parel", "Mumbai", "Maharashtra", "400013", 1),
    ("Office", "29AAECV0000K1ZK", "3rd Floor, 80 Feet Road, Indiranagar", "Bengaluru", "Karnataka", "560038", 0),
]
ITEM = "Management Consulting"
BILL = "PINV-26-01201"
BILL_NO, BILL_DATE, AMOUNT = "VC/BLR/1182", "2026-12-04", 20000


def masters():
    ensure(SUPPLIER, party(SUPPLIER, "Supplier", OFFICES[0][1], "Registered Regular", "India"))
    for address_type, gstin, line1, city, state, pincode, primary in OFFICES:
        ensure(
            f"{SUPPLIER}-{address_type}",
            {
                "doctype": "Address",
                "address_title": SUPPLIER,
                "address_type": address_type,
                "address_line1": line1,
                "city": city,
                "state": state,
                "pincode": pincode,
                "country": "India",
                "gstin": gstin,
                "gst_category": "Registered Regular",
                "is_primary_address": primary,
                "links": [{"link_doctype": "Supplier", "link_name": SUPPLIER}],
            },
        )
    ensure(
        ITEM,
        {
            "doctype": "Item",
            "item_code": ITEM,
            "item_group": "Services",
            "stock_uom": "Nos",
            "is_stock_item": 0,
            "gst_hsn_code": "998311",
            "taxes": [{"item_tax_template": f"GST 18% - {ABBR}"}],
        },
    )


def bill():
    """Submit the bill once with the Mumbai address; on a re-run, put the Mumbai address back."""
    # An earlier version of this page billed a meeting room from another supplier under the same name.
    if frappe.db.get_value("Purchase Invoice", BILL, "supplier") not in (None, SUPPLIER):
        old = frappe.get_doc("Purchase Invoice", BILL)
        if old.docstatus == 1:
            old.cancel()
        frappe.delete_doc("Purchase Invoice", BILL, force=True)
    if frappe.db.exists("Purchase Invoice", BILL):
        frappe.db.set_value(
            "Purchase Invoice",
            BILL,
            {"supplier_address": MUMBAI, "supplier_gstin": OFFICES[0][1],
             "address_display": frappe.get_doc("Address", MUMBAI).get_display()},
        )
        return BILL

    head = frappe.get_all(
        "GST Account",
        filters={"parenttype": "GST Settings", "company": COMPANY, "account_type": "Input"},
        pluck="igst_account",
    )[0]
    frappe.get_doc(
        {
            "doctype": "Purchase Invoice",
            "company": COMPANY,
            "supplier": SUPPLIER,
            "supplier_address": MUMBAI,
            "billing_address": f"{COMPANY}-Billing",
            "shipping_address": f"{COMPANY}-Billing",
            "set_posting_time": 1,
            "posting_date": BILL_DATE,
            "due_date": BILL_DATE,
            "bill_no": BILL_NO,
            "bill_date": BILL_DATE,
            "items": [{"item_code": ITEM, "qty": 1, "rate": AMOUNT}],
            "taxes": [{"charge_type": "On Net Total", "account_head": head, "description": "IGST", "rate": 18}],
        }
    ).insert(set_name=BILL).submit()
    return BILL


def documents():
    masters()
    return {"bill": bill(), "bengaluru": BENGALURU, "company_gstin": ADDRESSES[0][2]}
