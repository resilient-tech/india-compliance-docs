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
Constraints: no error links on the home page or in the top bar; inherit the VitePress theme and the docs green; Simplified Technical English.
Open decisions: none.

## Direction contract

THESIS: The home page is the accountant's GST month. It refuses the docs-portal default of a search hero over same-size feature tiles.

OWN-WORLD: The existing docs world: VitePress neutrals, Inter, docs green #18794e for the one accent, hairline dividers, real ERPNext screenshots at real size with the green ring. Dates set in large tabular numerals.

STORY: A visitor reads one line on what the app is and what it costs, sees the four dates of their GST month with today's next due date, moves through what the app can do with a real screen beside each, follows a four-step start if new, and checks what changed recently.

FIRST VIEWPORT: Left, the name, one-line purpose, three plain facts and a Start here button. Right, the GST month panel: the next due return named under its title, then Daily, 11, 14 and 20 as a vertical strip of date stops joined by one line, the next due stop marked. Vertical, so the same strip reads on a phone.

FORM: Capability index as a ruled list with a sticky real-size screenshot window on desktop; seed: none (pinned) "I like A and we can work on tires 1 and 2.. but being compliance docs, what's new is also relevant and important.."

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
