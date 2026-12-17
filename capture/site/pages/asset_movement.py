"""ewaybill-and-einvoice/generating_e_waybill, Asset Movement: Aarav Textiles moves a rapier loom to its weaving unit.

Both units are in Surat and share the company GSTIN, so the e-Waybill is "For Own Use". Every run moves the loom again, dated today.
"""

import frappe
from frappe.utils import today
from seed import ensure
from worlds.aarav import ADDRESSES, COMPANY

from india_compliance.gst_india.overrides.asset_movement import set_naming_for_e_waybill

COMPANY_GSTIN = ADDRESSES[0][1]
MILL_ADDRESS = f"{COMPANY}-Billing"
UNIT, UNIT_ADDRESS = "Aarav Textiles Weaving Unit", "Aarav Textiles Weaving Unit-Office"
MILL, WEAVING = "Pandesara Mill", "Sachin Weaving Unit"
LOOM_ITEM, LOOM = "Rapier Loom", "Rapier Loom RL-7"
# Bought in November 2026, so no depreciation is booked yet and its value is its cost.
COST = 650000
# The video opens the movement by this name, so every run gives it the same one.
MOVEMENT = "ASM-26-00001"


def masters():
    if not frappe.db.get_single_value("GST Settings", "enable_e_waybill_from_asset_movement"):
        frappe.db.set_single_value("GST Settings", "enable_e_waybill_from_asset_movement", 1)
        # set_single_value skips GST Settings' on_update, which shortens the series to fit an e-Waybill.
        set_naming_for_e_waybill()
    # The browser reads GST Settings from the cached boot info, which set_single_value leaves as it was.
    frappe.clear_document_cache("GST Settings", "GST Settings")
    frappe.cache.delete_key("bootinfo")

    ensure(
        {"address_title": UNIT},
        {
            "doctype": "Address",
            "address_title": UNIT,
            "address_type": "Office",
            "address_line1": "Plot 118, Sachin GIDC",
            "city": "Surat",
            "state": "Gujarat",
            "pincode": "394230",
            "country": "India",
            "gstin": COMPANY_GSTIN,
            "gst_category": "Registered Regular",
            "is_your_company_address": 1,
            "links": [{"link_doctype": "Company", "link_name": COMPANY}],
        },
    )
    for location in (MILL, WEAVING):
        ensure(location, {"doctype": "Location", "location_name": location})

    abbr = frappe.db.get_value("Company", COMPANY, "abbr")
    ensure(
        "Textile Machinery",
        {
            "doctype": "Asset Category",
            "asset_category_name": "Textile Machinery",
            "accounts": [
                {
                    "company_name": COMPANY,
                    "fixed_asset_account": f"Plants and Machineries - {abbr}",
                    "accumulated_depreciation_account": f"Accumulated Depreciation - {abbr}",
                    "depreciation_expense_account": f"Depreciation - {abbr}",
                }
            ],
        },
    )
    ensure(
        LOOM_ITEM,
        {
            "doctype": "Item",
            "item_code": LOOM_ITEM,
            "item_group": "All Item Groups",
            "stock_uom": "Nos",
            "gst_hsn_code": "84463011",
            "is_stock_item": 0,
            "is_fixed_asset": 1,
            "asset_category": "Textile Machinery",
        },
    )
    if not frappe.db.exists("Asset", {"asset_name": LOOM, "docstatus": 1}):
        frappe.get_doc(
            {
                "doctype": "Asset",
                "asset_name": LOOM,
                "item_code": LOOM_ITEM,
                "company": COMPANY,
                "location": MILL,
                "is_existing_asset": 1,
                "purchase_date": "2026-11-02",
                "available_for_use_date": "2026-11-05",
                "gross_purchase_amount": COST,
                "net_purchase_amount": COST,
                "calculate_depreciation": 0,
            }
        ).insert().submit()
    return frappe.db.get_value("Asset", {"asset_name": LOOM, "docstatus": 1})


def movement(asset, submit=True):
    """Move the loom from the mill to the weaving unit. An earlier run's movement and e-Waybill go first."""
    if frappe.db.exists("Asset Movement", MOVEMENT):
        old = frappe.get_doc("Asset Movement", MOVEMENT)
        frappe.db.delete("e-Waybill Log", {"reference_name": MOVEMENT})
        if old.docstatus == 1:
            old.db_set("ewaybill", "")
            old.cancel()
        frappe.delete_doc("Asset Movement", MOVEMENT, force=True)
    # A cancelled movement leaves the asset where it went, so the loom goes back to the mill by hand.
    frappe.db.set_value("Asset", asset, "location", MILL)

    doc = frappe.get_doc(
        {
            "doctype": "Asset Movement",
            "company": COMPANY,
            "purpose": "Transfer",
            "transaction_date": f"{today()} 10:30:00",
            "assets": [{"asset": asset, "source_location": MILL, "target_location": WEAVING}],
            "bill_from_address": MILL_ADDRESS,
            "bill_to_address": UNIT_ADDRESS,
        }
    )
    doc.insert(set_name=MOVEMENT)
    if submit:
        doc.submit()
    return doc


def documents():
    """A submitted movement with no e-Waybill yet, for the video and the stills."""
    asset = masters()
    doc = movement(asset)
    return {"movement": doc.name, "asset": asset, "value": doc.assets[0].taxable_value, "vehicle": "GJ05CT2716"}
