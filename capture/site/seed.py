"""Bench-side entry points for the capture kit. Run from the bench with PYTHONPATH=<abs>/capture/site:

    bench --site S execute "__import__('seed').start" --kwargs "{'world': 'aarav'}"
    bench --site S execute "__import__('seed').finish" --kwargs "{'sid': '<sid>'}"
"""

import importlib
import json
import sys

import frappe
from frappe.desk.page.setup_wizard.setup_wizard import setup_complete
from frappe.sessions import Session, delete_session


def start(world, scenario=None):
    """Build the world's site state, run a scenario, and print {"sid", "data"} as the last line."""
    w = importlib.import_module(f"worlds.{world}")
    if not frappe.is_setup_complete():
        # Sandbox first, so the wizard never calls the live GST portal.
        frappe.db.set_single_value("GST Settings", "sandbox_mode", 1)
        setup_complete(w.wizard())

    other = frappe.get_all("Company", filters={"name": ("!=", w.COMPANY)}, pluck="name")
    if other:
        sys.exit(f"{frappe.local.site} holds {', '.join(other)}; world {world} needs a site with only {w.COMPANY}")

    w.records()
    data = None
    if scenario:
        # "page.function" is in pages/page.py; a bare name is in the world file.
        page, _, function = scenario.rpartition(".")
        data = getattr(importlib.import_module(f"pages.{page}") if page else w, function)()
    frappe.db.commit()

    frappe.local.request_ip = "127.0.0.1"
    # Frappe v15 reads the sid cookie from frappe.request, which bench execute doesn't have, unless form_dict has one.
    frappe.form_dict.sid = "Guest"
    sid = Session(user="Administrator", full_name="Administrator", user_type="System User").sid
    frappe.db.commit()
    print(json.dumps({"sid": sid, "data": data}, default=str))


def finish(sid):
    """Delete the session start() minted."""
    delete_session(sid=sid)
    frappe.db.commit()


def ensure(filters, doc):
    """Insert doc unless a record of its doctype matches filters (a name or a dict)."""
    if not frappe.db.exists(doc["doctype"], filters):
        frappe.get_doc(doc).insert()
