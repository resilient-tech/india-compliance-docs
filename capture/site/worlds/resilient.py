"""Resilient Tech, a Vadodara firm selling ERPNext implementation and support at 18% GST, with Frappe as a supplier."""

# Only Resilient Tech and Frappe are real. Every other party is made up. Its PAN has the digits 0000, which no real PAN has,
# and a 5th letter that matches the party name.
# Add a story's parties and items here. Scenario functions return the documents a story uses up.

import frappe
from frappe.utils import getdate, today
from seed import ensure

from india_compliance.gst_india.constants.custom_fields import E_INVOICE_FIELDS, E_WAYBILL_FIELDS
from india_compliance.utils.custom_fields import toggle_custom_fields

COMPANY = "Resilient Tech"
ABBR = "RT"

ADDRESSES = [
    # (title, doctype, gstin, gst_category, line1, city, state, pincode, country)
    (COMPANY, "Company", "24ABGFR8461H1ZY", "Registered Regular",
     "101, Deepam Signature, Jetalpur Road, Alkapuri", "Vadodara", "Gujarat", "390020", "India"),
    ("Frappe Technologies Pvt Ltd", "Supplier", "27AAACW8099E1ZX", "Registered Regular",
     "C/205, Neelkanth Business Park, Vidyavihar West", "Mumbai", "Maharashtra", "400086", "India"),
    ("Tanvi Agro Foods LLP", "Customer", "24AADFT0000A1ZC", "Registered Regular",
     "12, Sarkhej Bavla Highway, Changodar", "Ahmedabad", "Gujarat", "382213", "India"),
    ("Malnad Silkweave Pvt Ltd", "Customer", "29AAHCM0000Q1ZE", "Registered Regular",
     "41, KRS Road, Metagalli Industrial Area", "Mysuru", "Karnataka", "570016", "India"),
    ("Cirrusfield Cloud Inc", "Supplier", "", "Overseas", "500 Howard Street, Suite 300", "San Francisco", "California", "94105", "United States"),
    ("Harbourline Logistics Ltd", "Customer", "", "Overseas", "18 Canary Wharf Road", "London", "", "E14 5AB", "United Kingdom"),
    ("Chirag Chauhan", "Supplier", "", "Unregistered", "B-14, Satyam Society, Naranpura", "Ahmedabad", "Gujarat", "380013", "India"),
]

# Unregistered contractors carry a PAN for TDS.
PANS = {"Chirag Chauhan": "AQTPC0000E"}

# A party abroad bills, or is billed, in its own currency, at these rates on every page.
RATES = {"INR": 1, "USD": 90, "GBP": 120}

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


def take_back(doctype, filters):
    """Cancel and delete what an earlier version of a page booked, such as a bill in rupees from a party abroad."""
    for name in frappe.get_all(doctype, filters={**filters, "docstatus": ("<", 2)}, pluck="name"):
        doc = frappe.get_doc(doctype, name)
        if doc.docstatus == 1:
            doc.cancel()
        frappe.delete_doc(doctype, name, force=True)


