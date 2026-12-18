# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **First:** an accountant at an Indian business that runs ERPNext with India Compliance, with 1 to a few GSTINs. They raise invoices, keep purchases right, and prepare GST returns each month. Often they work with an outside CA who files. Confirmed by Smit, 18 Dec 2026.
- **Next:** someone deciding whether India Compliance fits (owner, finance head, CA, consultant); a new user who has just installed it; an implementer setting it up for a client; a developer customising it. The research for this: GitHub issues, the Frappe forum and Algolia searches, 18 Dec 2026.
- People with an error message are common on GitHub. They reach the docs through search and the feature's own page, not the home page.

## Product Purpose

The docs show what India Compliance does and take each reader to the task in hand: set it up, record GST on sales and purchases, generate e-Invoices and e-Waybills, reconcile purchases, and file GST returns from ERPNext. Success: a newcomer sees what is possible in one screen, and a returning accountant reaches their task in one click.

## Positioning

India Compliance is a free, open-source app that adds Indian GST, e-Invoice, e-Waybill, GST returns and TDS inside ERPNext, so the return comes from the same books as the invoice. Features that talk to the GST Portal use credits per request; Frappe Cloud includes them.

## Operating Context

- Readers work in ERPNext (version 15 or 16) on Frappe Cloud or self-hosted, alongside the GST Portal and the e-Invoice and e-Waybill portals.
- The monthly cycle for a regular monthly filer: GSTR-1 by the 11th, GSTR-2B generated on the 14th (IMS actions before GSTR-3B), GSTR-3B by the 20th. QRMP filers have other dates. Annual GSTR-9 and 9C by 31 December.
- Law and portal rules change often, through GSTN advisories and CBIC notifications.

## Capabilities and Constraints

- Capabilities: GST setup; GST on sales and purchases (exports, SEZ, reverse charge, imports and Bill of Entry, ISD, credit and debit notes); e-Invoice and e-Waybill; GSTIN verification; purchase reconciliation with GSTR-2A and 2B, and IMS; GSTR-1, GSTR-3B and GSTR-9; TDS; GST reports; audit trail.
- Not supported today: TCS, Form 26Q, GSTR-6 filing.
- Cost: the app is free. GST Portal features use India Compliance API credits; the India Compliance Account page holds the prices. Frappe Cloud sites need no account.
- Built with VitePress; Algolia DocSearch powers search; Cloudflare Pages deploys every pull request.

## Brand Commitments

- Name: India Compliance. Publisher: Resilient Tech.
- Voice: Simplified Technical English. Short sentences, no contractions, no em dashes, no marketing words. Pages read as if a person wrote them.
- The home page does not lead with errors, and the top bar has no error link (Smit, 18 Dec 2026).

## Evidence on Hand

- Screenshots and clips from the capture kit's demo site, in each section's `assets/` folder.
- Blog posts in `pages/blog/`.
- No testimonials, customer counts or usage numbers. Do not invent them.
- The repo is public: no real customer GSTIN, PAN, names or invoice numbers. Resilient Tech and Frappe appear with their own GSTINs.

## Product Principles

1. Show what the reader can do before how it works.
2. Every claim about law carries a date, and stays current.
3. Errors are fixed where the reader meets them: in search and on the feature's page.
4. One click from the home page to the task.

## Accessibility & Inclusion

Many readers use a phone. Text must read at 375px wide, targets are at least 24px, and the page works with a keyboard and a screen reader.
