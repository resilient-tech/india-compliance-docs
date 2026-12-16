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
            # The client in London needs it; GSTR-1 shows the export.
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


# --- GSTR-1 page (gst-reports/gstr1): Resilient Tech's October 2026 sales and their GSTR-1. ---

GSTR1_MONTH, GSTR1_YEAR = "October", "2026"
GSTR1_LOG = f"GSTR1-102026-{ADDRESSES[0][2]}"
# template name -> its rows; a server-side insert doesn't copy a template's rows in
GSTR1_TAXES = {
    f"Output GST Out-state - {ABBR}": [("IGST", 18)],
    f"Output GST In-state - {ABBR}": [("CGST", 9), ("SGST", 9)],
}


def gstr1_sale(customer, item_code, rate, posting_date, template=None, return_against=None):
    """Submit a sale once; a credit note when return_against is given."""
    filters = {"customer": customer, "posting_date": posting_date, "docstatus": 1}
    if name := frappe.db.get_value("Sales Invoice", filters):
        return name

    doc = frappe.get_doc(
        {
            "doctype": "Sales Invoice",
            "company": COMPANY,
            "customer": customer,
            "posting_date": posting_date,
            "set_posting_time": 1,
            "due_date": posting_date,
            "is_return": int(bool(return_against)),
            "return_against": return_against,
            "taxes_and_charges": template,
            "taxes": [
                {
                    "charge_type": "On Net Total",
                    "account_head": f"Output Tax {tax} - {ABBR}",
                    "description": tax,
                    "rate": tax_rate,
                }
                for tax, tax_rate in GSTR1_TAXES.get(template, [])
            ],
            "items": [{"item_code": item_code, "qty": -1 if return_against else 1, "rate": rate}],
        }
    )
    doc.insert()
    doc.submit()
    return doc.name


def gstr1_october():
    """October's sales, with GSTR-1 generated from them; sandbox can't fetch portal data, so the books side is all."""
    from india_compliance.gst_india.doctype.gst_return_log.gst_return_log import get_gst_return_log

    out_state, in_state = list(GSTR1_TAXES)
    karnataka = gstr1_sale("Malnad Silkweave Pvt Ltd", "ERPNext Implementation", 100000, "2026-10-06", out_state)
    gstr1_sale("Tanvi Agro Foods LLP", "ERPNext Implementation", 100000, "2026-10-09", in_state)
    gstr1_sale("Harbourline Logistics Ltd", "Annual Support", 60000, "2026-10-15")
    gstr1_sale("Malnad Silkweave Pvt Ltd", "ERPNext Implementation", 20000, "2026-10-27", out_state, karnataka)

    log = get_gst_return_log(GSTR1_LOG, company=COMPANY, filing_preference="Monthly")
    log.remove_json_for("books")
    log.db_set({"filing_status": "Not Filed", "filing_preference": "Monthly", "is_latest_data": 1})
    log.generate_gstr1_data(
        frappe._dict(
            company=COMPANY,
            company_gstin=log.gstin,
            month_or_quarter=GSTR1_MONTH,
            year=GSTR1_YEAR,
            filing_preference="Monthly",
        )
    )
    log.db_set({"generation_status": "Generated", "is_latest_data": 1})

    # The summary the portal returns after Proceed to File; the File dialog reads its totals.
    b2b = {"ttl_rec": 2, "ttl_val": 236000, "ttl_tax": 200000, "ttl_igst": 18000, "ttl_cgst": 9000, "ttl_sgst": 9000}
    export = {"ttl_rec": 1, "ttl_val": 60000, "ttl_tax": 60000, "ttl_igst": 0, "ttl_cgst": 0, "ttl_sgst": 0}
    credit_note = {"ttl_rec": 1, "ttl_val": -23600, "ttl_tax": -20000, "ttl_igst": -3600, "ttl_cgst": 0, "ttl_sgst": 0}
    log.remove_json_for("authenticated_summary")
    log.update_json_for(
        "authenticated_summary",
        {
            "ret_period": "102026",
            "isnil": "N",
            "sec_sum": [
                {"sec_nm": "B2B", **b2b},
                {"sec_nm": "B2B_4A", **b2b},
                {"sec_nm": "EXP", **export, "sub_sections": [{"typ": "EXPWOP", **export}]},
                {"sec_nm": "CDNR", **credit_note},
            ],
        },
    )
    return {"log": GSTR1_LOG, "month": GSTR1_MONTH, "year": GSTR1_YEAR, "karnataka": karnataka}


def gstr1_october_portal():
    """The data the GSTR-1 form gets with the API on, one per state, built from what the portal would send back."""
    from india_compliance.gst_india.doctype.gstr_1.gstr_1_export import get_gstr_1_json
    from india_compliance.gst_india.utils.gstr_1 import RawField as raw
    from india_compliance.gst_india.utils.gstr_1.gstr_1_json_map import convert_to_internal_data_format

    data = gstr1_october()
    log = frappe.get_doc("GST Return Log", GSTR1_LOG)
    # Compare in memory, so the stored books stay as the video left them.
    log.update_json_for = lambda *args, **kwargs: None
    filters = frappe._dict(company=COMPANY, month_or_quarter=GSTR1_MONTH, year=GSTR1_YEAR)

    # What India Compliance uploads; the portal sends the same payload back.
    upload = get_gstr_1_json(log.gstin, GSTR1_YEAR, GSTR1_MONTH)["data"]
    by_buyer = {group[raw.CUST_GSTIN]: group for group in upload["b2b"]}
    mysuru, ahmedabad = by_buyer[ADDRESSES[3][2]], by_buyer[ADDRESSES[2][2]]

    def state(status, portal, **extra):
        log.filing_status = status
        books = log.get_json_for("books")
        gov = convert_to_internal_data_format(portal)
        gov_field = "filed" if status == "Filed" else "unfiled"
        out = {
            "status": status,
            "filing_preference": "Monthly",
            "reconcile": log.normalize_data(log.get_reconcile_gstr1_data(gov, books)),
            gov_field: log.normalize_data(gov),
            "books": log.normalize_data(books),
            **extra,
        }
        log.summarize_data(out, filters)
        return out

    # The e-invoice system has passed the Mysuru invoice to GSTR-1; nothing is uploaded yet.
    data["unfiled"] = state("Not Filed", {"b2b": [mysuru]})
    # The portal's error for a test GSTIN, as on the old docs page.
    rejected = {**ahmedabad, raw.ERROR_CD: "RT028", raw.ERROR_MSG: "GSTIN is invalid. Enter valid GSTIN"}
    data["errors"] = state(
        "Not Filed",
        {"b2b": [mysuru]},
        errors={"status_cd": "PE", "error_report": convert_to_internal_data_format({"b2b": [rejected]}, True)},
    )
    data["uploaded"] = state("Uploaded", upload)
    data["ready"] = state("Ready to File", upload)
    # A real filing leaves an ARN, which hides Mark as Unfiled; the form never shows it.
    data["filed"] = state("Filed", upload, acknowledgement_number="AA2410260512345")
    return data
