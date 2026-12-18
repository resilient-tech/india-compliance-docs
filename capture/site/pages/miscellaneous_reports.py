"""gst-reports/miscellaneous_reports: Resilient Tech's May 2026, plus October and November from other pages.

Only May's documents are defined here. The GSTR-1 page defines October and the GSTR-3B page November, in the world.
"""

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from erpnext.controllers.subcontracting_controller import make_rm_stock_entry
from erpnext.subcontracting.doctype.subcontracting_order.subcontracting_order import make_subcontracting_receipt
from seed import ensure
from worlds.resilient import (
    ABBR,
    COMPANY,
    OOS_SUPPLIER,
    RATES,
    RECO_PARTIES,
    gstr1_october,
    gstr3b_november,
    party,
    reco_parties,
)

from india_compliance.gst_india.doctype.bill_of_entry.bill_of_entry import (
    make_bill_of_entry,
    make_journal_entry_for_payment,
)

try:
    from erpnext.buying.doctype.purchase_order.mapper import make_subcontracting_order
except ImportError:  # Version 16 keeps it in the doctype's own file.
    from erpnext.buying.doctype.purchase_order.purchase_order import make_subcontracting_order

COMPANY_ADDRESS = f"{COMPANY}-Billing"
RENT, PANTRY = RECO_PARTIES[0][0], RECO_PARTIES[1][0]
JOB_WORKER, CANCELLED = "Palash Prints LLP", "Utkarsh Stationers LLP"
SUPPLIERS = [
    # (title, country, gst_category, line1, city, state, pincode, GSTIN record)
    (JOB_WORKER, "India", "Registered Regular", "8-2-293, Road No 12, Banjara Hills", "Hyderabad", "Telangana", "500034",
     {"gstin": "36AASFP0000D1ZQ", "status": "Active", "registration_date": "2019-04-12"}),
    (CANCELLED, "India", "Registered Regular", "14, Kalbadevi Road", "Mumbai", "Maharashtra", "400002",
     {"gstin": "27AAPFU0000F1ZJ", "status": "Cancelled", "registration_date": "2018-07-02", "cancelled_date": "2026-08-31"}),
    (OOS_SUPPLIER, "Singapore", "Overseas", "71 Ayer Rajah Crescent", "Singapore", "", "139951", {}),
]
ITEMS = [
    # (item_code, hsn, GST rate, extra)
    ("Office Stationery", "48201090", 18, {}),
    ("Team Lunch", "996331", 0, {"is_ineligible_for_itc": 1}),
    ("Headset", "85183000", 18, {}),
    ("Webcam", "85258900", 18, {}),
    ("Plain T-Shirt", "61091000", 5, {"is_stock_item": 1}),
    ("Printed T-Shirt", "61091000", 5, {"is_stock_item": 1, "is_sub_contracted_item": 1}),
    ("T-Shirt Printing", "998821", 5, {}),
]


def documents():
    """Everything the story shows, so a new site gives the same stills."""
    # With a worker running, a queued e-Invoice would change the statuses below after this returns.
    automatic = frappe.db.get_single_value("GST Settings", "auto_generate_e_invoice")
    frappe.db.set_single_value("GST Settings", "auto_generate_e_invoice", 0)
    # These 2 also reset the return of their own page, so run each one only if its last document is missing, or its
    # party abroad is still billed in rupees by an earlier version.
    def booked(doctype, **filters):
        return frappe.db.exists(doctype, {**filters, "docstatus": 1})

    if not booked("Sales Invoice", posting_date="2026-10-27", is_return=1) or not booked(
        "Sales Invoice", customer="Harbourline Logistics Ltd", posting_date="2026-10-15", currency="GBP"
    ):
        gstr1_october()
    if not booked("Purchase Invoice", bill_no="AFS/112") or not booked(
        "Purchase Invoice", bill_no="CF-88231", currency="USD"
    ):
        gstr3b_november()
    may()
    frappe.db.set_single_value("GST Settings", "auto_generate_e_invoice", automatic)
    api_requests()


def api_requests():
    """1 request for each sale in October, logged on the day of the sale. November has the usage of the account page."""
    filters = {"posting_date": ("between", ("2026-10-01", "2026-10-31")), "docstatus": 1}
    for sale in frappe.get_all("Sales Invoice", filters=filters, fields=["name", "posting_date"]):
        creation = f"{sale.posting_date} 11:00:00"
        if frappe.db.exists("Integration Request", {"reference_docname": sale.name, "creation": creation}):
            continue

        request = frappe.get_doc(
            {
                "doctype": "Integration Request",
                "integration_request_service": "India Compliance API",
                "status": "Completed",
                "reference_doctype": "Sales Invoice",
                "reference_docname": sale.name,
            }
        ).insert()
        # The report goes by creation, and insert() sets it to now.
        request.db_set("creation", creation, update_modified=False)


def may():
    """May's sales, bills, imports and job work."""
    masters()
    sales()
    e_invoice_statuses()
    purchases()
    job_work()


