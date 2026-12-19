"""blog/gst-refund-accounting: Resilient Tech's export with IGST to London, its refund, and a refund of credit, in late 2025.

October to December 2025 is a quarter no other page reads. GST Settings gets its Output Refund row only while the story
runs: other pages show the 4 rows a new company has, so the story takes the row out again when it ends.
"""

import frappe
from pages.exports_and_sez import fiscal_year
from seed import ensure
from worlds.resilient import ABBR, ADDRESSES, COMPANY

LONDON = "Harbourline Logistics Ltd"
# £500 at ₹120 is ₹60,000, and IGST at 18% on it is ₹10,800, as in the post.
POUNDS, POUND_RATE, SUPPORT_IN_POUNDS = "GBP", 120, 500
EXPORTED_ON, REFUNDED_ON = "2025-10-14", "2025-12-04"
# The refund of accumulated credit: filed on the GST Portal on this day, for ₹50,000 of IGST.
CREDIT_FILED_ON, CREDIT_REFUND = "2025-11-27", 50000
BANK, CREDIT_LEDGER = f"Current Account - {ABBR}", f"Input Tax IGST - {ABBR}"
REFUND_ACCOUNTS = {tax: f"{tax} Refund Receivable - {ABBR}" for tax in ("CGST", "SGST", "IGST")}
QUARTER = ("2025-10-01", "2025-12-31")


def accounts():
    for tax, name in REFUND_ACCOUNTS.items():
        ensure(
            name,
            {
                "doctype": "Account",
                "account_name": f"{tax} Refund Receivable",
                "parent_account": f"Tax Assets - {ABBR}",
                "company": COMPANY,
                "account_type": "Tax",
            },
        )


def refund_row(add):
    """Add or remove the Output Refund row of GST Settings."""
    settings = frappe.get_doc("GST Settings")
    rows = [row for row in settings.gst_accounts if row.account_type == "Output Refund"]
    if add and not rows:
        settings.append(
            "gst_accounts",
            {
                "company": COMPANY,
                "account_type": "Output Refund",
                "cgst_account": REFUND_ACCOUNTS["CGST"],
                "sgst_account": REFUND_ACCOUNTS["SGST"],
                "igst_account": REFUND_ACCOUNTS["IGST"],
            },
        )
    elif not add and rows:
        for row in rows:
            settings.remove(row)
    else:
        return
    settings.save()


def take_back(doctype, filters):
    for name in frappe.get_all(doctype, filters={**filters, "docstatus": ("<", 2)}, pluck="name"):
        doc = frappe.get_doc(doctype, name)
        if doc.docstatus == 1:
            doc.cancel()
        frappe.delete_doc(doctype, name, force=True)


def export():
    """Annual support for London, billed in pounds with IGST, which goes to the refund receivable, not the customer."""
    ensure(
        {"from_currency": POUNDS, "to_currency": "INR", "date": EXPORTED_ON},
        {"doctype": "Currency Exchange", "date": EXPORTED_ON, "from_currency": POUNDS, "to_currency": "INR",
         "exchange_rate": POUND_RATE, "for_selling": 1},
    )
    invoice = frappe.get_doc(
        {
            "doctype": "Sales Invoice",
            "company": COMPANY,
            "customer": LONDON,
            "set_posting_time": 1,
            "posting_date": EXPORTED_ON,
            "due_date": EXPORTED_ON,
            "currency": POUNDS,
            "conversion_rate": POUND_RATE,
            "is_export_with_gst": 1,
            "items": [{"item_code": "Annual Support", "qty": 1, "rate": SUPPORT_IN_POUNDS}],
            "taxes": [
                {"charge_type": "On Net Total", "account_head": f"Output Tax IGST - {ABBR}", "description": "IGST", "rate": 18},
                {"charge_type": "On Net Total", "account_head": REFUND_ACCOUNTS["IGST"], "description": "IGST Refund", "rate": -18},
            ],
        }
    ).insert()
    invoice.submit()
    return invoice.name


def journal(voucher_type, posting_date, debit, credit, amount, remark, **extra):
    entry = frappe.get_doc(
        {
            "doctype": "Journal Entry",
            "voucher_type": voucher_type,
            "company": COMPANY,
            "company_gstin": ADDRESSES[0][2],
            "posting_date": posting_date,
            "user_remark": remark,
            "accounts": [
                {"account": debit, "debit_in_account_currency": amount},
                {"account": credit, "credit_in_account_currency": amount},
            ],
            **extra,
        }
    ).insert()
    entry.submit()
    return entry.name


def documents():
    """The export, the refund of its IGST, and the claim of ₹50,000 of credit. Earlier runs' documents are taken back."""
    fiscal_year()
    accounts()
    take_back("Journal Entry", {"company": COMPANY, "posting_date": ("between", QUARTER)})
    take_back("Sales Invoice", {"customer": LONDON, "posting_date": ("between", QUARTER)})
    refund_row(True)

    invoice = export()
    received = journal(
        "Bank Entry", REFUNDED_ON, BANK, REFUND_ACCOUNTS["IGST"], 10800, f"IGST refund on {invoice}",
        cheque_no="GSTREF2512040117", cheque_date=REFUNDED_ON,
    )
    claimed = journal(
        "Journal Entry", CREDIT_FILED_ON, REFUND_ACCOUNTS["IGST"], CREDIT_LEDGER, CREDIT_REFUND,
        "Refund of accumulated IGST credit filed on the GST Portal",
    )
    return {"invoice": invoice, "received": received, "claimed": claimed}

