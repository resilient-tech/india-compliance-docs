"""configuration/job_work: Aarav Textiles sends 1,000 m of grey fabric to a dyer in August 2026 and gets it back dyed.

The half-year April to September 2026 is the one the ITC-04 report opens on in December 2026.
"""

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from erpnext.controllers.subcontracting_controller import make_rm_stock_entry
from erpnext.subcontracting.doctype.subcontracting_order.subcontracting_order import make_subcontracting_receipt
from seed import ensure
from worlds.aarav import ABBR, COMPANY

try:
    from erpnext.buying.doctype.purchase_order.mapper import make_subcontracting_order
except ImportError:  # Version 16 keeps it in the doctype's own file.
    from erpnext.buying.doctype.purchase_order.purchase_order import make_subcontracting_order

JOB_WORKER, JOB_WORKER_GSTIN = "Shreeji Dyeing Works", "24ABQFS0000H1ZK"
GREY, DYED, DYEING = "Grey Cotton Fabric", "Dyed Cotton Fabric", "Fabric Dyeing"
ITEMS = [
    # (item_code, hsn, stock item, sub-contracted)
    (GREY, "52081190", 1, 0),
    (DYED, "52083190", 1, 1),
    # Law: textile job work is taxed at 5%.
    (DYEING, "998821", 0, 0),
]
METRES, GREY_RATE, DYEING_RATE = 1000, 90, 12
SENT_ON, BACK_ON, CHALLAN = "2026-08-06", "2026-08-20", "SDW/0214"
# The video opens the receipt by this name, so every run gives it the same one.
RECEIPT = "MAT-SCR-00001"
STORES, WIP = f"Stores - {ABBR}", f"Work In Progress - {ABBR}"
# The job worker is in Gujarat too, so CGST and SGST.
TEMPLATE = f"Output GST In-state - {ABBR}"


def masters():
    # The GST on a job work challan needs this switch, so ITC-04 gets the rates.
    frappe.db.set_single_value("GST Settings", "enable_e_waybill_for_sc", 1)
    # The browser reads GST Settings from the cached boot info, which set_single_value leaves as it was.
    frappe.clear_document_cache("GST Settings", "GST Settings")
    frappe.cache.delete_key("bootinfo")
    for item_code, hsn, stock, sub_contracted in ITEMS:
        ensure(
            item_code,
            {
                "doctype": "Item",
                "item_code": item_code,
                "item_group": "Fabrics" if stock else "Services",
                "stock_uom": "Meter",
                "gst_hsn_code": hsn,
                "is_stock_item": stock,
                "is_sub_contracted_item": sub_contracted,
                "taxes": [{"item_tax_template": f"GST 5% - {ABBR}"}],
            },
        )
    ensure(
        JOB_WORKER,
        {
            "doctype": "Supplier",
            "supplier_name": JOB_WORKER,
            "supplier_group": "Services",
            "supplier_type": "Company",
            "country": "India",
            "gstin": JOB_WORKER_GSTIN,
            "gst_category": "Registered Regular",
        },
    )
    ensure(
        {"address_title": JOB_WORKER},
        {
            "doctype": "Address",
            "address_title": JOB_WORKER,
            "address_type": "Billing",
            "address_line1": "Plot 17, Sachin GIDC",
            "city": "Surat",
            "state": "Gujarat",
            "pincode": "394230",
            "country": "India",
            "gstin": JOB_WORKER_GSTIN,
            "gst_category": "Registered Regular",
            "is_primary_address": 1,
            "is_shipping_address": 1,
            "links": [{"link_doctype": "Supplier", "link_name": JOB_WORKER}],
        },
    )
    if not frappe.db.exists("BOM", {"item": DYED, "docstatus": 1}):
        frappe.get_doc(
            {
                "doctype": "BOM",
                "item": DYED,
                "company": COMPANY,
                "quantity": 1,
                "is_default": 1,
                "items": [{"item_code": GREY, "qty": 1, "rate": GREY_RATE, "source_warehouse": STORES}],
            }
        ).insert().submit()


def order():
    """The dyeing order and the challan that sends the grey fabric, made once."""
    if name := frappe.db.get_value("Subcontracting Order", {"supplier": JOB_WORKER, "docstatus": 1}):
        return name

    stock = frappe.get_doc(
        {
            "doctype": "Stock Entry",
            "stock_entry_type": "Material Receipt",
            "purpose": "Material Receipt",
            "company": COMPANY,
            "set_posting_time": 1,
            "posting_date": "2026-08-01",
            "items": [{"item_code": GREY, "qty": METRES, "basic_rate": GREY_RATE, "t_warehouse": STORES}],
        }
    ).insert()
    stock.submit()

    purchase = frappe.get_doc(
        {
            "doctype": "Purchase Order",
            "company": COMPANY,
            "supplier": JOB_WORKER,
            "is_subcontracted": 1,
            "transaction_date": "2026-08-04",
            "schedule_date": "2026-08-31",
            "supplier_warehouse": WIP,
            "items": [{"item_code": DYEING, "qty": METRES, "rate": DYEING_RATE, "warehouse": STORES,
                       "fg_item": DYED, "fg_item_qty": METRES}],
        }
    ).insert()
    purchase.submit()

    sub_order = make_subcontracting_order(purchase.name)
    sub_order.update({"transaction_date": "2026-08-04"})
    for row in sub_order.items:
        row.warehouse = STORES
    sub_order.insert()
    sub_order.submit()

    send(sub_order.name)
    return sub_order.name


def send(sub_order):
    """The challan for the grey fabric. The order's taxes do not come along, so it gets the template the page selects."""
    sent = frappe.get_doc(make_rm_stock_entry(sub_order))
    sent.update({"set_posting_time": 1, "posting_date": SENT_ON, "taxes_and_charges": TEMPLATE,
                 "taxes": get_taxes_and_charges("Sales Taxes and Charges Template", TEMPLATE)})
    for row in sent.items:
        row.s_warehouse = row.s_warehouse or STORES
    sent.insert()
    sent.submit()
    return sent.name


def receipt(sub_order, submit=False):
    """A receipt of all 1,000 m on 20 Aug, without its original challan: the video adds it."""
    back = make_subcontracting_receipt(sub_order)
    back.update({"set_posting_time": 1, "posting_date": BACK_ON})
    back.insert(set_name=RECEIPT)
    if submit:
        back.supplier_delivery_note = CHALLAN
        back.append("doc_references", {"link_doctype": "Stock Entry", "link_name": sent_challan(sub_order)})
        back.save()
        back.submit()
    return back.name


def sent_challan(sub_order):
    return frappe.db.get_value("Stock Entry", {"subcontracting_order": sub_order, "docstatus": 1}, "name")


def documents():
    """The order and its challan, and a fresh draft receipt: an earlier run's receipt is cancelled and deleted."""
    masters()
    sub_order = order()
    for name in frappe.get_all("Subcontracting Receipt", filters={"supplier": JOB_WORKER, "is_return": 0}, pluck="name"):
        doc = frappe.get_doc("Subcontracting Receipt", name)
        if doc.docstatus == 1:
            doc.cancel()
        frappe.delete_doc("Subcontracting Receipt", name, force=True)
    return {"order": sub_order, "challan": sent_challan(sub_order), "receipt": receipt(sub_order), "jw_challan": CHALLAN}


def received():
    """Like documents(), with the receipt submitted, for the stills."""
    data = documents()
    frappe.delete_doc("Subcontracting Receipt", data["receipt"], force=True)
    data["receipt"] = receipt(data["order"], submit=True)
    return data
