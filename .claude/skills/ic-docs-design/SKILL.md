---
name: ic-docs-design
description: Change how the docs site looks or reads, such as the theme CSS, a component, the layout, the home page, the navigation or the link style. Use before you edit pages/.vitepress/theme, the nav or sidebar in config.mjs, or the home page. For the words on a page, use ic-user-docs.
---

# Docs design

**The reading column stays calm: the accountant sees the task, and the site
stays out of the way.**

`PRODUCT.md` has the readers and the brand. `.impeccable/surfaces/` has the
brief of each surface that was designed.

## Principles

1. **Use the impeccable skill.** A docs page is its Read mode: restraint, and
   patterns the reader knows. A redesign (the home page, the navigation, a new
   look for a block) gets its critique before the merge, and you fix what it
   finds. The owner asks for that critique on every redesign. The skill is not
   in this repo: get it from impeccable.style (github.com/pbakaus/impeccable).
   Without it, the list under "Before the merge" is the least you check.
2. **Ink links in text, plain links in navigation.** A link in running text
   has the body colour at weight 500 and a 1 px green underline. Navigation and
   lists of links (sidebar, top nav, outline, pager, card titles) have no
   underline, at rest or on hover. Green text in every paragraph read heavy
   (#250).
3. **An underline has 3:1 against its background,** in tables, callouts and
   the footer too. Colour alone cannot mark a link (WCAG 1.4.1).
4. **Every target is big enough, and apart.** At 390 px, every link and
   button is at least 24 px, and two targets next to each other have 8 px
   between them. On a touch screen (`pointer: coarse`), menu, sidebar and
   filter rows and the footer's links are 44 px, because a thumb is wider
   than a pointer. A link inside a sentence keeps the height of its line.
5. **Dark mode is a first mode.** Check each change in dark mode, with the dark
   screenshots on the page. A reader can switch at any time, and the page
   swaps its screenshots with the theme.
6. **Motion is optional.** Every transition sits inside
   `prefers-reduced-motion: no-preference`, so a reader who turns motion off
   sees none.
7. **No text is under 12 px.** A badge, a count or a label on a thumbnail is
   12 px or more.

## Before the merge

- `yarn docs:build`, `yarn docs:lint` and
  `python3 scripts/check_urls.py origin/main` pass.
- `node scripts/check_search.mjs pages/.vitepress/dist` passes. A heading that
  is new in this pull request fails until the next crawl: name it in the pull
  request.
- Text contrast is AA (4.5:1, 3:1 for large text) in light and dark.
- Tap targets measure as in principle 4 at 390 px, with touch on.
- No text measures under 12 px.
- Dark mode shows the dark screenshots, and nothing turns white.
- With reduced motion on, nothing moves.
- The pull request has Before | After screenshots at 1440 px and 390 px, light
  and dark, as `ic-user-docs` `site.md` describes.
