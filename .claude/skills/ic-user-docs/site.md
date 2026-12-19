# Site reference

Where a page goes, how its links keep working, what goes in What's new, and
what its pull request shows. The rules behind `SKILL.md` principles 13 to 16.

## Where a page goes

- The sidebar is in `pages/.vitepress/config.mjs`. Sales, Purchases and Returns
  follow the GST month. Returns lists the returns in filing order: GSTR-1,
  Reconcile purchases, Invoice Management System, GSTR-3B, GSTR-9.
- Put a new page where the reader meets it in the month: a purchase task under
  Purchases, a return between the returns filed before and after it. Keep the
  task tables on the Introduction page in the same order.
- Keep the sidebar at 2 levels. The crawler's sidebar label and
  `scripts/check_search.mjs` do not read a third level.
- The sidebar label can be shorter than the title. The label names the page in
  a list, and the title names the task. The owner kept the two apart.
- Before you add a page, check for a page that owns the topic. A short page
  that repeats another one's setup goes into it as a section (see below).

## Links that keep working

- An anchor is the slug that VitePress makes from the heading words. Leave out
  `{#id}`. Keep a short id only if it is made of the heading's own words, such
  as `#sez` for "Sell to an SEZ unit".
- If you change the words of a heading, its anchor changes. Add the old anchor
  to `renamedAnchors` in `pages/.vitepress/theme/index.ts`, under its page.
  Then update the links to it: pages, `pages/blog/topics.yml`, the `related_docs` of
  blog posts, and `elsewhere` in `scripts/check_search.mjs`.
- If you move or delete a page, add a line to `pages/public/_redirects`:
  `<old path> <new path> 301`. `yarn docs:check` checks it.
- If you fold a page into another, do what #234 did. The page becomes a `##`
  section at the end of the page that owns the topic. Its words stay, and only
  the joins change: its own "Before you begin" and "Steps" headings go.
  - Redirect the old path to the new section: `/docs/a/old /docs/a/new#section 301`.
  - Map the old page and each of its anchors in `movedAnchors` to the same
    heading on the new page. A browser keeps the 301's own fragment, so only
    `movedAnchors` takes an old `#anchor` link to its heading.
  - Remove the sidebar entry, and update every link to the old page.
- Point a `movedAnchors` entry straight at the newest anchor, so that no link
  goes through 2 hops.
- The India Compliance app links to some anchors. `movedAnchors` keeps those
  links working. Draft an issue for the app to update its link.

## What's new

The entries are in `pages/.vitepress/whats-new.mjs`, newest first. Its header
comment repeats this rule. Readers open What's new to see what changed for
them, so every entry is a change that they see or must act on.

Put in:

- A law or portal change: a new rule, a rate change, a due-date extension, a
  GSTN advisory, a changed form.
- An India Compliance feature that users see.
- A change in behaviour that the reader must act on, such as a button that is
  renamed or removed.
- A feature that is removed or replaced.

Leave out:

- Bug fixes, internal work (refactors, speed, tests) and docs-only changes.
- A fix goes in only if users had to work around the bug, such as a wrong
  amount in a return.

## The pull request

- Run `yarn docs:build`, `yarn docs:lint` and
  `python3 scripts/check_urls.py origin/main`.
- If the change alters how a page looks, the description has a Before | After
  table of screenshots: 1440 px and 390 px, light and dark where they differ.
  The reviewer then sees the change without running the site.
- Keep the screenshots out of this repo. Push them as an orphan commit to a
  fork, as earlier pull requests do, and link each one by its
  `raw.githubusercontent.com` address with the commit hash.