def records():
    frappe.db.set_single_value(
        "GST Settings",
        {
            "sandbox_mode": 1,
            "enable_api": 1,
            "enable_e_invoice": 1,
            "e_invoice_applicable_from": f"{fy_start_year()}-04-01",
            "enable_e_waybill": 1,
            # Exports to the client in London (GSTR-1) and Cirrusfield's bills from San Francisco (GSTR-3B).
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

    letter_head()


def letter_head():
    """A plain letter head, so a print reads like a real tax invoice; version 16's default repeats the document's title."""
    _, _, gstin, _, line1, city, state, pincode, _ = ADDRESSES[0]
    content = (
        '<div style="line-height: 1.5;">'
        f'<div style="font-size: 16px; font-weight: 600;">{COMPANY}</div>'
        f"<div>{line1}, {city}, {state} {pincode}</div>"
        # A made-up address, as on the account page: the docs show no real contact.
        f"<div>GSTIN: {gstin} &middot; accounts@example.com</div>"
        "</div>"
    )
    ensure(COMPANY, {"doctype": "Letter Head", "letter_head_name": COMPANY, "source": "HTML", "content": content, "is_default": 1})
    frappe.db.set_value("Company", COMPANY, "default_letter_head", COMPANY)


# --- purchase-reconciliation/reconciling_purchase: September 2026 purchases and their GSTR-2B ---
# Sandbox refuses the Returns API, so the 2B goes in through save_gstr_2b, the code a real download runs.
# Every document here is dated in September 2026, the only period this page's story uses.

RECO_PERIOD = "092026"
RECO_PARTIES = [
    # (title, gstin, line1, city, state, pincode)
    ("Atulya Spaces LLP", "24AANFA0000L1ZY", "7th Floor, Sarabhai Campus, Gorwa Road", "Vadodara", "Gujarat", "390023"),
    ("Rudra Facility Services Pvt Ltd", "24AABCR0000M1ZX", "22, Nizampura Main Road", "Vadodara", "Gujarat", "390002"),
    ("Ishaara Events Pvt Ltd", "29AAACI0000H1Z8", "14, Cunningham Road", "Bengaluru", "Karnataka", "560052"),
    ("Rangrez Design Studio Pvt Ltd", "29AABCR0000E1Z4", "9, 80 Feet Road, Koramangala", "Bengaluru", "Karnataka", "560034"),
]
RECO_ITEMS = [("Office Rent", "997212"), ("Housekeeping", "998533"), ("Conference Pass", "998596"),
              ("Brochure Design", "998391")]
# (supplier, bill no in books, bill date, item, books: taxable value, 2B: taxable value or None if the supplier hasn't filed)
RECO_BILLS = [
    ("Frappe Technologies Pvt Ltd", "FT/26-27/0412", "2026-09-12", "Frappe Cloud Hosting", 25000, 25000),
    ("Atulya Spaces LLP", "AS/26-27/006", "2026-09-01", "Office Rent", 60000, 50000),
    ("Rudra Facility Services Pvt Ltd", "RFS/2627/0231", "2026-09-30", "Housekeeping", 18000, None),
    ("Rangrez Design Studio Pvt Ltd", "318", "2026-09-18", "Brochure Design", 15000, 15000),
]
# Accounts typed only the last digits of Rangrez's bill number; everything else agrees with 2B.
RECO_2B_BILL_NO = {"318": "RDS/26-27/0318"}
# 2B only: an employee booked conference passes on the company GSTIN and never sent the bill to accounts.
RECO_UNBOOKED = ("Ishaara Events Pvt Ltd", "IE/26-27/0784", "2026-09-10", 20000)


def reco_parties():
    for title, gstin, line1, city, state, pincode in RECO_PARTIES:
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
                "state": state,
                "pincode": pincode,
                "country": "India",
                "gstin": gstin,
                "gst_category": "Registered Regular",
                "is_primary_address": 1,
                "links": [{"link_doctype": "Supplier", "link_name": title}],
            },
        )

    # The mail icon in Supplier View writes to the supplier's primary contact; Rudra is the one Resilient Tech chases.
    ensure(
        "Billing-Rudra Facility Services Pvt Ltd",
        {
            "doctype": "Contact",
            "first_name": "Billing",
            "is_primary_contact": 1,
            "email_ids": [{"email_id": "billing@rudrafacility.example", "is_primary": 1}],
            "links": [{"link_doctype": "Supplier", "link_name": "Rudra Facility Services Pvt Ltd"}],
        },
    )

    for item_code, sac in RECO_ITEMS:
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


def reco_purchase(supplier, bill_no, bill_date, item_code, taxable_value):
    """Submit the bill once; on a re-run, put it back to unreconciled."""
    if name := frappe.db.get_value("Purchase Invoice", {"supplier": supplier, "bill_no": bill_no, "docstatus": 1}):
        frappe.db.set_value("Purchase Invoice", name, "reconciliation_status", "Unreconciled")
        return

    accounts = frappe.get_all(
        "GST Account",
        filters={"parenttype": "GST Settings", "company": COMPANY, "account_type": "Input"},
        fields=["cgst_account", "sgst_account", "igst_account"],
    )[0]
    in_state = frappe.db.get_value("Supplier", supplier, "gstin")[:2] == ADDRESSES[0][2][:2]
    heads = [accounts.cgst_account, accounts.sgst_account] if in_state else [accounts.igst_account]
    pi = frappe.get_doc(
        {
            "doctype": "Purchase Invoice",
            "company": COMPANY,
            "supplier": supplier,
            "supplier_address": f"{supplier}-Billing",
            "billing_address": f"{COMPANY}-Billing",
            "shipping_address": f"{COMPANY}-Billing",
            "set_posting_time": 1,
            "posting_date": bill_date,
            "due_date": bill_date,
            "bill_no": bill_no,
            "bill_date": bill_date,
            "items": [{"item_code": item_code, "qty": 1, "rate": taxable_value}],
            "taxes": [
                {"charge_type": "On Net Total", "account_head": head, "description": head.rsplit(" - ", 1)[0],
                 "rate": 18 / len(heads)}
                for head in heads
            ],
        }
    )
    pi.insert()
    pi.submit()


