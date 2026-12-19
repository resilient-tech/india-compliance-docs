"""blog/e-commerce-in-gstr-1: Aarav Textiles sells fabric to 2 shoppers through a made-up online marketplace in June 2026.

June 2026 is a month no other Aarav page reads. Sales through e-commerce operators are on in GST Settings only while
the story runs: other pages show the forms without the E-commerce GSTIN field, so the story turns it off when it ends.
"""

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from seed import ensure
from worlds.aarav import ABBR, ADDRESSES, COMPANY

# Made up: the marketplace's GSTIN for TCS has a C where a regular GSTIN has a Z, and the digits 0000 in its PAN.
OPERATOR_GSTIN = "24AAKCB0000L1CH"
SHOPPERS = [
    # (name, line1, city, state, pincode)
    ("Kavya Iyer", "14, Sahjanand Society, Navrangpura", "Ahmedabad", "Gujarat", "380009"),
    ("Nikhil Rao", "B-7, Kalpataru Residency, Aundh", "Pune", "Maharashtra", "411007"),
]
# (shopper, date, item, metres, rate, template): 40 m at ₹185 is ₹7,400 with CGST and SGST of ₹185 each;
# 50 m at ₹140 is ₹7,000 with IGST of ₹350.
SALES = [
    ("Kavya Iyer", "2026-06-08", "Cotton Poplin 60s", 40, 185, f"Output GST In-state - {ABBR}"),
    ("Nikhil Rao", "2026-06-17", "Rayon Printed Fabric", 50, 140, f"Output GST Out-state - {ABBR}"),
]
JUNE = ("2026-06-01", "2026-06-30")


def switch(on):
    frappe.db.set_single_value("GST Settings", "enable_sales_through_ecommerce_operators", int(on))
    # The browser reads GST Settings from the cached boot info, which set_single_value leaves as it was.
    frappe.clear_document_cache("GST Settings", "GST Settings")
    frappe.cache.delete_key("bootinfo")


def shoppers():
    for name, line1, city, state, pincode in SHOPPERS:
        ensure(
            name,
            {
                "doctype": "Customer",
                "customer_name": name,
                "customer_type": "Individual",
                "customer_group": "Individual",
                "territory": "India",
                "gst_category": "Unregistered",
            },
        )
        ensure(
            {"address_title": name},
            {
                "doctype": "Address",
                "address_title": name,
                "address_type": "Billing",
                "address_line1": line1,
                "city": city,
                "state": state,
                "pincode": pincode,
                "country": "India",
                "gst_category": "Unregistered",
                "is_primary_address": 1,
                "is_shipping_address": 1,
                "links": [{"link_doctype": "Customer", "link_name": name}],
            },
        )


def june():
    """The 2 sales through the marketplace, made once. Returns the first, which the story opens."""
    switch(True)
    shoppers()
    names = []
    for customer, date, item_code, qty, rate, template in SALES:
        name = frappe.db.get_value("Sales Invoice", {"customer": customer, "posting_date": date, "docstatus": 1})
        if not name:
            invoice = frappe.get_doc(
                {
                    "doctype": "Sales Invoice",
                    "company": COMPANY,
                    "customer": customer,
                    "set_posting_time": 1,
                    "posting_date": date,
                    "due_date": date,
                    "ecommerce_gstin": OPERATOR_GSTIN,
                    "taxes_and_charges": template,
                    "taxes": get_taxes_and_charges("Sales Taxes and Charges Template", template),
                    "items": [{"item_code": item_code, "qty": qty, "rate": rate}],
                }
            ).insert()
            invoice.submit()
            name = invoice.name
        names.append(name)
    gstr1()
    return {"invoice": names[0], "month": "June", "year": "2026"}


def gstr1():
    """June's GSTR-1 from the books. Generate on the form would queue it, and the demo bench has no worker."""
    from india_compliance.gst_india.doctype.gst_return_log.gst_return_log import get_gst_return_log

    log = get_gst_return_log(f"GSTR1-062026-{ADDRESSES[0][1]}", company=COMPANY, filing_preference="Monthly")
    log.remove_json_for("books")
    log.db_set({"filing_status": "Not Filed", "filing_preference": "Monthly", "is_latest_data": 1})
    log.generate_gstr1_data(
        frappe._dict(
            company=COMPANY, company_gstin=log.gstin, month_or_quarter="June", year="2026", filing_preference="Monthly"
        )
    )
    # Also clears an "In Progress" that a Generate click left on a bench without a worker.
    log.db_set({"generation_status": "Generated", "is_latest_data": 1})
