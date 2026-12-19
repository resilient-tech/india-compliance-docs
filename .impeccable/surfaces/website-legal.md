---
version: 1
slug: "website-legal"
primary_target: "website/legal/<slug>.md"
related_targets: ["website/terms.html", "website/privacy.html"]
---

# Website legal page

Draft: phase 4's brainstorm confirms it.

Scope: the legal pages at `website/legal/<slug>.md`: the Terms of Service and the Privacy Policy. Today they are `website/terms.html` and `website/privacy.html`.
Mode: Read.
Audience: anyone who signs up or buys credits, and the people who check for them: a CTO or IT head who checks how data is handled, a legal reviewer or an auditor. Most come from the footer.
Job: let a reader find a clause, read it, link to it and see when the page last changed.

Proof: the current legal text, word for word, with its last-updated date.

Constraints:

- The builder moves and restyles the text and does not change its wording. Changes to the wording come from Resilient Tech.
- Change the last-updated date only when the text changes.
- The text is in the page's HTML. No script adds it.
- Before launch, check that the terms agree with the pricing page on credit validity and refunds. Report a difference to Resilient Tech; do not fix it in the text.
- The old addresses (`/terms`, `/privacy`, `/terms.html` and `/privacy.html`) redirect to the new pages with a 301.
- The footer on every page links to both pages.
- The website rules in PRODUCT.md and DESIGN.md. The page needs no JavaScript.

Direction:

- A legal page reads as a document: the title, the last-updated date, a list of the numbered sections, then the sections.
- Each section keeps its number and gets a stable anchor, so a reader or a support email can link to one clause.
- A calm column at the measure. No product moments and no calls to action in the text. The header and the footer carry the one line about India Compliance and the main action.
- The page prints cleanly.

Open decisions:

- Analytics: if phase 4 adds analytics, the privacy policy may need to say so. Resilient Tech writes that change.
