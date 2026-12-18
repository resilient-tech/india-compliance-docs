"""miscellaneous/gstin_verification, status on an invoice: a bill from Sarthak Printers, whose GSTIN was cancelled on 30 Sep 2026.

The site runs in sandbox mode, which never asks the GST Portal, so the status is the GSTIN record below, checked today.
"""

import frappe
from frappe.utils import now_datetime
from seed import ensure
from worlds.resilient import ABBR, party

SUPPLIER, GSTIN = "Sarthak Printers", "24AAKFS0000P1ZB"
CANCELLED_ON = "2026-09-30"
ITEM = "Brochure Printing"


def documents():
    ensure(GSTIN, {"doctype": "GSTIN", "gstin": GSTIN, "status": "Cancelled", "registration_date": "2019-06-01",
                   "cancelled_date": CANCELLED_ON})
    # Checked today, so India Compliance uses this status and does not ask again.
    frappe.db.set_value("GSTIN", GSTIN, "last_updated_on", now_datetime())
    ensure(SUPPLIER, party(SUPPLIER, "Supplier", GSTIN, "Registered Regular", "India"))
    ensure(
        {"address_title": SUPPLIER},
        {
            "doctype": "Address",
            "address_title": SUPPLIER,
            "address_type": "Billing",
            "address_line1": "Shop 6, Raopura Main Road",
            "city": "Vadodara",
            "state": "Gujarat",
            "pincode": "390001",
            "country": "India",
            "gstin": GSTIN,
            "gst_category": "Registered Regular",
            "is_primary_address": 1,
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
            "gst_hsn_code": "998912",
            "taxes": [{"item_tax_template": f"GST 18% - {ABBR}"}],
        },
    )
    return {"supplier": SUPPLIER, "gstin": GSTIN, "item": ITEM}
