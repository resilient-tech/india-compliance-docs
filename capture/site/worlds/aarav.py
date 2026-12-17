"""Aarav Textiles, a Surat mill selling 5% GST fabric to buyers in and out of Gujarat.

Every party is made up. Its PAN has the digits 0000, which no real PAN has, and a 5th letter that matches the party name.
Add a story's parties and items here; scenario functions return the documents a story uses up.
"""

import frappe
from frappe.utils import getdate, today
from seed import ensure

from india_compliance.gst_india.constants.custom_fields import E_INVOICE_FIELDS, E_WAYBILL_FIELDS
from india_compliance.utils.custom_fields import toggle_custom_fields

COMPANY = "Aarav Textiles Pvt Ltd"
ABBR = "ATPL"

ADDRESSES = [
    # (title, gstin, line1, city, state, pincode)
    (COMPANY, "24AANCA0000J1Z8", "Plot 42, GIDC Pandesara", "Surat", "Gujarat", "394221"),
    ("Rangoli Apparels Pvt Ltd", "29AAFCR0000E1Z0", "18, 2nd Cross, Peenya Industrial Area", "Bengaluru", "Karnataka", "560058"),
    ("Rathi Fashions Pvt Ltd", "24AAGCR0000M1ZS", "B-204, Shivalik Arcade, CG Road", "Ahmedabad", "Gujarat", "380009"),
]

ITEMS = [
    # (item_code, hsn, rate per metre)
    ("Cotton Poplin 60s", "52083190", 185),
    ("Rayon Printed Fabric", "551614", 140),
]


def fy_start_year():
    date = getdate(today())
    return date.year if date.month > 3 else date.year - 1


def wizard():
    year = fy_start_year()
    return {
        "language": "English",
        "country": "India",
        "timezone": "Asia/Kolkata",
        "currency": "INR",
        "full_name": "Meera Shah",
        "company_name": COMPANY,
        "company_abbr": ABBR,
        "chart_of_accounts": "Standard",
        "fy_start_date": f"{year}-04-01",
        "fy_end_date": f"{year + 1}-03-31",
        "company_gstin": ADDRESSES[0][1],
        # Law: woven cotton and rayon fabric is taxed at 5%.
        "default_gst_rate": "5.0",
    }


def records():
    frappe.db.set_single_value(
        "GST Settings",
        {
            "sandbox_mode": 1,
            "enable_api": 1,
            "enable_e_invoice": 1,
            "e_invoice_applicable_from": f"{fy_start_year()}-04-01",
            "enable_e_waybill": 1,
        },
    )
    # set_single_value skips GST Settings' on_update, which shows the e-Invoice and e-Waybill fields on forms.
    toggle_custom_fields(E_INVOICE_FIELDS, True)
    toggle_custom_fields(E_WAYBILL_FIELDS, True)
    for title, gstin, line1, city, state, pincode in ADDRESSES:
        is_company = title == COMPANY
        if not is_company:
            ensure(
                title,
                {
                    "doctype": "Customer",
                    "customer_name": title,
                    "customer_type": "Company",
                    "customer_group": "Commercial",
                    "territory": "India",
                    "gstin": gstin,
                    "gst_category": "Registered Regular",
                },
            )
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
                "gst_category": "Registered Regular",
                "is_primary_address": 1,
                "is_shipping_address": 1,
                "is_your_company_address": int(is_company),
                "links": [{"link_doctype": "Company" if is_company else "Customer", "link_name": title}],
            },
        )

    ensure("Fabrics", {"doctype": "Item Group", "item_group_name": "Fabrics", "parent_item_group": "All Item Groups"})
    for item_code, hsn, rate in ITEMS:
        ensure(
            item_code,
            {
                "doctype": "Item",
                "item_code": item_code,
                "item_group": "Fabrics",
                "stock_uom": "Meter",
                "gst_hsn_code": hsn,
                "is_stock_item": 0,
                "taxes": [{"item_tax_template": f"GST 5% - {ABBR}"}],
            },
        )
        ensure(
            {"item_code": item_code, "price_list": "Standard Selling"},
            {"doctype": "Item Price", "item_code": item_code, "price_list": "Standard Selling", "price_list_rate": rate},
        )
