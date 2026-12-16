"""Resilient Tech LLP, a Vadodara firm selling ERPNext implementation and support at 18% GST, with Frappe as a supplier."""

# Only Resilient Tech and Frappe are real. Every other party is made up, with a GSTIN from India Compliance's
# public test records, and each PAN's 5th letter matches the party name.
# Add a story's parties and items here. Scenario functions return the documents a story uses up.

import frappe
from frappe.utils import getdate, today
from seed import ensure

from india_compliance.gst_india.constants.custom_fields import E_INVOICE_FIELDS, E_WAYBILL_FIELDS
from india_compliance.utils.custom_fields import toggle_custom_fields

COMPANY = "Resilient Tech LLP"
ABBR = "RTL"

ADDRESSES = [
    # (title, doctype, gstin, gst_category, line1, city, state, pincode, country)
    (COMPANY, "Company", "24ABGFR8461H1ZY", "Registered Regular",
     "101, Deepam Signature, Jetalpur Road, Alkapuri", "Vadodara", "Gujarat", "390020", "India"),
    ("Frappe Technologies Pvt Ltd", "Supplier", "27AAACW8099E1ZX", "Registered Regular",
     "C/205, Neelkanth Business Park, Vidyavihar West", "Mumbai", "Maharashtra", "400086", "India"),
    ("Tanvi Agro Foods LLP", "Customer", "24AADFT5917A1ZK", "Registered Regular",
     "12, Sarkhej Bavla Highway, Changodar", "Ahmedabad", "Gujarat", "382213", "India"),
    ("Malnad Silkweave Pvt Ltd", "Customer", "29AAHCM7727Q1ZI", "Registered Regular",
     "41, KRS Road, Metagalli Industrial Area", "Mysuru", "Karnataka", "570016", "India"),
    ("Cirrusfield Cloud Inc", "Supplier", "", "Overseas", "500 Howard Street, Suite 300", "San Francisco", "California", "94105", "United States"),
    ("Harbourline Logistics Ltd", "Customer", "", "Overseas", "18 Canary Wharf Road", "London", "", "E14 5AB", "United Kingdom"),
    ("Chirag Chauhan", "Supplier", "", "Unregistered", "B-14, Satyam Society, Naranpura", "Ahmedabad", "Gujarat", "380013", "India"),
]

# Unregistered contractors carry a PAN for TDS.
PANS = {"Chirag Chauhan": "AQTPC8950E"}

ITEMS = [
    # (item_code, sac, rate)
    ("ERPNext Implementation", "998314", 100000),
    ("Annual Support", "998313", 60000),
    ("Frappe Cloud Hosting", "998315", 25000),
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
        "full_name": "Riya Desai",
        "company_name": COMPANY,
        "company_abbr": ABBR,
        "chart_of_accounts": "Standard",
        "fy_start_date": f"{year}-04-01",
        "fy_end_date": f"{year + 1}-03-31",
        "company_gstin": ADDRESSES[0][2],
        # Every service in this story carries 18% GST.
        "default_gst_rate": "18.0",
    }


def party(title, doctype, gstin, gst_category, country):
    if doctype == "Customer":
        return {
            "doctype": "Customer",
            "customer_name": title,
            "customer_type": "Company",
            "customer_group": "Commercial",
            "territory": "India" if country == "India" else "Rest Of The World",
            "gstin": gstin,
            "gst_category": gst_category,
        }
    return {
        "doctype": "Supplier",
        "supplier_name": title,
        "supplier_type": "Individual" if title in PANS else "Company",
        "supplier_group": "Services",
        "country": country,
        "gstin": gstin,
        "pan": PANS.get(title),
        "gst_category": gst_category,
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
            # Cirrusfield bills Resilient Tech from San Francisco.
            "enable_overseas_transactions": 1,
        },
    )
    # set_single_value skips GST Settings' on_update, which shows the e-Invoice and e-Waybill fields on forms.
    toggle_custom_fields(E_INVOICE_FIELDS, True)
    toggle_custom_fields(E_WAYBILL_FIELDS, True)
    settings = frappe.get_doc("GST Settings")
    if not settings.credentials:
        # Sandbox ignores these; the Credentials tab shows what a reader fills in. Not a real login.
        settings.append(
            "credentials",
            {
                "company": COMPANY,
                "gstin": ADDRESSES[0][2],
                "service": "e-Waybill / e-Invoice",
                "username": "API_RESILIENT",
                "password": "demo-only",
            },
        )
        settings.save()

    for title, doctype, gstin, gst_category, line1, city, state, pincode, country in ADDRESSES:
        is_company = doctype == "Company"
        if gstin:
            # Sandbox can't fetch GSTIN status; without this the form shows "Not Available".
            ensure(gstin, {"doctype": "GSTIN", "gstin": gstin, "status": "Active"})
        if not is_company:
            ensure(title, party(title, doctype, gstin, gst_category, country))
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
                "is_shipping_address": 1,
                "is_your_company_address": int(is_company),
                "links": [{"link_doctype": doctype, "link_name": title}],
            },
        )

    ensure("Services", {"doctype": "Item Group", "item_group_name": "Services", "parent_item_group": "All Item Groups"})
    for item_code, sac, rate in ITEMS:
        ensure(
            item_code,
            {
                "doctype": "Item",
                "item_code": item_code,
                "item_group": "Services",
                "stock_uom": "Nos",
                "gst_hsn_code": sac,
                "is_stock_item": 0,
                "taxes": [{"item_tax_template": f"GST 18% - {ABBR}"}],
            },
        )
        ensure(
            {"item_code": item_code, "price_list": "Standard Selling"},
            {"doctype": "Item Price", "item_code": item_code, "price_list": "Standard Selling", "price_list_rate": rate},
        )


