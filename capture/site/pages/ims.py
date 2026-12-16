"""IMS page (gst-reports/gst_ims): the 4 documents suppliers reported to Resilient Tech for July 2026."""

# Sandbox refuses the Returns API, so the documents go in through save_ims_invoices, the code a real download runs.
# Every document here is dated in July 2026, the only month this page's story uses.

import frappe
from frappe.utils import formatdate
from seed import ensure
from worlds.resilient import ABBR, ADDRESSES, COMPANY, reco_parties, reco_purchase

PERIOD = "072026"
COMPANY_GSTIN = ADDRESSES[0][2]
FRAPPE, FRAPPE_GSTIN = ADDRESSES[1][0], ADDRESSES[1][2]
RANGREZ, RANGREZ_GSTIN = "Rangrez Design Studio Pvt Ltd", "29AABCR0000E1Z4"
# Suppliers with no bill in the books yet: the list takes their names from the GSTIN record.
UNBOOKED = {"29AABCF0000M1ZZ": "Fulwari Furnishings Pvt Ltd", "27AAJCS0000D1Z1": "Sonchafa Systems Pvt Ltd"}

# (category, supplier GSTIN, number, date, taxable value); every one is inter-state at 18% IGST
REPORTED = [
    ("b2b", FRAPPE_GSTIN, "FT/26-27/0298", "2026-07-12", 25000),
    # Office chairs Resilient Tech never ordered: Fulwari typed the wrong GSTIN.
    ("b2b", "29AABCF0000M1ZZ", "FF/26-27/1187", "2026-07-16", 40000),
    # 2 laptops billed on 30 July and delivered in August.
    ("b2b", "27AAJCS0000D1Z1", "SS/26-27/0456", "2026-07-30", 110000),
    ("b2bcn", RANGREZ_GSTIN, "RDS/CN/26-27/021", "2026-07-20", 10000),
]
# Resilient Tech booked ₹6,000 of Rangrez's ₹10,000 June bill, so its debit note is for ₹6,000.
DEBIT_NOTE = ("RDS/CN/26-27/021", "2026-07-20", 6000)


def july_bills():
    """July with the credit note accepted before, so the video has the 3 bills left to decide."""
    return july(
        credit_note={"action": "A", "itcRedReq": "Y", "declIgst": 1080, "declCgst": 0, "declSgst": 0, "declCess": 0,
                     "remarks": "Claimed only ₹1,080"}
    )


def july(credit_note=None):
    """Book July's bill and debit note, then put the portal's IMS list in, unmatched and with no action taken."""
    from india_compliance.gst_india.doctype.gst_return_log.gst_return_log import create_ims_return_log
    from india_compliance.gst_india.utils.gstr_2 import save_ims_invoices

    reco_parties()
    for gstin, name in UNBOOKED.items():
        ensure(gstin, {"doctype": "GSTIN", "gstin": gstin, "status": "Active", "legal_name": name})

    reco_purchase(FRAPPE, "FT/26-27/0298", "2026-07-12", "Frappe Cloud Hosting", 25000)
    debit_note()
    # An earlier run's actions moved these bills' claim periods.
    frappe.db.set_value(
        "Purchase Invoice",
        {"posting_date": ("between", ("2026-07-01", "2026-07-31")), "bill_no": ("in", [row[2] for row in REPORTED])},
        {"reconciliation_status": "Unreconciled", "itc_claim_period": PERIOD},
    )

    for name in frappe.get_all("GST Inward Supply", {"bill_no": ("in", [row[2] for row in REPORTED])}, pluck="name"):
        frappe.delete_doc("GST Inward Supply", name, force=True)

    payload = {}
    for category, *document in REPORTED:
        payload.setdefault(category, []).append(portal_document(category, *document))
    payload["b2bcn"][0].update(credit_note or {})
    save_ims_invoices(COMPANY_GSTIN, None, payload)
    create_ims_return_log(COMPANY_GSTIN)

    return {
        "period": PERIOD,
        "bill": frappe.db.get_value("Purchase Invoice", {"bill_no": "FT/26-27/0298", "docstatus": 1}),
    }


def portal_document(category, gstin, number, date, taxable_value):
    number_key, date_key = ("nt_num", "nt_dt") if category == "b2bcn" else ("inum", "idt")
    tax = taxable_value * 18 / 100
    return {
        "stin": gstin,
        number_key: number,
        date_key: formatdate(date, "dd-mm-yyyy"),
        "inv_typ": "R",
        "action": "N",
        "ispendactblocked": "N",
        "srcform": "R1",
        "srcfilstatus": "Filed",
        "rtnprd": PERIOD,
        "val": taxable_value + tax,
        "pos": COMPANY_GSTIN[:2],
        "txval": taxable_value,
        "iamt": tax,
        "camt": 0,
        "samt": 0,
        "cess": 0,
    }


def debit_note():
    number, date, taxable_value = DEBIT_NOTE
    if frappe.db.exists("Purchase Invoice", {"supplier": RANGREZ, "bill_no": number, "docstatus": 1}):
        return

    head = f"Input Tax IGST - {ABBR}"
    doc = frappe.get_doc(
        {
            "doctype": "Purchase Invoice",
            "company": COMPANY,
            "supplier": RANGREZ,
            "supplier_address": f"{RANGREZ}-Billing",
            "billing_address": f"{COMPANY}-Billing",
            "shipping_address": f"{COMPANY}-Billing",
            "is_return": 1,
            "set_posting_time": 1,
            "posting_date": date,
            "due_date": date,
            "bill_no": number,
            "bill_date": date,
            "items": [{"item_code": "Brochure Design", "qty": -1, "rate": taxable_value}],
            "taxes": [{"charge_type": "On Net Total", "account_head": head, "description": "IGST", "rate": 18}],
        }
    )
    doc.insert()
    doc.submit()
