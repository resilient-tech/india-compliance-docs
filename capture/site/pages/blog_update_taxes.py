"""blog/update-taxes-for-items: Aarav Textiles moves its polyester yarn from 12% to 5% GST for the cut of 22 September 2025.

Every run puts the HSN code and its 2 yarns back at 12% alone, so the video adds the 5% row again.
"""

import frappe
from seed import ensure
from worlds.aarav import ABBR

# Law: from 22 September 2025, yarn of synthetic staple fibres (5509) is taxed at 5%, down from 12%.
HSN = "55092100"
YARNS = ["Polyester Spun Yarn 30s", "Polyester Spun Yarn 40s"]
OLD_RATE = f"GST 12% - {ABBR}"


def before_cut():
    """Back to 12% alone, written straight to the tables, so the form's activity shows no edits from earlier runs."""
    for item_code in YARNS:
        ensure(
            item_code,
            {
                "doctype": "Item",
                "item_code": item_code,
                "item_group": "Raw Material",
                "stock_uom": "Kg",
                "gst_hsn_code": HSN,
                "is_stock_item": 1,
            },
        )
    for doctype, name in [("Item", item_code) for item_code in YARNS] + [("GST HSN Code", HSN)]:
        frappe.db.delete("Item Tax", {"parenttype": doctype, "parent": name})
        frappe.get_doc(
            {"doctype": "Item Tax", "name": frappe.generate_hash(length=10), "parenttype": doctype, "parent": name, "parentfield": "taxes", "idx": 1,
             "item_tax_template": OLD_RATE}
        ).db_insert()
        frappe.db.delete("Version", {"ref_doctype": doctype, "docname": name})
        frappe.db.delete("Comment", {"reference_doctype": doctype, "reference_name": name})
        frappe.clear_document_cache(doctype, name)
    # The list opens without the filter an earlier run typed.
    from frappe.model.utils.user_settings import clear_user_settings_cache

    frappe.db.sql("delete from `__UserSettings` where doctype = 'GST HSN Code'")
    clear_user_settings_cache("GST HSN Code")
    return {"hsn": HSN}
