---
name: ic-user-docs
description: Write, trim or restructure an India Compliance user docs page. Use when a feature people see needs docs, a page is out of date, or someone asks for docs. For a video or a still, use ic-docs-capture.
---

# User docs

**A busy accountant, often with English as a second language, reads 2 lines,
sees the result, and finishes the task on this page.**

`reference.md` has the page templates, the story, the voice and the word list.
`site.md` has the sidebar, links that keep working, What's new and the pull
request. `pages/docs/blocks.md` shows every block and how to type it.

## Principles

1. **First action on the first screen.** Before step 1, write only what the
   page does, when the reader needs it (a due date, a limit), the video of its
   main task or the finished document, and the prerequisites. A prerequisite
   is 1 line with 1 link to the page that sets it up.
2. **One page, one job.** Pick the page type and start from its template. What
   the reader does and how India Compliance works go on separate pages. Extend
   the page that owns a topic, and link to it from everywhere else.
3. **Write in Simplified Technical English (ASD-STE100).** Write short, direct
   sentences with 1 idea each. Put the condition first, then the action: "If
   the status is **Uploaded**, click **Proceed to File**."
4. **One name for one thing.** Use the name on the screen, on the whole page,
   for labels, statuses and customers.
5. **A step is 1 thing the reader does.** Everyone does every numbered step, in
   order. Explanation goes inside the step it explains. A case goes where it
   changes the action: a quarterly filer reads about the quarter at the
   **Month/Quarter** field. An error goes under "If something goes wrong".
6. **Say it once, and only if the reader needs it.** Pick the best place for
   each fact: text, picture, caption or table. Leave out what the app does or
   checks by itself, how it works inside, what the screen shows and what every
   accountant knows. Teach only what India Compliance does and needs: leave
   out advice on the reader's own business, books or test data.
7. **A picture earns its place.** Every numbered step that names a screen has a
   still. Anywhere else, use one when the reader must recognise a screen, find
   something hard to find, or compare numbers. The text and the picture show
   the same party and numbers.
8. **Tell it as a story.** One example runs through the page and its video:
   Resilient Tech's own month, with Frappe as a supplier. Every number adds up.
   A worked case with a named party and numbers goes in the `::: example`
   block, so a skimming reader can tell it from the steps. An instruction
   never goes in it.
9. **The law is a small source line.** Write the rule that matters in plain
   words. Put the link to the official page under it in `<small>`.
10. **Our own data only.** The repo is public: Resilient Tech and Frappe appear
    as themselves, every other party has a made-up name and a made-up GSTIN, and
    nothing comes from a client's site.
11. **Versions by feature.** Say only what a version adds or removes: "version
    16 onwards". Readers find any screen from the search bar (Ctrl+G).
12. **A gap in the app is an app issue.** Before you document a workaround,
    check the app's develop and hotfix branches for a fix. If there is none,
    draft an issue for the app and show it to the reviewer.
13. **A page sits where the reader meets it in the month.** The sidebar groups
    follow the GST month: Sales, Purchases, then Returns in filing order
    (GSTR-1, reconcile, IMS, GSTR-3B, GSTR-9). Put a new page at its place in
    that order, so the sidebar reads like the month on the home page.
14. **An error heading is the message.** A plain `###` heading with the message
    as the app shows it, then **Why** and **Fix**. A coded message is
    `NNNN: message`. Readers paste the message or the code into search.
15. **Old links keep working.** An anchor is the words of its heading. A
    renamed anchor, a moved page or a folded page gets its redirect in the same
    pull request (`site.md`): the app, search and old forum answers link to it.
16. **What's new is what a user sees or must act on.** Law and portal changes,
    features, behaviour changes and removals go in. Fixes and internal work
    stay out. `site.md` has the full rule.

## Check

In 30 seconds, reading only the headings and pictures, you know what to do, in
order. Then read the page from the top as a new user: the first action is on
the first screen, each sentence has 1 meaning, each step has 1 action, and the
numbers add up. `yarn docs:lint` is clean. If the page looks different, its
pull request shows a Before | After table of screenshots.
