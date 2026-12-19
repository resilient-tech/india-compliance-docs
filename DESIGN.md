---
name: India Compliance
description: One design system for indiacompliance.app and docs.indiacompliance.app, in light and dark.
colors:
  stamp-teal: "#0f6b5c"
  stamp-teal-deep: "#0b5649"
  stamp-teal-bright: "#128a76"
  stamp-teal-wash: "rgb(15 107 92 / 0.1)"
  paper: "#fcfcfb"
  paper-alt: "#f7f7f5"
  paper-soft: "#f3f3f1"
  paper-raised: "#ffffff"
  ink: "#1a1a19"
  ink-muted: "#57574f"
  ink-faint: "#6e6e66"
  ink-hover: "#3a3a37"
  hairline: "#e6e6e2"
  border: "#d9d9d4"
  control-border: "#86867f"
  neutral-soft: "#ededea"
typography:
  display:
    fontFamily: "Manrope Variable, Inter, ui-sans-serif, sans-serif"
    fontSize: "48px"
    fontWeight: 600
    lineHeight: "56px"
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Manrope Variable, Inter, ui-sans-serif, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: "40px"
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Manrope Variable, Inter, ui-sans-serif, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: "32px"
    letterSpacing: "-0.02em"
  subtitle:
    fontFamily: "Manrope Variable, Inter, ui-sans-serif, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: "28px"
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "28px"
  body-small:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "22px"
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: "20px"
  mono:
    fontFamily: "JetBrains Mono Variable, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.875em"
    fontWeight: 400
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "14px"
  pill: "999px"
spacing:
  xxs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  3xl: "64px"
  4xl: "96px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 22px"
  button-primary-hover:
    backgroundColor: "{colors.ink-hover}"
  link:
    textColor: "{colors.stamp-teal}"
  link-hover:
    textColor: "{colors.stamp-teal-deep}"
  card:
    textColor: "{colors.ink-muted}"
    typography: "{typography.body-small}"
    rounded: "{rounded.lg}"
    padding: "14px 16px"
  example-panel:
    backgroundColor: "{colors.paper-soft}"
    rounded: "{rounded.lg}"
    padding: "14px 20px 18px"
  step-badge:
    textColor: "{colors.stamp-teal}"
    rounded: "{rounded.md}"
    size: "28px"
  chip:
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.md}"
    height: "24px"
    padding: "0 8px"
  screen:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "20px 22px"
  site-footer:
    backgroundColor: "{colors.paper-alt}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.body-small}"
---

# Design System: India Compliance

The tokens live in `shared/tokens.css` as `--ic-*` CSS variables, with light values on `:root` and dark values on `.dark`. Both sites read them. The docs theme (`pages/.vitepress/theme/`) maps its VitePress variables onto them. The frontmatter above holds the light values; the dark values are in the prose below and in `.impeccable/design.json`.

## Overview

**Creative North Star: "Ink on warm paper".**

The look is called Warm minimal. Warm off-white paper carries the page. Ink-black text and ink-black buttons do the work. One teal, the colour of the India Compliance stamp, marks links, state and the one thing that changed. Hairline dividers separate parts; shadows are rare and soft.

The docs and the website are one product, so they share one look. The docs are for reading: steady type, a measured column and familiar patterns. The website is for people new to India Compliance: it uses the same colours and fonts, with display sizes for headlines and more space between sections. The website persuades with scale, space and product moments, never with a second palette or new fonts.

The product is shown as it is. Drawn screens copy ERPNext closely, at its real size, with only the fields that matter. A teal ring shows the reader where to look. Motion is short and calm, and it only shows cause and result.

**Key Characteristics:**

