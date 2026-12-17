"""Resilient Tech's November 2026 API requests, for the India Compliance API Usage report."""

from datetime import datetime, timedelta

import frappe

BASE_URL = "https://asp.resilient.tech"
# 1,818 requests, 118 of them sign-ins: 1,700 credits.
REQUESTS = {
    "/standard/ei/api/invoice": 1580,
    "/standard/ei/api/auth": 118,
    "/commonapi/search": 104,
    "/standard/ei/api/invoice/cancel": 16,
}
MARK = "DOCS-USAGE-"


def november_usage():
    """Log rows only: they stand for requests, and nothing is sent."""
    if frappe.db.count("Integration Request", {"request_id": ("like", f"{MARK}%")}) == sum(REQUESTS.values()):
        return
    frappe.db.delete("Integration Request", {"request_id": ("like", f"{MARK}%")})

    start, minutes = datetime(2026, 11, 1, 9), 30 * 24 * 60 - 10 * 60
    rows = []
    for path, count in REQUESTS.items():
        for i in range(count):
            at = start + timedelta(minutes=i * minutes // count)
            name = f"{MARK}{len(rows):05d}"
            rows.append((name, at, at, "Administrator", "Administrator", name, "India Compliance API", BASE_URL + path, "Completed"))
    frappe.db.bulk_insert(
        "Integration Request",
        ["name", "creation", "modified", "owner", "modified_by", "request_id", "integration_request_service", "url", "status"],
        rows,
    )
