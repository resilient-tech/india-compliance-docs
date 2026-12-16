"""ewaybill-and-einvoice/generating_e_waybill: Aarav Textiles sends fabric to Bengaluru. Every run makes new invoices, dated today."""

from unittest.mock import patch

import frappe
from erpnext.controllers.accounts_controller import get_taxes_and_charges
from frappe.utils import add_days, now_datetime, today
from seed import ensure
from worlds.aarav import ABBR, ADDRESSES, COMPANY

from india_compliance.gst_india.api_classes.nic.e_waybill import EWaybillAPI
from india_compliance.gst_india.utils import e_invoice, e_waybill

COMPANY_GSTIN = ADDRESSES[0][1]
BENGALURU, AHMEDABAD = "Rangoli Apparels Pvt Ltd", "Rathi Fashions Pvt Ltd"
TRANSPORTER, TRANSPORTER_GSTIN = "Sahyog Roadlines Pvt Ltd", "24AABCS0000K1Z0"
VEHICLE, NEW_VEHICLE = "GJ05ZZ1234", "MH12ZZ5678"
# Surat to Bengaluru. An e-Waybill is valid for 1 day for every 200 km.
DISTANCE, VALID_DAYS = 1260, 7
PORTAL_TIME = "%d/%m/%Y %I:%M:%S %p"


class Portal:
    """Answers as the e-Waybill portal does. The sandbox answers with the GSTINs of its own test companies."""

    def __init__(self, data, vehicles):
        self.data, self.vehicles = data, vehicles

    def generate_e_waybill(self, data):
        return frappe._dict(ewayBillNo=self.data["ewbNo"], ewayBillDate=self.data["ewayBillDate"],
                            validUpto=self.data["validUpto"])

    def get_e_waybill(self, number):
        rows = [
            {"transMode": "1", "vehicleNo": vehicle, "fromPlace": place, "enteredDate": self.data["ewayBillDate"],
             "userGSTINTransin": COMPANY_GSTIN}
            for vehicle, place in self.vehicles
        ]
        return frappe._dict(self.data, VehiclListDetails=rows)

    def update_vehicle_info(self, data):
        self.vehicles.append((data["vehicleNo"], data["fromPlace"]))
        return frappe._dict(validUpto=self.data["validUpto"])

    def cancel_e_waybill(self, data):
        return frappe._dict(cancelDate=now_datetime().strftime(PORTAL_TIME))


def sale(customer, metres):
    in_state = customer == AHMEDABAD
    template = f"Output GST {'In' if in_state else 'Out'}-state - {ABBR}"
    doc = frappe.get_doc(
        {
            "doctype": "Sales Invoice",
            "company": COMPANY,
            "customer": customer,
            "posting_date": today(),
            "due_date": today(),
            "taxes_and_charges": template,
            "taxes": get_taxes_and_charges("Sales Taxes and Charges Template", template),
            "items": [{"item_code": "Cotton Poplin 60s", "qty": metres, "rate": 185}],
        }
    )
    doc.insert()
    doc.submit()
    # The IRN is on the invoice already, so the pictures are about the e-Waybill alone.
    e_invoice.mark_e_invoice_as_generated(
        doc.doctype,
        doc.name,
        {"irn": frappe.generate_hash(length=64), "ack_no": "1126260000" + doc.name[-5:], "ack_dt": str(now_datetime())},
    )
    doc.reload()
    return doc


def send(doc):
    """Generate the e-Waybill of a submitted invoice, and save what the portal has on it."""
    doc.db_set({"vehicle_no": VEHICLE, "distance": DISTANCE, "mode_of_transport": "Road", "gst_vehicle_type": "Regular"})
    builder = e_waybill.EWaybillData(doc)
    builder.sandbox_mode = False
    now = now_datetime()
    data = {
        **builder.get_data(),
        # 12 digits, as on the portal; the invoice number keeps it unique on the site.
        "ewbNo": f"6616120{int(doc.name[-5:]):05d}",
        "ewayBillDate": now.strftime(PORTAL_TIME),
        "validUpto": add_days(now, VALID_DAYS).strftime("%d/%m/%Y 11:59:00 PM"),
        "actualDist": DISTANCE,
        "transporterId": "",
        "transporterName": "",
    }
    portal = Portal(data, [(VEHICLE, "Surat")])
    with patch.object(EWaybillAPI, "create", lambda doc: portal):
        e_waybill.log_and_process_e_waybill_generation(doc, portal.generate_e_waybill(data))
        log = frappe.get_doc("e-Waybill Log", doc.ewaybill)
        e_waybill._fetch_e_waybill_data(doc, log)
    log.db_set("is_generated_in_sandbox_mode", 0)
    return portal


def documents():
    """The invoices the page's stories open, each in the state its picture needs."""
    ensure(
        TRANSPORTER,
        {
            "doctype": "Supplier",
            "supplier_name": TRANSPORTER,
            "supplier_group": "Services",
            "supplier_type": "Company",
            "country": "India",
            "is_transporter": 1,
            "gstin": TRANSPORTER_GSTIN,
            "gst_category": "Registered Regular",
            "gst_transporter_id": TRANSPORTER_GSTIN,
        },
    )

    # bench execute has no response to run a portal call after, and the demo bench no worker.
    def skip(*args, **kwargs):
        pass

    with (
        patch.object(e_invoice, "run_after_response_or_enqueue", skip),
        patch.object(e_waybill, "run_after_response_or_enqueue", skip),
    ):
        pending = [sale(BENGALURU, 300), sale(BENGALURU, 400), sale(AHMEDABAD, 350)]

        moving = sale(BENGALURU, 300)
        send(moving)

        # One e-Waybill with a whole life: generated, moved to another vehicle, cancelled.
        cancelled = sale(BENGALURU, 300)
        portal = send(cancelled)
        number = cancelled.ewaybill
        cancelled.db_set("irn", "")
        with patch.object(EWaybillAPI, "create", lambda doc: portal):
            e_waybill.update_vehicle_info(
                doctype=cancelled.doctype,
                docname=cancelled.name,
                values={"vehicle_no": NEW_VEHICLE, "mode_of_transport": "Road", "gst_vehicle_type": "Regular",
                        "place_of_change": "Pune", "state": "Maharashtra", "reason": "Due to Break Down"},
            )
            e_waybill._fetch_e_waybill_data(cancelled, frappe.get_doc("e-Waybill Log", number))
            e_waybill.cancel_e_waybill(
                doctype=cancelled.doctype, docname=cancelled.name, values={"reason": "Order Cancelled", "remark": ""}
            )

    return {
        "pending": [doc.name for doc in pending],
        "moving": moving.name,
        "ewaybill": moving.ewaybill,
        "cancelled": number,
        "vehicle": VEHICLE,
        "new_vehicle": NEW_VEHICLE,
        "transporter": TRANSPORTER,
        "today": today(),
        "valid_upto": add_days(today(), VALID_DAYS),
    }
