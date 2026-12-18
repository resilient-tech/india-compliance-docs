---
version: 1
slug: "pages-index-md"
primary_target: "pages/index.md"
related_targets: ["pages/whats-new.md"]
---

# Docs home page

Scope: `pages/index.md` and the components it uses; the What's new page `pages/whats-new.md`.
Mode: Read (docs index), with an evaluator's first look.
Audience: accountants first (monthly GST cycle), then evaluators, newcomers, implementers, developers.
Job: show what India Compliance does in one screen and reach any task in one click.
Proof: real screenshots from the capture kit's demo site; real release history for What's new.
Constraints: no error links on the home page or in the top bar; inherit the docs theme, Warm minimal, and its teal; Simplified Technical English.
Open decisions: none.

## Direction contract

THESIS: The home page proves that India Compliance covers all of GST by walking through one month of GST work. It refuses the docs-portal default of a search hero over same-size tiles, and the earlier link-heavy home.

OWN-WORLD: The docs theme, Warm minimal: warm neutrals, teal brand #0f6b5c as the one accent, Manrope headings, Inter body, JetBrains Mono, hairline dividers. Product moments are drawn as small HTML screens in the same type and colours, with the capture kit's teal ring, never pasted raw screenshots.

STORY: A visitor reads one claim and one sentence, then scrolls the month: every sale, every bill, the 11th, the 14th, the 20th and 31 December, each with what India Compliance does and a drawn screen. An Also covered list shows the rest of GST, and a four-step close says how to start.

FIRST VIEWPORT: A date rail down the left edge from 1 to 31 with 11, 14, 20 and 31 marked and today shown; the claim, one sentence and Start here at the top of the content column; the first stop, Every sale, starting below with its invoice screen.

FORM: Month timeline with a sticky date rail; dealt position 6 of 7 (third card of the hand); seed:552f1633d55caed8. Signature interaction: as each stop scrolls into view, the rail's marker moves to its date.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
