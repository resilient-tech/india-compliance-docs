---
version: 1
slug: "website-pricing"
primary_target: "website/pricing.md"
related_targets: ["website/faq.html", "pages/docs/getting-started/india_compliance_account.md"]
---

# Website pricing page

Draft: phase 4's brainstorm confirms it.

Scope: `website/pricing.md`. It takes the credit answers from the old FAQ page, `website/faq.html`. It shares its prices with the docs credits page, `pages/docs/getting-started/india_compliance_account.md`.
Mode: Persuade.
Audience: owners who compare the yearly cost with what they pay for Tally or Zoho; Frappe partners who quote a client without asking anyone; self-hosted ERPNext users who budget for credits. They come from price searches, such as the cost of one e-Invoice. Others come from the home and capability pages, or from a partner or colleague.
Job: say what India Compliance costs, the free part first, and let the reader estimate their own year. Success: the reader can state their yearly cost, or sees that Frappe Cloud includes it, and then goes to start.

Proof:

- The real prices from the docs credits page: the price steps with GST, the free trial, the smallest order, what uses a credit and how long credits last.
- The rules: the app is free; 1 request to a government portal is 1 credit; sign-in is free; Frappe Cloud includes the credits.
- One worked order and one worked estimate with demo data. For example, an estimate for an assumed 1,500 e-Invoices a month. The figure is an assumed volume for the example, not usage data.

Constraints:

- Prices come from one data file that this page and the docs credits page both read, so the two never disagree.
- Use the docs wording for validity: valid for 12 months, extended when you buy again. Never "lifetime" or "unlimited".
- Leave out NEFT payments, TDS on payments and quotations.
- No uptime figure or other claim unless Resilient Tech can back it.
- The page prices India Compliance in ERPNext only. No API product prices.
- The old addresses `/faq` and `/faq.html` redirect to the questions on this page.
- The website rules in PRODUCT.md and DESIGN.md. Page load: first load at most 150 KB compressed and 25 KB of JavaScript.

Direction:

- Lead with the free part: the app is free, and on Frappe Cloud the GST Portal features need no credits.
- Then the price of a credit and the price steps in one short table, with GST shown.
- Then an estimate the reader can follow for their own volume: a worked example, or a small calculator inside the JavaScript budget.
- Then what uses a credit, and how to use fewer.
- Then a short list of questions, with the answers from the old FAQ page, checked against the docs.
- How to buy: in the India Compliance Account page inside ERPNext. Link to the docs steps. The website explains credits; it does not sell them.
- One main next step: start.

Open decisions:

- Frappe Cloud: whether the page shows Frappe Cloud's own plan prices, or only says that Frappe Cloud includes the credits.
