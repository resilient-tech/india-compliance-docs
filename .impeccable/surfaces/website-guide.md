---
version: 1
slug: "website-guide"
primary_target: "website/guides/<slug>.md"
related_targets: ["pages/blog/posts/<slug>.md"]
---

# Website guide and blog post

Draft: phase 4's brainstorm confirms it.

Scope: guides at `website/guides/<slug>.md`, each the answer to a GST question that people search for. Also the blog posts in `pages/blog/posts/`, which move to the website in phase 4.
Mode: Read.
Audience: accountants and students with a GST question, who are not buying; finance heads and CAs who check the law; ERPNext users who search how to do a task. They come from searches. Some ask how to do a task in ERPNext, such as an e-Invoice. Others ask about the law or a process, such as what IMS is. Some come from an AI assistant that cites the page.
Job: answer the searched question in full on the page, with the law and an example. Then say in one short line how ERPNext with India Compliance does it. Success: the reader gets the answer and remembers the name. A next step is optional.

Proof:

- The law with its source and date: the section, rule, notification or advisory.
- A worked example with demo data.
- Where it helps, a still product moment of the ERPNext screen. A still needs no JavaScript.
- The author, and the date the page was last checked.

Constraints:

- A person who knows GST law checks each law page before it goes live. One wrong statement loses a CA's trust.
- Every claim about the law carries a date and stays current.
- Error messages and their fixes stay on the docs pages. No API product content.
- Old blog addresses (`docs.indiacompliance.app/blog/*`) redirect to the new ones with a 301.
- The website rules in PRODUCT.md and DESIGN.md. Body text at the docs' reading size and measure. Page load within the website budget: first load at most 150 KB compressed and 25 KB of JavaScript.

Direction:

- The answer comes first, in the first lines, as plain facts that a search result or an AI assistant can quote.
- Then the detail: the law, the example and the edge cases.
- A guide reads as a guide: headings in a clear order, and tables and examples in the forms the docs use. The header, the title and the section openings carry the look; the reading column stays plain.
- One short line on how India Compliance does it, with a link to the capability page or the docs. Steps stay in the docs.
- Related guides at the end.

Open decisions:

- Blog: whether guides and blog posts share one page type and one address pattern.
- Data: whether Search Console data is available to choose topics by real demand.
- People: who writes, how often, and who checks the law. A later brainstorm on organic content settles these.