def reco_2b_invoice(bill_no, bill_date, taxable_value, in_state):
    tax = taxable_value * 18 / 100
    amounts = {"txval": taxable_value, "igst": 0 if in_state else tax, "cgst": tax / 2 if in_state else 0,
               "sgst": tax / 2 if in_state else 0, "cess": 0}
    return {
        "inum": bill_no,
        "typ": "R",
        "dt": frappe.utils.formatdate(bill_date, "dd-mm-yyyy"),
        "val": taxable_value + tax,
        "pos": ADDRESSES[0][2][:2],
        "rev": "N",
        "itcavl": "Y",
        "items": [{"num": 1, "rt": 18, **amounts}],
        **amounts,
    }


def reconcile_september():
    """Book September's bills, save the 2B the portal would return for them, and clear any earlier match."""
    from india_compliance.gst_india.utils.gstr_2 import save_gstr_2b

    reco_parties()
    company_gstin = ADDRESSES[0][2]
    suppliers = {}

    for supplier, bill_no, bill_date, item_code, booked, reported in RECO_BILLS:
        reco_purchase(supplier, bill_no, bill_date, item_code, booked)
        if reported:
            suppliers.setdefault(supplier, []).append((RECO_2B_BILL_NO.get(bill_no, bill_no), bill_date, reported))

    supplier, bill_no, bill_date, reported = RECO_UNBOOKED
    suppliers.setdefault(supplier, []).append((bill_no, bill_date, reported))

    b2b = []
    for supplier, bills in suppliers.items():
        gstin = frappe.db.get_value("Supplier", supplier, "gstin")
        b2b.append(
            {
                "ctin": gstin,
                "trdnm": supplier,
                "supfildt": "11-10-2026",
                "supprd": RECO_PERIOD,
                "inv": [reco_2b_invoice(*bill, gstin[:2] == company_gstin[:2]) for bill in bills],
            }
        )

    data = {"gstin": company_gstin, "rtnprd": RECO_PERIOD, "version": "1.0", "gendt": "14-10-2026",
            "docdata": {"b2b": b2b}}
    save_gstr_2b(company_gstin, RECO_PERIOD, frappe._dict(data=frappe._dict(data)))

    # Start each recording from a fresh, unreconciled month.
    frappe.db.set_value(
        "GST Inward Supply",
        {"company_gstin": company_gstin, "return_period_2b": RECO_PERIOD},
        {"match_status": "", "link_doctype": "", "link_name": "", "action": "No Action"},
    )


# GSTR-3B page (gst-reports/gstr3b): Resilient Tech's November 2026. This page creates documents in that month only.

