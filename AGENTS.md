# AGENTS.md

User docs for India Compliance, published at docs.indiacompliance.app. Readers
are accountants using ERPNext.

## Commands

- Preview: `yarn docs:dev`
- Build check: `yarn docs:build`
- Writing check, before a pull request: `yarn docs:lint`

## Where things go

- A page: `pages/docs/<section>/<page>.md`. Its images and videos: that
  section's `assets/`.
- Every new page gets a sidebar entry in `pages/.vitepress/config.mjs`.
- A moved or deleted page gets a line in `pages/public/_redirects` in the same
  pull request. `yarn docs:check` verifies it.
- A commit that changes no content on many pages (a rename, a format change)
  goes in `.git-blame-ignore-revs` after it merges, so each page keeps its
  last-updated date.
- Pull request title: `docs(<section>): what changed`.
- The website (indiacompliance.app): `website/`, a VitePress site in
  multi-page mode, so no Vue runtime ships; a page's only JavaScript is its
  `<script client>` block. Its addresses live in `website/.vitepress/links.mjs`;
  a moved page gets a line in `website/public/_redirects`, and a new page a
  share card from `yarn brand`. Check a deploy with
  `python3 scripts/check_website.py check <url>`. Title:
  `feat(website): what changed`.

## What the repo doesn't show

- Screenshots and videos come from the recording sites that `capture/` builds.
  The repo is public: Resilient Tech and Frappe appear as themselves, and
  nothing comes from a client: no client GSTIN, PAN, name or invoice number.
- Motion is a WebM clip from the capture kit, embedded like an image.

## Skills

- Writing, trimming or restructuring a page → `ic-user-docs`
- Recording a video or taking a still → `ic-docs-capture`
- Changing how the site looks or reads (theme CSS, components, layout, home
  page, navigation) → `ic-docs-design`
- Before a page's pull request → an agent that didn't write it reviews the page
  against `ic-user-docs` and fixes what fails, with facts unchanged
