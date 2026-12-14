---
name: ic-user-docs
description: Write, trim or re-capture an India Compliance user docs page with its screenshots and GIF. Use when a feature people see needs docs, a page is out of date, or someone asks for docs, screenshots or a recording.
---

# India Compliance user docs

Readers are accountants in a hurry. **A page says what the feature does for them, when they meet it, and shows it working.** Everything else stays out.

## Steps

1. Read the feature's pull request, then try the feature on the demo site. Note the 2 or 3 situations a user meets it in.
2. Pick the place. A feature inside one flow gets a section on that flow's page. A feature that spans sales and purchases, or needs 3 or more sections, gets its own page beside the related ones, a sidebar entry in `pages/.vitepress/config.mjs`, and a link from each related page.
3. Write the page:
   - Line 1: what it does, in the user's words.
   - Then the practical cases, each with what the user does: "you buy goods abroad and sell them abroad, and they never enter India: tick it on both invoices".
   - A feature that carries out a law starts with a **Legal basis** block: the provision, who it applies to, from when, and the date you last checked it.
4. Cut:
   - What the screen shows: where a field sits, the list of doctypes. "Available on all sales and purchase transactions" is enough.
   - What users expect anyway: locks after submit, a tick carrying to the next document or a return, dependent ticks clearing, e-Invoice or e-Waybill not applicable.
   - Field names, internals and code.
5. Capture on the demo site, with test data only:
   - 1 GIF of the main flow, 10 to 20 seconds, framed on the parts that change. Leave out values that refresh only on save, like totals.
   - A screenshot only for what the GIF doesn't show, cropped to the part the text names, with a red box around it.
   - Files go in the section's `assets/`, named `<page>_<what>`. Delete any image the page no longer uses.
6. Check every image path, run `yarn docs:build`, and open a pull request titled `docs(<section>): what changed`. Link the feature's pull request, and merge after it.

## Examples

1. "Document the Out of Scope of GST tick." Good output: a page beside Sales Transaction and Purchase Transaction, linked from both, in 3 parts: when to tick it yourself (goods bought and sold abroad), when it's ticked for you (opening and same-GSTIN invoices), and how the returns leave it out. 1 GIF of ticking and saving, plus 2 screenshots: an opening invoice ticked for you, and the GSTR-1 row. Nothing on where the box sits, after submit, or the next document.
2. "The reason now shows under the checkbox. Update the docs." Good output: the GIF and the screenshot that show the reason are re-captured. The text and the other images stay as they are.

## Don'ts

- Don't capture from a client's site, or show a real GSTIN, PAN, name or invoice number.
- Don't describe the form field by field.
- Don't add a screenshot the GIF already shows.
