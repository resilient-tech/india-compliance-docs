---
version: 1
slug: "website-capability"
primary_target: "website/features/<slug>.md"
related_targets: []
---

# Website capability page

Draft: phase 4's brainstorm confirms it.

Scope: one page for each area of GST work, at `website/features/<slug>.md`. Four pages to start: GST on sales and purchases; e-Invoice and e-Waybill; GST returns (GSTR-1, GSTR-3B and GSTR-9); purchase reconciliation and IMS. Phase 4 picks the slugs.
Mode: Persuade.
Audience: finance heads who own the returns and the ITC; CAs and tax consultants who advise a client; Frappe partners who scope a client project; ERPNext users who do GST by hand or in another tool. They come from searches for software that does one job, such as GSTR-2B reconciliation or e-Invoices from an ERP. Others come from the home page or an AI assistant.
Job: show what the reader gets in one area of GST work, prove it with the product, and offer one next step. Success: the reader sees the work take a few steps in ERPNext, then goes to start, to pricing or to the docs.

Proof:

- One to three animated product moments of the real ERPNext screens for the area, with the capture kit's demo data.
- The result in the reader's terms. For example, on the returns page: the return comes from the same books as the invoice, so nobody fixes differences in a spreadsheet.
- What the area does not cover yet, named plainly. PRODUCT.md lists the gaps.
- A date and a source for each claim about the law.
- A link to the docs section for the area.

Constraints:

- The website rules in PRODUCT.md and DESIGN.md.
- Page load: first load at most 150 KB compressed and 25 KB of JavaScript, plus at most 10 KB for each moment. A page with three moments is at most 180 KB.
- Moments copy ERPNext closely, trimmed to the fields that matter. No screen recordings. No value wraps; no text below 12 px; one moment plays at a time.
- Check every figure in a moment against the demo companies' states and the law.
- The e-Invoice and e-Waybill page is about the feature in ERPNext. No API product pages or API prices.
- Error messages and their fixes stay on the docs pages.

Direction:

- Open on what changes in the reader's month, in one claim and one sentence. Say what India Compliance is in one line, for a visitor who starts on this page.
- Show the moment next: one task, one result, three steps or fewer. Its step list beside it is its text version.
- Then the rest of the area as a few short groups of results, each with a link to its docs page. Never a bare list of features.
- Where the area uses the GST Portal, say what it costs in credits and link to pricing.
- Steps and setup stay in the docs. Link to them; do not repeat them.
- One main next step: start, with the same choices as the home page.

Open decisions:

- Moment format: which format each page uses. The options are one task on one screen (built in phase 3), before and after, or one task across several screens.
- Proof: what proof the pages can show. No invented testimonials, customer counts or usage numbers.
- Data: whether Search Console data is available to confirm which areas people search for, and so which page comes first.