# GSTR-3B page (gst-reports/gstr3b): Resilient Tech's November 2026. This page creates documents in that month only.

GSTR3B_SUPPLIER = ("Anand Facility Services", "24AANFA2641L1ZF", "7, Sampatrao Colony, R C Dutt Road", "Vadodara", "390007")
GSTR3B_ITEMS = [("Office Housekeeping", "998533"), ("Cloud Backup Storage", "998315")]


def gstr3b_november():
    """2 sales and 3 bills in November 2026, and no GSTR-3B for the month yet. Returns the bills' names."""
    title, gstin, line1, city, pincode = GSTR3B_SUPPLIER
    ensure(gstin, {"doctype": "GSTIN", "gstin": gstin, "status": "Active"})
    ensure(title, party(title, "Supplier", gstin, "Registered Regular", "India"))
    ensure(
        {"address_title": title},
        {
            "doctype": "Address",
            "address_title": title,
            "address_type": "Billing",
            "address_line1": line1,
            "city": city,
            "state": "Gujarat",
            "pincode": pincode,
            "country": "India",
            "gstin": gstin,
            "gst_category": "Registered Regular",
            "is_primary_address": 1,
            "links": [{"link_doctype": "Supplier", "link_name": title}],
        },
    )
    for item_code, sac in GSTR3B_ITEMS:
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
    # Food for the team is blocked credit under Section 17(5)(b), so the item is marked ineligible.
    ensure(
        "Team Lunch",
        {
            "doctype": "Item",
            "item_code": "Team Lunch",
            "item_group": "Services",
            "stock_uom": "Nos",
            "gst_hsn_code": "996331",
            "is_stock_item": 0,
            "is_sales_item": 0,
            "is_ineligible_for_itc": 1,
        },
    )

    for customer, date, item_code, rate, template in (
        ("Tanvi Agro Foods LLP", "2026-11-06", "ERPNext Implementation", 100000, "Output GST In-state"),
        ("Malnad Silkweave Pvt Ltd", "2026-11-18", "Annual Support", 60000, "Output GST Out-state"),
    ):
        if not frappe.db.exists("Sales Invoice", {"customer": customer, "posting_date": date, "docstatus": 1}):
            _gstr3b_invoice("Sales Invoice", {"customer": customer}, date, item_code, rate, template)

    bills = {}
    for key, supplier, bill_no, date, item_code, rate, template, extra in (
        ("frappe", "Frappe Technologies Pvt Ltd", "FC-2611-0412", "2026-11-03", "Frappe Cloud Hosting", 25000,
         "Input GST Out-state", {}),
        ("import", "Cirrusfield Cloud Inc", "CF-88231", "2026-11-10", "Cloud Backup Storage", 40000,
         "Input GST RCM Out-state", {"is_reverse_charge": 1}),
        # Anand files GSTR-1 quarterly, so this bill misses November's GSTR-2B.
        ("deferred", title, "AFS/112", "2026-11-24", "Office Housekeeping", 10000,
         "Input GST In-state", {"itc_claim_period": "Deferred"}),
    ):
        bills[key] = frappe.db.get_value(
            "Purchase Invoice", {"supplier": supplier, "bill_no": bill_no, "docstatus": 1}
        ) or _gstr3b_invoice(
            "Purchase Invoice",
            {"supplier": supplier, "bill_no": bill_no, "bill_date": date, **extra},
            date,
            item_code,
            rate,
            template,
        )

    # The video clicks Generate on a new report, and a second report for the month is refused.
    report = f"GSTR3B-November-2026-{ADDRESSES[0][2]}"
    if frappe.db.exists("GSTR 3B Report", report):
        frappe.delete_doc("GSTR 3B Report", report, force=True)

    return bills


def _gstr3b_invoice(doctype, fields, date, item_code, rate, template):
    from erpnext.controllers.accounts_controller import get_taxes_and_charges

    side = "Sales" if doctype == "Sales Invoice" else "Purchase"
    doc = frappe.get_doc(
        {
            "doctype": doctype,
            "company": COMPANY,
            "set_posting_time": 1,
            "posting_date": date,
            "due_date": date,
            **fields,
            "items": [{"item_code": item_code, "qty": 1, "rate": rate}],
            "taxes_and_charges": f"{template} - {ABBR}",
        }
    )
    doc.set("taxes", get_taxes_and_charges(f"{side} Taxes and Charges Template", doc.taxes_and_charges))
    doc.insert()
    doc.submit()
    return doc.name