- Warm neutrals with a slight yellow cast, never cool greys.
- One accent: stamp teal (#0f6b5c light, #5ed1b9 dark).
- Manrope for headings, Inter for text, JetBrains Mono for code and identifiers.
- Flat surfaces with tonal layers and hairline dividers.
- The teal ring as the one highlight and the one signature motion.
- Light and dark on both sites, from the same tokens.

## Colors

A warm paper and ink palette with a single teal for links and state.

### Primary

- **Stamp teal** (#0f6b5c light, #5ed1b9 dark; `--ic-accent`): links, the focus ring, the ring on drawn screens, the active date on the home rail, step badges and card titles. In dark, the teal is lighter, so it keeps its contrast on the dark paper.
- **Stamp teal deep** (#0b5649 light, #8ee0cf dark; `--ic-accent-2`): the hover colour of a teal link or control.
- **Stamp teal bright** (#128a76 light, #3fbfa5 dark; `--ic-accent-3`): the third shade that VitePress parts ask for. The theme does not use it on its own parts.
- **Stamp teal wash** (rgb(15 107 92 / 0.1) light, rgb(94 209 185 / 0.14) dark; `--ic-accent-soft`): the tint behind a due date, the halo round the rail marker, and the flash on a heading that search lands on.

### Neutral

- **Paper** (#fcfcfb light, #121211 dark; `--ic-bg`): the page.
- **Paper alt** (#f7f7f5 light, #0f0f0e dark; `--ic-bg-alt`): the footer and the sidebar band.
- **Paper soft** (#f3f3f1 light, #1b1b1a dark; `--ic-bg-soft`): quiet panels, such as the example panel.
- **Paper raised** (#ffffff light, #171716 dark; `--ic-bg-elv`): floating controls and dialogs.
- **Ink** (#1a1a19 light, #f0f0ee dark; `--ic-text-1`): headings, body text and the main button.
- **Ink muted** (#57574f light, #a8a8a2 dark; `--ic-text-2`): secondary text, captions, footer links.
- **Ink faint** (#6e6e66 light, #8e8e88 dark; `--ic-text-3`): hints and placeholders. It still meets 4.5:1 on paper.
- **Ink hover** (#3a3a37 light, #d6d6d2 dark; `--ic-button-hover-bg`): the main button on hover.
- **Hairline** (#e6e6e2 light, #2a2a28 dark; `--ic-divider`): dividers and card edges. `--ic-gutter` is the same in light and #0f0f0e in dark, for the line between the top bar and the page.
- **Border** (#d9d9d4 light, #3a3a37 dark; `--ic-border`): inputs and the search box.
- **Control border** (#86867f light, #6a6a64 dark; `--ic-control-border`): the edge of a control that has no label of its own, such as the appearance switch. It meets 3:1 on paper.
- **Neutral soft** (#ededea light, #242422 dark; `--ic-neutral-soft`): inline code and neutral callouts.

Callouts keep VitePress's tone colours: tip, note and check in teal, warning in amber, danger and caution in red, important in purple.

### Colour rules

**The One Teal Rule.** Teal is the only accent on both sites. A second accent colour, a gradient or a coloured background band breaks the system.

**The Ink Button Rule.** The main button is ink on paper (#1a1a19 with #fcfcfb text in light, #f0f0ee with #121211 text in dark). Teal stays for links and state, so a reader never mistakes a link for a button.

**The Underline Rule.** Teal sits at 2.7:1 against ink in light and 1.6:1 in dark, below the 3:1 that colour alone needs. So a link in running text is always underlined (1px, offset 0.2em, 70% of the link colour; 2px on hover).

## Typography

**Heading font:** Manrope Variable, then Inter, ui-sans-serif, sans-serif. It gives headings their shape.

**Body font:** Inter, then ui-sans-serif, system-ui, sans-serif. It keeps long pages easy to read, and it holds the rupee sign (₹).

**Mono font:** JetBrains Mono Variable, then ui-monospace, SFMono-Regular, monospace. It sets code, GSTINs and other identifiers.

### Hierarchy

- **Display** (Manrope 600, 48px/56px, -0.025em; 34px/42px below 640px): the docs home headline. The website uses larger display sizes for its headlines, set in the same font, weight and tight tracking.
- **Headline** (Manrope 600, 28px/40px, -0.02em): the title of a docs page.
- **Title** (Manrope 600, 24px/32px, -0.02em): a section heading, with a hairline above it.
- **Subtitle** (Manrope 600, 20px/28px, -0.01em): a sub-section. A numbered step heading is 18px on a 28px line.
- **Body** (Inter 400, 16px/28px): running text. A line stops at the measure (33rem, about 66 characters).
- **Body small** (Inter 400, 14px/22px): cards, callouts, the footer and other interface text. This is the most used size.
- **Label** (Inter 500, 13px/20px): meta lines, the version banner, chips (12px) and the footer's base line.
- **Mono** (JetBrains Mono, 0.875em of the text around it): inline code and code blocks.

Weights are 400, 500 and 600. 700 appears only on two small marks on the docs home: the due badge and the tick on a drawn screen.

### Type rules

**The Same Fonts Rule.** Both sites use these three families and nothing else. Fonts are files served from the site itself; the content security policy blocks `data:` fonts.

**The Website Code Rule.** On the website, code is set in the system end of the mono stack (ui-monospace, SFMono-Regular, Menlo, Consolas). JetBrains Mono would take a page past its 100 KB of fonts; the docs keep it.

**The No Symbol Characters Rule.** A tick, an arrow or an icon is an SVG, never a symbol character. A symbol character makes the browser fetch another font subset.

## Layout

- **Docs:** VitePress's layout. The page is at most 90rem (1440px) wide, the sidebar is 17rem, and the content column is 43rem beside the outline. Text stops at the measure (33rem). A screenshot, table, code block or example panel takes the whole column.
- **Docs home and footer:** at most 72rem wide, with 24px side padding on a phone, 48px from 640px and 64px from 960px. The footer lines up its columns with the content column above it.
- **Breakpoints:** 640px, 768px, 960px and 1280px, as VitePress uses. Below 640px is a phone.
- **Spacing:** a 4px base. Tight interface gaps are 4, 6, 8 and 12px. Blocks use 16, 20, 24 and 32px. Sections use 48, 56, 64 and 96px.
- **Website:** the same tokens and breakpoints, with more space between sections than the docs. Every page works from 375px wide.

## Elevation & Depth

The system is flat. Depth comes from tonal layers (paper, paper alt, paper soft, paper raised) and hairline dividers. A shadow appears only on something that floats or on a drawn screen.

### Shadow vocabulary

- **Screen lift** (`0 20px 44px -30px rgba(0, 0, 0, 0.35)`): a drawn product screen. On the docs home at 960px and wider, only the screen of the stop in view has it.
- **Float** (`--vp-shadow-2`: `0 3px 12px rgba(0, 0, 0, 0.07), 0 1px 4px rgba(0, 0, 0, 0.07)`): a control over content, such as the Close button of the screenshot viewer.
- **Popover** (`--vp-shadow-3`: `0 12px 32px rgba(0, 0, 0, 0.1), 0 2px 6px rgba(0, 0, 0, 0.08)`): popovers, such as a glossary term's, and the skip link.
- **Search box** (`0 1px 2px rgb(0 0 0 / 0.04), 0 4px 12px -4px rgb(0 0 0 / 0.08)`): the search box on the docs home.
- **Teal halo** (`0 0 0 4px` or `0 0 0 6px` of stamp teal wash): the rail marker, and a heading that search lands on.

### Depth rules

**The Flat Paper Rule.** Cards, callouts and panels have no shadow. A border or a tonal fill separates them.

## Shapes

Corners are gently rounded. Five tokens cover new work; the docs theme still has a few older one-offs, listed below.

- **Small** (4px; `--ic-radius-sm`): the focus ring on a link.
- **Medium** (6px; `--ic-radius-md`): buttons in the VitePress chrome, step badges, chips and the ring on drawn screens.
- **Large** (8px; `--ic-radius-lg`): screenshots, cards, callouts, example panels, the main button and the search box.
- **Extra large** (14px; `--ic-radius-xl`): a drawn product screen.
- **Pill** (999px; `--ic-radius-pill`): the version banner and filter buttons. Round controls use 50%.
- **One-offs in the docs theme:** 2px on the outline's active marker and on a heading that search lands on; 3px on a clip's length badge. 16px on the 32px filter buttons and 22px on the 44px controls of the screenshot viewer are pills written as half the height. Moving them to the tokens is a clean-up for later.

Borders are 1px hairlines. The focus ring and the ring on screens are 2px outlines.

## Components

### Buttons

Ink on paper, plain and solid.

- **Main button:** ink fill, paper text, 8px corners, 44px tall, 22px side padding, Inter 600 at 16px. On hover the fill turns ink hover. One main button per view.
- **Filter button:** a 32px pill with a hairline edge and 13px label text. On hover its edge shows its shape (teal on the blog filters). A filter has no underline, as an underline says link.

### Links

- In running text: teal and underlined (see The Underline Rule).
- In a nav, a list of pages or a card: no underline until hover.
- No visited colour: readers come back to the same pages.

### Focus

One focus ring for every control: a 2px stamp teal outline, 2px from the control. A link's ring has 4px corners.

### Callouts

A hairline edge in the callout's tone (28% of the tone colour), an icon before the title, Inter 14px. The check callout is what the reader sees once a task is done, on the teal wash.

### Example panel

A worked case on paper soft, with 8px corners and no border or icon, so it never reads as a callout. A table or screenshot inside it sits on the page's own paper.

### Steps

Each step is a heading with a 28px step badge: a 6px square of teal mixed 10% into the paper, with the number in teal. A hairline runs down from badge to badge. On a phone and in print the rail and the indent go.

### Cards

A grid of links, each card with a hairline edge, 8px corners and 14px by 16px padding. The title is teal, 15px, weight 600, so it reads as a link on a touch screen. The whole card is the link, and its edge turns teal on hover or focus.

### Chips

24px tall, 6px corners, a hairline edge, Inter 500 at 12px in ink muted. On hover the edge and text turn teal.

### Screenshots and clips

Screenshots have 8px corners. In dark, a light screenshot is dimmed and gets a visible edge; enlarged, it shows as captured. A clip waits with its first frame and a play mark, and plays only when the reader asks. Today the capture kit draws its own ring into the picture: 3px wide, 12px corners, in green (#18794e light, #3dd68c dark). It moves to the stamp teal token later.

### Navigation

Each site keeps its own header. The docs keep VitePress's top bar, which carries search and the sidebar button. The website builds its own header from the same tokens. Both sites share one footer.

### Footer

`shared/components/SiteFooter.vue`. Each site passes its own groups of links. Paper alt background, a hairline above, Inter 14px in ink muted, the name in Manrope 600 at 17px. Every link is at least 24px tall, and 8px apart. On a phone the email addresses take a full row, so they never break.

### Icons

One icon set for both sites: Lucide, as inline SVG in `currentColor`. The docs still use Heroicons in callouts and Feather-style icons on author pages; they move to Lucide.

### The ring (signature)

The ring is a 2px stamp teal outline, 3px from its target, with 6px corners. It is the one highlight and the one signature motion of the system.

- In the docs, it marks a step on a drawn screen. In screenshots the capture kit still draws a green ring (see Screenshots and clips) until it moves to the stamp teal token.
- On the website, it moves from the control that the reader would click to the field that changes: cause, then result.

### Product moment (signature)

A product moment is a drawn copy of an ERPNext screen at its real size, with only the fields that matter, playing a few steps. It comes in two formats: animated (website) and still (docs), where a still shows the end state with the ring and no cursor.

- Copy ERPNext's layout, spacing, colours and controls. Leave out fields that do not matter; never blur them. ERPNext's own colours, in light and dark, come from the demo-site captures.
- Draw at ERPNext's real size. A wide moment may scale between 0.86 and 1.15 of real size to fit its column, so 14px text never renders below 12px.
- Where that does not fit, show a crop: the region that matters (for example the form section with the fields that change, or two or three columns of a report's summary table), at real size, with a compact header row. A crop is a piece of the real desktop screen.
- No value wraps onto two lines at any width from 375px to 1440px and up. Choose demo names and field widths so values fit.
- A long identifier is the one value that may be shortened. A 64-character IRN shows whole in a full-width field in a wide moment. In a crop it shows its start and end with a middle ellipsis (`0866c53d22d7…cfe938c04d90`) and never wraps. Names, amounts, dates and document numbers are never shortened.
- One result per moment, in three steps or fewer.
- Motion: arrivals ease out on `cubic-bezier(0.16, 1, 0.3, 1)`, and exits are faster than entrances. Feedback takes 120ms, a menu 200ms, a dialog 320ms in and 200ms out, and the ring's travel 600ms. Nothing bounces.
- Every animated moment has a pause control. Only one moment plays at a time on a page, the one most in view, and only while it is on screen.
- With reduced motion, there is no cursor and no ring travel: each step changes state with a fade.
- The step list beside a moment is its text version. The moment itself is hidden from screen readers.
- A moment is HTML and CSS of a few kilobytes, plus the shared step player when it is animated. No images and no video.
- Moments use only the capture kit's demo data. Every figure is checked against the demo companies' states and the law.

### Docs home month (signature)

A month of GST work down a sticky date rail. The rail marks the 11th, 14th, 20th and 31st, tints the next due date in the teal wash, and moves a teal marker to the stop in view. On a phone the rail becomes a strip of dates under the top bar. Each stop pairs its copy with a drawn screen in the docs' own type and colours. These screens move to still product moments.

## Do's and Don'ts

### Do:

- **Do** read every colour, font, corner and duration in new code from the `--ic-*` tokens in `shared/tokens.css`. The docs theme still has literal radii and durations; moving them to the tokens is a clean-up for later.
- **Do** keep stamp teal (#0f6b5c light, #5ed1b9 dark) as the only accent, and the main button in ink.
- **Do** underline links in running text.
- **Do** keep targets at least 24px tall, and text readable at 375px wide.
- **Do** design light and dark together, from the same tokens.
- **Do** show the product with drawn ERPNext screens at real size, or a crop of one.
- **Do** use `--ic-ease-out` and the `--ic-dur-*` durations for motion, and honour reduced motion.
- **Do** keep a website page's first load at or under 150 KB compressed, fonts included: at most 100 KB of fonts and 25 KB of JavaScript. Moments count inside the 150 KB, and each moment is at most 10 KB. Aim for a Lighthouse mobile performance score of 95 or more, and a largest contentful paint under 2 seconds on a mid-range phone over 4G.
- **Do** keep a docs page's first load at or under 300 KB compressed above the fold, with at most 100 KB of fonts and 100 KB of JavaScript. Screenshots load lazily, stay WebP, and carry their width and height.
- **Do** preload the two fonts a page needs first, and give fallback fonts size adjustments so text does not jump when the web font arrives.

### Do not:

- **Do not** add a second accent colour, a gradient or a new font to the website.
- **Do not** draw a screen that does not look like ERPNext, or shrink its text below 12px.
- **Do not** let a value wrap onto two lines in a moment, or shorten a name, amount, date or document number.
- **Do not** use technical screen recordings or motion for its own sake on the website.
- **Do not** use bounce or elastic easing.
- **Do not** put a shadow on a card, callout or panel.
- **Do not** use a symbol character for a tick, an arrow or an icon; use a Lucide SVG.
- **Do not** show a real customer's GSTIN, PAN, name or invoice number. The repo is public.
