# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

### Docs

- **First:** an accountant at an Indian business that runs ERPNext with India Compliance, with 1 to a few GSTINs. They raise invoices, keep purchases right, and prepare GST returns each month. Often they work with an outside CA who files. Confirmed by Smit, 18 Dec 2026.
- **Next:** someone deciding whether India Compliance fits (owner, finance head, CA, consultant); a new user who has just installed it; an implementer setting it up for a client; a developer customising it. The research for this: GitHub issues, the Frappe forum and Algolia searches, 18 Dec 2026.
- People with an error message are common on GitHub. They reach the docs through search and the feature's own page, not the home page.

### Website

- **Readers:** people new to India Compliance who check what it offers (Smit, 18 Dec 2026). The groups, from the website research:
  - owners and CEOs of Indian businesses that choose an ERP, often on Tally or Zoho today;
  - CTOs and IT heads, who check hosting, security, upgrades and lock-in;
  - CFOs and finance heads, who own the returns and the ITC;
  - CAs and tax consultants who advise a client;
  - Frappe partners and implementers, who set up ERPNext for many clients;
  - ERPNext users, self-hosted or on Frappe Cloud, who do not use the app yet;
  - businesses on Tally, Zoho Books or ClearTax that look for an alternative.
- **Out of scope:** developers who want only a GST API. The website does not sell or document an API product.
- Existing users go to the docs.
- What each group needs is a hypothesis from the website research, 18 Dec 2026. Search Console, docs search logs and forum threads confirm or cut it.

## Product Purpose

The docs show what India Compliance does and take each reader to the task in hand: set it up, record GST on sales and purchases, generate e-Invoices and e-Waybills, reconcile purchases, and file GST returns from ERPNext. Success: a newcomer sees what is possible in one screen, and a returning accountant reaches their task in one click.

The website, indiacompliance.app, shows people new to India Compliance what they get: GST on every invoice and bill, e-Invoices and e-Waybills, and GST returns from the same books, in ERPNext. It sends existing users to the docs. Success: a visitor who lands on any page knows what India Compliance is and takes one next step.

## Positioning

India Compliance is a free, open-source app that adds Indian GST, e-Invoice, e-Waybill, GST returns and TDS inside ERPNext, so the return comes from the same books as the invoice. Features that talk to the GST Portal use credits per request; Frappe Cloud includes them.

The website presents India Compliance as one product that simplifies compliance and works with ERPNext. ERPNext stays part of the brand (Smit, 18 Dec 2026).

## Operating Context

- Readers work in ERPNext (version 15 or 16) on Frappe Cloud or self-hosted, alongside the GST Portal and the e-Invoice and e-Waybill portals.
- The monthly cycle for a regular monthly filer: GSTR-1 by the 11th, GSTR-2B generated on the 14th (IMS actions before GSTR-3B), GSTR-3B by the 20th. QRMP filers have other dates. Annual GSTR-9 and 9C by 31 December.
- Law and portal rules change often, through GSTN advisories and CBIC notifications.
- Website visitors are expected to arrive from searches (how-to, law and process, comparison, capability and price), the Frappe Cloud marketplace, the Frappe forum, GitHub, word of mouth and AI assistants. Most do not start on the home page. This comes from the website research, 18 Dec 2026.

## Capabilities and Constraints

- Capabilities: GST setup; GST on sales and purchases (exports, SEZ, reverse charge, imports and Bill of Entry, ISD, credit and debit notes); e-Invoice and e-Waybill; GSTIN verification; purchase reconciliation with GSTR-2A and 2B, and IMS; GSTR-1, GSTR-3B and GSTR-9; TDS; GST reports; audit trail.
- Not supported today: TCS, Form 26Q, GSTR-6 filing.
- Cost: the app is free. GST Portal features use India Compliance API credits; the India Compliance Account page holds the prices. Frappe Cloud sites need no account.
- Built with VitePress; Algolia DocSearch powers search; Cloudflare Pages deploys every pull request.
- The website is in `website/`, a separate Cloudflare Pages project. Today it is the old static site; it is rebuilt in VitePress with the docs' design system (`DESIGN.md`).

## Brand Commitments

- Name: India Compliance. Publisher: Resilient Tech.
- Voice: Simplified Technical English. Short sentences, no contractions, no em dashes, no marketing words. Pages read as if a person wrote them.
- On the website the voice is measured marketing copy: every word weighed, about what the reader gets, not a list of features. Each page settles its own wording. The docs keep the voice above (Smit, 19 Dec 2026).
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
5. On the website, every page is a front door: it says what India Compliance is in one line and offers one next step.
6. On the website, show what the reader gets before how it works, and never a bare list of features.

## Accessibility & Inclusion

Many readers use a phone. Text must read at 375px wide, targets are at least 24px, and the page works with a keyboard and a screen reader.

The website follows the same rules.