GSTR3B_SUPPLIER = ("Anand Facility Services", "24AAQCA0000H1ZA", "7, Sampatrao Colony, R C Dutt Road", "Vadodara", "390007")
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
        # $500 at ₹90 is ₹45,000, with IGST ₹8,100.
        ("import", "Cirrusfield Cloud Inc", "CF-88231", "2026-11-10", "Cloud Backup Storage", 500,
         "Input GST RCM Out-state", {"is_reverse_charge": 1, "currency": "USD"}),
        # Anand files GSTR-1 quarterly, so this bill misses November's GSTR-2B.
        ("deferred", title, "AFS/112", "2026-11-24", "Office Housekeeping", 10000,
         "Input GST In-state", {"itc_claim_period": "Deferred"}),
    ):
        currency = extra.get("currency", "INR")
        filters = {"supplier": supplier, "bill_no": bill_no}
        if name := frappe.db.get_value("Purchase Invoice", {**filters, "currency": currency, "docstatus": 1}):
            bills[key] = name
            continue
        take_back("Purchase Invoice", filters)
        bills[key] = _gstr3b_invoice(
            "Purchase Invoice",
            {**filters, "bill_date": date, **extra, "conversion_rate": RATES[currency]},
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


# --- GSTR-1 page (gst-reports/gstr1): Resilient Tech's October 2026 sales and their GSTR-1. ---

GSTR1_MONTH, GSTR1_YEAR = "October", "2026"
GSTR1_LOG = f"GSTR1-102026-{ADDRESSES[0][2]}"
# template name -> its rows; a server-side insert doesn't copy a template's rows in
GSTR1_TAXES = {
    f"Output GST Out-state - {ABBR}": [("IGST", 18)],
    f"Output GST In-state - {ABBR}": [("CGST", 9), ("SGST", 9)],
}


def gstr1_sale(customer, item_code, rate, posting_date, template=None, return_against=None, currency="INR"):
    """Submit a sale once; a credit note when return_against is given."""
    filters = {"customer": customer, "posting_date": posting_date, "docstatus": 1}
    name = frappe.db.get_value("Sales Invoice", filters)
    if name and frappe.db.get_value("Sales Invoice", name, "currency") == currency:
        return name
    # A sale in rupees to a client abroad is from an earlier version of this page. Its name stays, as stills show it.
    if name:
        take_back("Sales Invoice", {"name": name})

    doc = frappe.get_doc(
        {
            "doctype": "Sales Invoice",
            "company": COMPANY,
            "customer": customer,
            "posting_date": posting_date,
            "set_posting_time": 1,
            "due_date": posting_date,
            "currency": currency,
            "conversion_rate": RATES[currency],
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
    doc.insert(set_name=name)
    doc.submit()
    return doc.name


def gstr1_october():
    """October's sales, with GSTR-1 generated from them; sandbox can't fetch portal data, so the books side is all."""
    from india_compliance.gst_india.doctype.gst_return_log.gst_return_log import get_gst_return_log

    out_state, in_state = list(GSTR1_TAXES)
    karnataka = gstr1_sale("Malnad Silkweave Pvt Ltd", "ERPNext Implementation", 100000, "2026-10-06", out_state)
    gstr1_sale("Tanvi Agro Foods LLP", "ERPNext Implementation", 100000, "2026-10-09", in_state)
    # £500 at ₹120 is ₹60,000.
    gstr1_sale("Harbourline Logistics Ltd", "Annual Support", 500, "2026-10-15", currency="GBP")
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


# --- configuration/out_of_scope_of_gst: scanners bought in Singapore and shipped straight to the client in London ---

OOS_SUPPLIER = "Lumenport Devices Pte Ltd"
OOS_ITEM = "Barcode Scanner"
# Fixed names, far above the series, so the story's url can open the draft.
OOS_SALE, OOS_PURCHASE = "SINV-26-00512", "PINV-26-00512"


def out_of_scope_drafts():
    """Put both drafts back: the sale as an export with IGST for the video to tick, the purchase already ticked."""
    from erpnext.controllers.accounts_controller import get_taxes_and_charges

    # Shows Is Export With Payment of GST, which puts IGST on the sale.
    frappe.db.set_single_value("GST Settings", "enable_overseas_transactions", 1)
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
        OOS_ITEM,
        {
            "doctype": "Item",
            "item_code": OOS_ITEM,
            "item_group": "Products",
            "stock_uom": "Nos",
            "gst_hsn_code": "84719000",
            "is_stock_item": 0,
            "taxes": [{"item_tax_template": f"GST 18% - {ABBR}"}],
        },
    )

    for doctype, name in (("Sales Invoice", OOS_SALE), ("Purchase Invoice", OOS_PURCHASE)):
        if frappe.db.exists(doctype, name):
            frappe.delete_doc(doctype, name)

    template = f"Output GST Out-state - {ABBR}"
    frappe.get_doc(
        {
            "doctype": "Sales Invoice",
            "company": COMPANY,
            "customer": "Harbourline Logistics Ltd",
            "customer_address": "Harbourline Logistics Ltd-Billing",
            "company_address": f"{COMPANY}-Billing",
            "is_export_with_gst": 1,
            # £200 at ₹120 is ₹24,000.
            "currency": "GBP",
            "conversion_rate": RATES["GBP"],
            "items": [{"item_code": OOS_ITEM, "qty": 10, "rate": 20}],
            "taxes_and_charges": template,
            "taxes": get_taxes_and_charges("Sales Taxes and Charges Template", template),
        }
    ).insert(set_name=OOS_SALE)
    frappe.get_doc(
        {
            "doctype": "Purchase Invoice",
            "company": COMPANY,
            "supplier": OOS_SUPPLIER,
            "supplier_address": f"{OOS_SUPPLIER}-Billing",
            "billing_address": f"{COMPANY}-Billing",
            "bill_no": "LD-2291",
            "bill_date": today(),
            "is_out_of_scope_of_gst": 1,
            "currency": "USD",
            "conversion_rate": RATES["USD"],
            "items": [{"item_code": OOS_ITEM, "qty": 10, "rate": 20}],
        }
    ).insert(set_name=OOS_PURCHASE)
