"""configuration/out_of_scope_of_gst: 2 invoices of April 2026 that GSTR-1 leaves out, the only month this page books."""

import frappe
from worlds.resilient import ABBR, ADDRESSES, COMPANY, OOS_ITEM, RATES, out_of_scope_drafts, take_back

MONTH, YEAR = "April", "2026"


def april():
    """The drafts for the video, then an opening invoice and an out-of-scope sale, with GSTR-1 generated from them."""
    from india_compliance.gst_india.doctype.gst_return_log.gst_return_log import get_gst_return_log

    out_of_scope_drafts()
    opening = invoice(
        "Tanvi Agro Foods LLP",
        "2026-04-01",
        {"item_code": "Annual Support", "qty": 1, "rate": 60000, "income_account": f"Temporary Opening - {ABBR}"},
        is_opening="Yes",
    )
    invoice(
        "Harbourline Logistics Ltd",
        "2026-04-20",
        {"item_code": OOS_ITEM, "qty": 10, "rate": 20},
        is_out_of_scope_of_gst=1,
        currency="GBP",
        conversion_rate=RATES["GBP"],
    )

    log = get_gst_return_log(f"GSTR1-042026-{ADDRESSES[0][2]}", company=COMPANY, filing_preference="Monthly")
    log.remove_json_for("books")
    log.db_set({"filing_status": "Not Filed", "filing_preference": "Monthly", "is_latest_data": 1})
    log.generate_gstr1_data(
        frappe._dict(
            company=COMPANY, company_gstin=log.gstin, month_or_quarter=MONTH, year=YEAR, filing_preference="Monthly"
        )
    )
    log.db_set({"generation_status": "Generated", "is_latest_data": 1})
    return {"opening": opening, "month": MONTH, "year": YEAR}


def invoice(customer, date, item, **fields):
    """Submit the invoice once, and return its name."""
    filters = {"customer": customer, "posting_date": date}
    if name := frappe.db.get_value(
        "Sales Invoice", {**filters, "currency": fields.get("currency", "INR"), "docstatus": 1}
    ):
        return name
    # A sale in rupees to the client in London is from an earlier version of this page.
    take_back("Sales Invoice", filters)

    doc = frappe.get_doc(
        {
            "doctype": "Sales Invoice",
            "company": COMPANY,
            "customer": customer,
            "set_posting_time": 1,
            "posting_date": date,
            "due_date": date,
            "items": [item],
            **fields,
        }
    )
    doc.insert()
    doc.submit()
    return doc.name
