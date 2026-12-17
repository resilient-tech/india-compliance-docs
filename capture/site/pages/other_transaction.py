"""configuration/other_transaction: in December 2026 Tanvi Agro Foods pays ₹1,18,000 in advance, and 1 invoice uses ₹70,800 of it.

The GSTR-9 page reads the whole year, so the story takes back what is submitted here: `undo` lists it, and `take_back`
clears what a failed run left.
"""

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from seed import ensure
from worlds.resilient import ABBR, ADDRESSES, COMPANY

CUSTOMER = "Tanvi Agro Foods LLP"
PAID_ON, BILLED_ON = "2026-12-03", "2026-12-12"
REFERENCE = "N337-1203077"
TEMPLATE = f"Output GST In-state - {ABBR}"
BANK = f"Current Account - {ABBR}"
MONTH, YEAR = "December", "2026"


def advance_and_invoice():
    take_back()
    ensure(
        BANK,
        {
            "doctype": "Account",
            "account_name": "Current Account",
            "parent_account": f"Bank Accounts - {ABBR}",
            "account_type": "Bank",
            "company": COMPANY,
        },
    )
    # With a worker running, a queued e-Invoice would lock the invoice, and the story cancels it.
    automatic = frappe.db.get_single_value("GST Settings", "auto_generate_e_invoice")
    frappe.db.set_single_value("GST Settings", "auto_generate_e_invoice", 0)
    payment = advance()
    sale = invoice(payment)
    frappe.db.set_single_value("GST Settings", "auto_generate_e_invoice", automatic)
    gstr1()
    return {
        "payment": payment.name,
        "invoice": sale.name,
        "month": MONTH,
        "year": YEAR,
        "undo": [[sale.doctype, sale.name], [payment.doctype, payment.name]],
    }


def advance():
    """₹1,00,000 for support, plus 18% GST."""
    doc = frappe.get_doc(
        {
            "doctype": "Payment Entry",
            "payment_type": "Receive",
            "company": COMPANY,
            "company_address": f"{COMPANY}-Billing",
            "posting_date": PAID_ON,
            "party_type": "Customer",
            "party": CUSTOMER,
            "customer_address": f"{CUSTOMER}-Billing",
            "paid_to": BANK,
            "paid_amount": 100000,
            "reference_no": REFERENCE,
            "reference_date": PAID_ON,
            "sales_taxes_and_charges_template": TEMPLATE,
            "taxes": [
                {
                    "charge_type": "On Paid Amount",
                    "account_head": f"Output Tax {tax} - {ABBR}",
                    "description": tax,
                    "rate": 9,
                    "cost_center": f"Main - {ABBR}",
                }
                for tax in ("CGST", "SGST")
            ],
        }
    )
    doc.setup_party_account_field()
    doc.set_missing_values()
    doc.set_exchange_rate()
    doc.received_amount = doc.paid_amount
    doc.insert()
    doc.submit()
    return doc


def invoice(payment):
    """₹60,000 of support plus GST, all paid from the advance."""
    doc = frappe.get_doc(
        {
            "doctype": "Sales Invoice",
            "company": COMPANY,
            "customer": CUSTOMER,
            "set_posting_time": 1,
            "posting_date": BILLED_ON,
            "due_date": "2026-12-31",
            "items": [{"item_code": "Annual Support", "qty": 1, "rate": 60000}],
            "taxes_and_charges": TEMPLATE,
            "taxes": get_taxes_and_charges("Sales Taxes and Charges Template", TEMPLATE),
        }
    ).insert()
    doc.set_advances()
    for row in doc.advances:
        # ERPNext suggests ₹70,800. The GST comes off by itself, so the user enters the amount without it.
        row.allocated_amount = doc.net_total if row.reference_name == payment.name else 0
    doc.submit()
    return doc


def gstr1():
    """GSTR-1 for December, from the books."""
    from india_compliance.gst_india.doctype.gst_return_log.gst_return_log import get_gst_return_log

    log = get_gst_return_log(f"GSTR1-12{YEAR}-{ADDRESSES[0][2]}", company=COMPANY, filing_preference="Monthly")
    log.remove_json_for("books")
    log.db_set({"filing_status": "Not Filed", "filing_preference": "Monthly", "is_latest_data": 1})
    log.generate_gstr1_data(
        frappe._dict(
            company=COMPANY,
            company_gstin=log.gstin,
            month_or_quarter=MONTH,
            year=YEAR,
            filing_preference="Monthly",
        )
    )
    log.db_set({"generation_status": "Generated", "is_latest_data": 1})


def take_back():
    """The invoice first, because it uses the payment."""
    sales = {"customer": CUSTOMER, "posting_date": BILLED_ON, "docstatus": ("<", 2)}
    payments = {"reference_no": REFERENCE, "docstatus": ("<", 2)}
    for doctype, filters in (("Sales Invoice", sales), ("Payment Entry", payments)):
        for name in frappe.get_all(doctype, filters=filters, pluck="name"):
            doc = frappe.get_doc(doctype, name)
            doc.cancel() if doc.docstatus else doc.delete()
