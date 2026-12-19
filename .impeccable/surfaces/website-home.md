---
version: 1
slug: "website-home"
primary_target: "website/index.md"
related_targets: ["website/index.html"]
---

# Website home page

Draft: phase 4's brainstorm confirms it.

Scope: `website/index.md` and the parts it uses: the website header, the shared footer and one or two animated product moments. It replaces the old home, `website/index.html`.
Mode: Persuade.
Audience: people new to India Compliance. They come from the Frappe Cloud marketplace, Frappe's own pages, the Frappe forum, the GitHub README, a partner, a CA, a colleague or an AI assistant. They are owners of Indian businesses that choose an ERP, CTOs and IT heads, Frappe partners and implementers, and ERPNext users who do not use the app yet.
Job: in one screen, say what India Compliance is, who it is for and what it costs, and show the next step. Success: the visitor takes one next step: to start, to a capability page or to pricing.

Proof:

- An animated product moment near the top. The kit's first moment fits: the reader submits a sales invoice, and its e-Invoice and e-Waybill arrive on it.
- Facts a visitor can check: free and open source under GPL-3.0; works with ERPNext version 15 and 16; Frappe Cloud includes the credits for GST Portal features; made by Resilient Tech; a link to the GitHub repo.

Constraints:

- The website rules in PRODUCT.md and DESIGN.md: teal is the one accent, the stamp in ink beside the name in the header, light and dark, readable at 375 px.
- Voice: measured marketing copy. Weigh every word. Say what the reader gets; never a list of features.
- Page load: first load at most 150 KB compressed, fonts included. At most 100 KB of fonts and 25 KB of JavaScript. The moments count inside the 150 KB, and each moment is at most 10 KB. VitePress multi-page mode.
- Moments: drawn close copies of real ERPNext screens, trimmed to the fields that matter, with demo data. Three steps or fewer. No value wraps; no text below 12 px. A pause control; one moment plays at a time. No screen recordings and no video.
- No testimonials, customer counts or usage numbers until the proof decision below allows them. Never invent them.
- No error content. No API product pages or API prices.

Direction:

- Open with one claim and one sentence about what the reader gets: GST on every invoice and bill, e-Invoices and e-Waybills, and returns from the same books, in ERPNext. ERPNext is in the first lines.
- Show what only India Compliance can show. The GST work happens inside ERPNext, so the invoice, its e-Invoice and the return come from the same books. The moment sits in the first viewport, so the visitor sees a task take a few steps.
- Show coverage by the job an accountant does, in four groups: sales and purchases with the right GST; e-Invoice and e-Waybill; GST returns; purchase reconciliation and IMS. Each group says what the reader gets in one line and links to its capability page. One line names the rest, such as TDS and the audit trail.
- Make the start block the action in its working form: the Frappe Cloud sign-up, and the install command for your own server, ready to copy. A link to the docs alone does not count.
- Give the cost in brief: the app is free; GST Portal features use credits; Frappe Cloud includes them. Link to pricing.
- End with the main action again. Existing users find Docs in the header.
- Avoid the generic product page: a headline over a button, then rows of equal cards with icons. No stats wall and no list of principles.

Open decisions:

- Proof: what proof the page can show beyond the facts above. No invented testimonials, customer counts or usage numbers.
- Partners: whether there is a partner list to send owners who want help to set up.
- Start path: which comes first, Frappe Cloud or your own server.
- Data: whether analytics or Search Console is available to see where visitors arrive and which next step they take.