def masters():
    reco_parties()
    for title, country, gst_category, line1, city, state, pincode, gstin in SUPPLIERS:
        if gstin:
            ensure(gstin["gstin"], {"doctype": "GSTIN", **gstin})
        ensure(title, party(title, "Supplier", gstin.get("gstin"), gst_category, country))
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
                "gstin": gstin.get("gstin"),
                "gst_category": gst_category,
                "is_primary_address": 1,
                "links": [{"link_doctype": "Supplier", "link_name": title}],
            },
        )
    for item_code, hsn, rate, extra in ITEMS:
        ensure(
            item_code,
            {
                "doctype": "Item",
                "item_code": item_code,
                "item_group": "Services" if hsn.startswith("99") else "Products",
                "stock_uom": "Nos",
                "gst_hsn_code": hsn,
                "is_stock_item": 0,
                "taxes": [{"item_tax_template": f"GST {rate}% - {ABBR}"}] if rate else [],
                **extra,
            },
        )


def invoice(doctype, fields, date, item, template=None):
    """A saved draft with 1 item, and the taxes of its template."""
    side = "Sales" if doctype == "Sales Invoice" else "Purchase"
    template = template and f"{template} - {ABBR}"
    return frappe.get_doc(
        {
            "doctype": doctype,
            "company": COMPANY,
            "set_posting_time": 1,
            "posting_date": date,
            "due_date": date,
            "items": [{"qty": 1, **item}],
            "taxes_and_charges": template,
            "taxes": get_taxes_and_charges(f"{side} Taxes and Charges Template", template) if template else [],
            **fields,
        }
    ).insert()


def sales():
    """Malnad pays ₹1,18,000 up front and its phase 1 invoice uses half; Tanvi is billed ₹1,18,000."""
    if frappe.db.exists("Payment Entry", {"reference_no": "N126-0704418", "docstatus": 1}):
        return

    customer = "Malnad Silkweave Pvt Ltd"
    advance = frappe.get_doc(
        {
            "doctype": "Payment Entry",
            "payment_type": "Receive",
            "company": COMPANY,
            "company_address": COMPANY_ADDRESS,
            "posting_date": "2026-05-06",
            "party_type": "Customer",
            "party": customer,
            "customer_address": f"{customer}-Billing",
            "paid_to": f"Cash - {ABBR}",
            "paid_amount": 118000,
            "reference_no": "N126-0704418",
            "reference_date": "2026-05-06",
            "taxes": [
                {
                    "charge_type": "On Paid Amount",
                    "account_head": f"Output Tax IGST - {ABBR}",
                    "description": "IGST",
                    "rate": 18,
                    "included_in_paid_amount": 1,
                    "cost_center": f"Main - {ABBR}",
                }
            ],
        }
    )
    advance.setup_party_account_field()
    advance.set_missing_values()
    advance.set_exchange_rate()
    advance.received_amount = advance.paid_amount
    advance.insert()
    advance.submit()

    phase_1 = invoice("Sales Invoice", {"customer": customer}, "2026-05-20",
                      {"item_code": "ERPNext Implementation", "rate": 50000}, "Output GST Out-state")
    phase_1.set_advances()
    for row in phase_1.advances:
        row.allocated_amount = phase_1.net_total if row.reference_name == advance.name else 0
    phase_1.submit()

    invoice("Sales Invoice", {"customer": "Tanvi Agro Foods LLP"}, "2026-05-27",
            {"item_code": "ERPNext Implementation", "rate": 100000}, "Output GST In-state").submit()


def e_invoice_statuses():
    """Malnad's e-Invoice is generated and Tanvi's failed."""
    for customer, date, status in (
        ("Malnad Silkweave Pvt Ltd", "2026-05-20", "Generated"),
        ("Tanvi Agro Foods LLP", "2026-05-27", "Failed"),
    ):
        filters = {"customer": customer, "posting_date": date, "docstatus": 1}
        frappe.db.set_value("Sales Invoice", filters, "einvoice_status", status)


def purchases():
    """Rent, stationery, a lunch with blocked ITC, and 2 imports: duty paid on the headsets, not on the webcams."""
    for supplier, bill_no, date, item_code, rate, account, template, boe in (
        (RENT, "AS/26-27/002", "2026-05-01", "Office Rent", 50000, "Office Rent", "Input GST In-state", None),
        (CANCELLED, "US/0217", "2026-05-11", "Office Stationery", 10000, "Print and Stationery", "Input GST Out-state", None),
        (PANTRY, "RFS/2627/0064", "2026-05-15", "Team Lunch", 8000, "Entertainment Expenses", "Input GST In-state", None),
        # The supplier in Singapore bills $600 and $300, which the duty makes ₹60,000 and ₹30,000 at ₹90 to the dollar.
        (OOS_SUPPLIER, "LD-2207", "2026-05-08", "Headset", 600, "Office Maintenance Expenses", None,
         ("4417205", "2026-05-13", 6000, True)),
        (OOS_SUPPLIER, "LD-2231", "2026-05-22", "Webcam", 300, "Office Maintenance Expenses", None,
         ("4483912", "2026-05-28", 3000, False)),
    ):
        currency = "USD" if boe else "INR"
        filters = {"supplier": supplier, "bill_no": bill_no, "docstatus": 1}
        if frappe.db.get_value("Purchase Invoice", filters, "currency") == currency:
            continue
        # An import bill in rupees is from an earlier version of this page.
        if old := frappe.db.get_value("Purchase Invoice", filters):
            take_back_import(old)

        item = {"item_code": item_code, "rate": rate, "expense_account": f"{account} - {ABBR}"}
        if item_code == "Team Lunch":
            item["item_tax_template"] = f"GST 5% - {ABBR}"
        fields = {"supplier": supplier, "bill_no": bill_no, "bill_date": date, "currency": currency,
                  "conversion_rate": RATES[currency]}
        bill = invoice("Purchase Invoice", fields, date, item, template)
        bill.submit()
        if boe:
            bill_of_entry(bill.name, *boe)


