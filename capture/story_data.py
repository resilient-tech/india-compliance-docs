"""Recording site for docs captures: a Surat textile mill billing buyers in and out of Gujarat.

Run on a fresh site with erpnext + india_compliance, so nothing named _Test ever shows on screen.
GSTINs come from India Compliance's public test records; each PAN's 5th letter matches the party name.
    PYTHONPATH=/path/to/capture bench --site icdocs.localhost execute "__import__('story_data').run"
Safe to re-run: existing records are skipped.
"""

import frappe
from frappe.desk.page.setup_wizard.setup_wizard import setup_complete
from frappe.utils import getdate, today

COMPANY = "Aarav Textiles Pvt Ltd"
ABBR = "ATPL"

ADDRESSES = [
    # (title, gstin, line1, city, state, pincode)
    (COMPANY, "24AANCA4892J1Z8", "Plot 42, GIDC Pandesara", "Surat", "Gujarat", "394221"),
    ("Rangoli Apparels Pvt Ltd", "29AABCR1718E1ZL", "18, 2nd Cross, Peenya Industrial Area", "Bengaluru", "Karnataka", "560058"),
    ("Rathi Fashions Pvt Ltd", "24AABCR6898M1ZN", "B-204, Shivalik Arcade, CG Road", "Ahmedabad", "Gujarat", "380009"),
]

ITEMS = [
    # (item_code, hsn, rate per metre)
    ("Cotton Poplin 60s", "52083190", 185),
    ("Rayon Printed Fabric", "551614", 140),
]


def run():
    if not frappe.db.exists("Company", COMPANY):
        setup_site()
    for title, gstin, line1, city, state, pincode in ADDRESSES:
        if title != COMPANY:
            make_customer(title, gstin)
        make_address(title, gstin, line1, city, state, pincode)
    if not frappe.db.exists("Item Group", "Fabrics"):
        frappe.get_doc({"doctype": "Item Group", "item_group_name": "Fabrics", "parent_item_group": "All Item Groups"}).insert()
    for item_code, hsn, rate in ITEMS:
        make_item(item_code, hsn, rate)
    frappe.db.commit()
    print("Story data ready:", COMPANY)


def setup_site():
    # Sandbox first, so the wizard never calls the live GST portal.
    frappe.db.set_single_value("GST Settings", "sandbox_mode", 1)
    year = getdate(today()).year if getdate(today()).month > 3 else getdate(today()).year - 1
    setup_complete(
        {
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
    )
    frappe.db.set_single_value(
        "GST Settings",
        {
            "sandbox_mode": 1,
            "enable_api": 1,
            "enable_e_invoice": 1,
            "e_invoice_applicable_from": f"{year}-04-01",
            "enable_e_waybill": 1,
        },
    )


def make_customer(name, gstin):
    if frappe.db.exists("Customer", name):
        return
    frappe.get_doc(
        {
            "doctype": "Customer",
            "customer_name": name,
            "customer_type": "Company",
            "customer_group": "Commercial",
            "territory": "India",
            "gstin": gstin,
            "gst_category": "Registered Regular",
        }
    ).insert()


def make_address(title, gstin, line1, city, state, pincode):
    if frappe.db.exists("Address", {"address_title": title}):
        return
    is_company = title == COMPANY
    frappe.get_doc(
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
        }
    ).insert()


def make_item(item_code, hsn, rate):
    if frappe.db.exists("Item", item_code):
        return
    frappe.get_doc(
        {
            "doctype": "Item",
            "item_code": item_code,
            "item_group": "Fabrics",
            "stock_uom": "Meter",
            "gst_hsn_code": hsn,
            "is_stock_item": 0,
            "taxes": [{"item_tax_template": f"GST 5% - {ABBR}"}],
        }
    ).insert()
    frappe.get_doc(
        {"doctype": "Item Price", "item_code": item_code, "price_list": "Standard Selling", "price_list_rate": rate}
    ).insert()
