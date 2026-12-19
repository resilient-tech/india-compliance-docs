"""blog/subcontracting-workflow: Aarav Textiles sends 500 m of grey fabric to a dyer in October 2026, gets 480 m back
dyed and 20 m unused, sends 100 m back to be dyed again, and receives it.

October 2026 starts a half-year no other page reads in ITC-04. The dyer is not the one on the job work page, whose
story deletes and re-creates its own receipt.
"""

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from erpnext.controllers.subcontracting_controller import get_materials_from_supplier, make_rm_stock_entry
from erpnext.subcontracting.doctype.subcontracting_order.subcontracting_order import make_subcontracting_receipt
from erpnext.subcontracting.doctype.subcontracting_receipt.subcontracting_receipt import make_subcontract_return
from pages.job_work import DYED, DYEING, DYEING_RATE, GREY, GREY_RATE, STORES, TEMPLATE, WIP, masters
from pages.job_work import make_subcontracting_order
from seed import ensure
from worlds.aarav import COMPANY

DYER, DYER_GSTIN = "Mahavir Process House", "24AAPFM0000C1Z3"
METRES, DYED_BACK, UNUSED, REWORK = 500, 480, 20, 100
RECEIVED_ON, SENT_ON, BACK_ON, UNUSED_ON, RETURNED_ON, REDYED_ON = (
    "2026-10-01", "2026-10-05", "2026-10-19", "2026-10-20", "2026-10-22", "2026-10-29",
)
CHALLANS = {BACK_ON: "MPH/0312", REDYED_ON: "MPH/0327"}


def dyer():
    ensure(
        DYER,
        {
            "doctype": "Supplier",
            "supplier_name": DYER,
            "supplier_group": "Services",
            "supplier_type": "Company",
            "country": "India",
            "gstin": DYER_GSTIN,
            "gst_category": "Registered Regular",
        },
    )
    ensure(
        {"address_title": DYER},
        {
            "doctype": "Address",
            "address_title": DYER,
            "address_type": "Billing",
            "address_line1": "Plot 88, Palsana GIDC",
            "city": "Surat",
            "state": "Gujarat",
            "pincode": "394315",
            "country": "India",
            "gstin": DYER_GSTIN,
            "gst_category": "Registered Regular",
            "is_primary_address": 1,
            "is_shipping_address": 1,
            "links": [{"link_doctype": "Supplier", "link_name": DYER}],
        },
    )


def first_receipt_number():
    """The job work page names its receipt MAT-SCR-00001 itself, which leaves the series at 0; ours start after it."""
    if not frappe.db.exists("Series", "MAT-SCR-"):
        frappe.db.sql("insert into tabSeries (name, current) values ('MAT-SCR-', 1)")
    frappe.db.sql("update tabSeries set current = greatest(current, 1) where name = 'MAT-SCR-'")


def submitted(doc):
    doc.insert()
    doc.submit()
    return doc


def order():
    """The grey fabric in stock, the dyeing order and the challan that sends 500 m."""
    submitted(
        frappe.get_doc(
            {
                "doctype": "Stock Entry",
                "stock_entry_type": "Material Receipt",
                "purpose": "Material Receipt",
                "company": COMPANY,
                "set_posting_time": 1,
                "posting_date": RECEIVED_ON,
                "items": [{"item_code": GREY, "qty": METRES, "basic_rate": GREY_RATE, "t_warehouse": STORES}],
            }
        )
    )
    purchase = submitted(
        frappe.get_doc(
            {
                "doctype": "Purchase Order",
                "company": COMPANY,
                "supplier": DYER,
                "is_subcontracted": 1,
                "transaction_date": "2026-10-03",
                "schedule_date": "2026-10-31",
                "supplier_warehouse": WIP,
                "items": [{"item_code": DYEING, "qty": METRES, "rate": DYEING_RATE, "warehouse": STORES,
                           "fg_item": DYED, "fg_item_qty": METRES}],
            }
        )
    )
    sub_order = make_subcontracting_order(purchase.name)
    sub_order.update({"transaction_date": "2026-10-03"})
    for row in sub_order.items:
        row.warehouse = STORES
    submitted(sub_order)

    sent = frappe.get_doc(make_rm_stock_entry(sub_order.name))
    sent.update({"set_posting_time": 1, "posting_date": SENT_ON, "taxes_and_charges": TEMPLATE,
                 "taxes": get_taxes_and_charges("Sales Taxes and Charges Template", TEMPLATE)})
    for row in sent.items:
        row.s_warehouse = row.s_warehouse or STORES
    submitted(sent)
    return sub_order.name, sent.name


def receive(sub_order, date, qty, references):
    receipt = make_subcontracting_receipt(sub_order)
    receipt.update({"set_posting_time": 1, "posting_date": date, "supplier_delivery_note": CHALLANS[date]})
    receipt.items[0].qty = qty
    for doctype, name in references:
        receipt.append("doc_references", {"link_doctype": doctype, "link_name": name})
    return submitted(receipt).name


def unused(sub_order, sent):
    """The dyer sends back the 20 m of grey fabric it did not use, against the challan that sent it."""
    supplied = frappe.get_all("Subcontracting Order Supplied Item", filters={"parent": sub_order}, pluck="name")
    frappe.flags.args = {"rm_details": supplied}
    try:
        back = get_materials_from_supplier(sub_order)
    finally:
        frappe.flags.args = None
    back.update({"set_posting_time": 1, "posting_date": UNUSED_ON})
    back.append("doc_references", {"link_doctype": "Stock Entry", "link_name": sent})
    return submitted(back).name


def rework(receipt):
    """100 m came back with an uneven shade: they go back to the dyer to be dyed again."""
    back = frappe.get_doc(make_subcontract_return(receipt))
    back.update({"set_posting_time": 1, "posting_date": RETURNED_ON})
    back.items[0].qty = -REWORK
    return submitted(back).name


def october():
    """Every document of the month, made once. Returns the names the story opens."""
    masters()
    dyer()
    first_receipt_number()
    if not (sub_order := frappe.db.get_value("Subcontracting Order", {"supplier": DYER, "docstatus": 1})):
        sub_order, sent = order()
    sent = frappe.db.get_value("Stock Entry", {"subcontracting_order": sub_order, "purpose": "Send to Subcontractor",
                                               "docstatus": 1})
    receipts = dict(frappe.get_all("Subcontracting Receipt", filters={"supplier": DYER, "docstatus": 1},
                                   fields=["posting_date", "name"], as_list=True))
    receipts = {str(date): name for date, name in receipts.items()}

    first = receipts.get(BACK_ON) or receive(sub_order, BACK_ON, DYED_BACK, [("Stock Entry", sent)])
    returned_unused = frappe.db.get_value(
        "Stock Entry", {"subcontracting_order": sub_order, "is_return": 1, "docstatus": 1}
    ) or unused(sub_order, sent)
    returned = receipts.get(RETURNED_ON) or rework(first)
    second = receipts.get(REDYED_ON) or receive(
        sub_order, REDYED_ON, REWORK, [("Subcontracting Receipt", returned), ("Stock Entry", sent)]
    )
    return {"receipt": first, "unused": returned_unused, "returned": returned, "redyed": second, "sent": sent}
