"""Mint or delete an Administrator session for headless captures: execute "__import__('session').mint" / .drop(sid)."""

import frappe
from frappe.sessions import Session, delete_session


def mint():
    frappe.local.request_ip = "127.0.0.1"
    sid = Session(user="Administrator", full_name="Administrator", user_type="System User").sid
    frappe.db.commit()
    print(sid)


def drop(sid):
    delete_session(sid=sid)
    frappe.db.commit()
