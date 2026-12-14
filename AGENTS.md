# AGENTS.md

User docs for India Compliance, published at docs.indiacompliance.app. Readers
are accountants using ERPNext.

## Commands

- Preview: `yarn docs:dev`
- Build check: `yarn docs:build`

## Where things go

- A page: `pages/docs/<section>/<page>.md`. Its images and GIFs: that section's
  `assets/`.
- Every new page gets a sidebar entry in `pages/.vitepress/config.mjs`.
- Pull request title: `docs(<section>): what changed`.

## What the repo doesn't show

- Screenshots and recordings come from a demo site with test data. The repo is
  public: no real GSTIN, PAN, names or invoice numbers.
- Motion is a GIF, embedded as an image.

## Skills

- Writing, trimming or re-capturing a page → `ic-user-docs`