def take_back_import(bill):
    """Cancel and delete an import bill, with its Bill of Entry and the payment of the duty."""
    boes = frappe.get_all(
        "Bill of Entry Item", {"purchase_invoice": bill, "docstatus": 1}, pluck="parent", distinct=True
    )
    payments = frappe.get_all(
        "Journal Entry Account",
        {"reference_type": "Bill of Entry", "reference_name": ("in", boes or [""]), "docstatus": 1},
        pluck="parent",
        distinct=True,
    )
    for doctype, names in (("Journal Entry", payments), ("Bill of Entry", boes), ("Purchase Invoice", [bill])):
        for name in names:
            frappe.get_doc(doctype, name).cancel()
            frappe.delete_doc(doctype, name, force=True)


def bill_of_entry(bill, boe_no, date, customs_duty, paid):
    boe = make_bill_of_entry(bill)
    boe.update({"posting_date": date, "bill_of_entry_no": boe_no, "bill_of_entry_date": date})
    boe.items[0].customs_duty = customs_duty
    boe.insert()
    boe.submit()
    if paid:
        payment = make_journal_entry_for_payment(boe.name)
        payment.update({"posting_date": date, "cheque_no": boe_no, "cheque_date": date})
        for row in payment.accounts:
            row.account = row.account or f"Cash - {ABBR}"
        payment.insert()
        payment.submit()


def job_work():
    """200 T-shirts go to Palash Prints; 150 come back against their challan, then 30 with no challan picked."""
    if frappe.db.exists("Subcontracting Receipt", {"supplier": JOB_WORKER, "docstatus": 1}):
        return

    stores, supplier_warehouse = f"Stores - {ABBR}", f"Work In Progress - {ABBR}"
    plain, printed = "Plain T-Shirt", "Printed T-Shirt"
    stock = frappe.get_doc(
        {
            "doctype": "Stock Entry",
            "stock_entry_type": "Material Receipt",
            "purpose": "Material Receipt",
            "company": COMPANY,
            "set_posting_time": 1,
            "posting_date": "2026-05-02",
            "items": [{"item_code": plain, "qty": 200, "basic_rate": 150, "t_warehouse": stores}],
        }
    ).insert()
    stock.submit()

    if not frappe.db.exists("BOM", {"item": printed, "docstatus": 1}):
        frappe.get_doc(
            {
                "doctype": "BOM",
                "item": printed,
                "company": COMPANY,
                "quantity": 1,
                "is_default": 1,
                "items": [{"item_code": plain, "qty": 1, "rate": 150, "source_warehouse": stores}],
            }
        ).insert().submit()

    order = frappe.get_doc(
        {
            "doctype": "Purchase Order",
            "company": COMPANY,
            "supplier": JOB_WORKER,
            "is_subcontracted": 1,
            "transaction_date": "2026-05-04",
            "schedule_date": "2026-05-29",
            "supplier_warehouse": supplier_warehouse,
            "items": [{"item_code": "T-Shirt Printing", "qty": 200, "rate": 40, "warehouse": stores,
                       "fg_item": printed, "fg_item_qty": 200}],
        }
    ).insert()
    order.submit()

    sub_order = make_subcontracting_order(order.name)
    sub_order.update({"transaction_date": "2026-05-04"})
    for row in sub_order.items:
        row.warehouse = stores
    sub_order.insert()
    sub_order.submit()

    sent = frappe.get_doc(make_rm_stock_entry(sub_order.name))
    sent.update({"set_posting_time": 1, "posting_date": "2026-05-06"})
    for row in sent.items:
        row.s_warehouse = row.s_warehouse or stores
    sent.insert()
    sent.submit()

    for date, qty, challan, references in (
        ("2026-05-21", 150, "PP/0118", [{"link_doctype": "Stock Entry", "link_name": sent.name}]),
        ("2026-05-29", 30, "PP/0131", []),
    ):
        back = make_subcontracting_receipt(sub_order.name)
        back.update({"set_posting_time": 1, "posting_date": date, "supplier_delivery_note": challan})
        back.items[0].qty = back.items[0].received_qty = qty
        for reference in references:
            back.append("doc_references", reference)
        back.insert()
        back.submit()
