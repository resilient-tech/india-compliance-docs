"""purchase-reconciliation/gst_return_export: Resilient Tech exports its GSTR-2B of September 2026 to Excel.

The sandbox refuses the Returns API, so the 2B is the one the reconciliation page saves, as the GST Portal would return it.
That 2B has no ITC summary block, which the portal sends; this page adds one from the 2B's own invoices.
"""

import frappe
from frappe.utils import flt
from worlds.resilient import ADDRESSES, RECO_PERIOD, reconcile_september

from india_compliance.gst_india.doctype.gst_return_log.gst_return_log import RAW_FIELD, get_gst_return_log

TAX_FIELDS = ("igst", "cgst", "sgst", "cess")


def documents():
    name = f"GSTR2b-{RECO_PERIOD}-{ADDRESSES[0][2]}"
    if not frappe.db.get_value("GST Return Log", name, "raw_gov_data"):
        reconcile_september()

    log = get_gst_return_log(name)
    raw = log.get_json_for(RAW_FIELD)
    if not raw.get("itcsumm"):
        invoices = [inv for supplier in raw["docdata"].get("b2b", []) for inv in supplier.get("inv", [])]
        totals = {tax: flt(sum(flt(inv.get(tax)) for inv in invoices), 2) for tax in TAX_FIELDS}
        raw["itcsumm"] = {"itcavl": {"nonrevsup": {**totals, "b2b": totals}}, "itcunavl": {}, "itcrev": {}}
        log.update_json_for(RAW_FIELD, raw, overwrite=True)
        # The export tool caches each month's summary; drop it, so the cards read the block above.
        log.db_set("section_summary", None)
    return {"gstin": ADDRESSES[0][2], "month": "2026-09-01"}
