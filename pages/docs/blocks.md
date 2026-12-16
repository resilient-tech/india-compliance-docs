---
description: The blocks a writer can use on an India Compliance docs page (steps, callouts, source lines, figures, clips, accordions, tabs, cards, badges and glossary terms), with what to type for each.

og_title: Blocks for docs pages - India Compliance Documentation
og_url: https://docs.indiacompliance.app/docs/blocks
---

# Blocks for docs pages

Type these in Markdown to get steps, callouts, tabs and the other blocks on this site. Each section shows what to type, then what the reader sees.

This page is for writers. It shows when you run `yarn docs:dev`, and it is left out of the published site.

**Each block has one job.** Pick the block by the job, and use plain text when none fits.

| Block | Use it for |
| --- | --- |
| [Steps](#steps) | A task done in order |
| [Callouts](#callouts) | The one thing a reader must not miss |
| [Source line](#source-line) | The official page behind a rule of law |
| [Figure and clip](#figure-and-clip) | Showing the screen, still or moving |
| [Accordion](#accordion) | Questions and errors most readers skip |
| [Tabs](#tabs) | The same task done 2 ways |
| [Cards](#cards) | Links to what comes next |
| [Badge](#badge) | The version a feature starts from |
| [Glossary term](#glossary-term) | A GST term, the first time it shows on a page |
| [Version notes](#version-notes) | What differs between versions |

## Steps

For a task done in order. Each `###` heading is one step, with its own number and its own link.

````md
::: steps

### Open a new Sales Invoice

Go to **Accounting > Sales Invoice** and click **Add Sales Invoice**.

### Pick the customer

Choose the customer. The place of supply fills in from their address.

### Save

Click **Save**. The taxes table now shows IGST at 18%.

:::
````

::: steps

### Open a new Sales Invoice

Go to **Accounting > Sales Invoice** and click **Add Sales Invoice**.

### Pick the customer

Choose the customer. The place of supply fills in from their address.

### Save

Click **Save**. The taxes table now shows IGST at 18%.

:::

Write one action per step, and put the result in the same step.

## Callouts

Each kind has one meaning. Use 2 at most on a page: a page full of callouts has none.

| Type | Means |
| --- | --- |
| `tip` | A shortcut or a better way |
| `info` | Background that helps, and that the task works without |
| `warning` | A limit, or something that can go wrong |
| `danger` | Something that can't be undone |
| `check` | What you see when the task has worked |

```md
::: tip Bill once, tax twice
Resilient Tech bills ₹1,00,000 for implementation. A customer in Gujarat pays
CGST ₹9,000 and SGST ₹9,000. A customer in Karnataka pays IGST ₹18,000.
:::

::: warning 24 hours to cancel
You can cancel an e-invoice within 24 hours of generating it. After that,
issue a credit note.
:::

::: check
The invoice shows an IRN and a QR code.
:::
```

::: tip Bill once, tax twice
Resilient Tech bills ₹1,00,000 for implementation. A customer in Gujarat pays CGST ₹9,000 and SGST ₹9,000. A customer in Karnataka pays IGST ₹18,000.
:::

::: info
A plain `info` block looks like this.
:::

::: warning 24 hours to cancel
You can cancel an e-invoice within 24 hours of generating it. After that, issue a credit note.
:::

::: danger
A `danger` block looks like this.
:::

::: check
The invoice shows an IRN and a QR code.
:::

## Source line

For the official page behind a rule of law. Write the rule in plain words, and put `<small>` on the next line with no blank line between them.

```md
If you file every month, the due date is the 11th of the next month.
<small>Source: [Form GSTR-1 FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/GSTR_1.htm)</small>
```

If you file every month, the due date is the 11th of the next month.
<small>Source: [Form GSTR-1 FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/GSTR_1.htm)</small>

Link only to an official site, such as the GST Portal, CBIC, the GST Council or the Income Tax Department.

## Figure and clip

An image is plain Markdown. **Add a caption in quotes and it becomes a figure.** Write a caption only when it adds a fact. A `.webm` file from the capture kit plays as a clip: it starts when it scrolls into view, has controls, and stays still for readers who ask their device for less motion.

```md
![Opening invoice ticked Out of Scope of GST](./assets/out_of_scope_of_gst_opening.png "India Compliance ticks the box on opening invoices for you.")

![Adding GST to a Sales Invoice](./assets/gst_on_sales_invoice.webm "The buyer is in Karnataka, so IGST applies.")
```

![Opening invoice ticked Out of Scope of GST](./configuration/assets/out_of_scope_of_gst_opening.png "India Compliance ticks the box on opening invoices for you.")

Write the text in square brackets for a reader who can't see the image: say what it proves, such as "Taxes table showing IGST at 18%".

## Accordion

For questions and errors that most readers skip. Blocks that follow each other join into one group.

```md
::: details Why did the e-invoice portal reject my invoice?
The portal names the field in its message. Fix that field and generate again.
:::

::: details Can I generate an e-invoice for a past date?
The portal accepts an invoice dated within its reporting time limit.
:::
```

::: details Why did the e-invoice portal reject my invoice?
The portal names the field in its message. Fix that field and generate again.
:::

::: details Can I generate an e-invoice for a past date?
The portal accepts an invoice dated within its reporting time limit.
:::

For an error, use the exact message as the title. Readers paste error text into search.

## Tabs

For the same task done 2 ways, such as on 2 versions or 2 kinds of hosting. Give tab groups the same `key` and a reader's pick carries across the site.

```md
:::tabs key:hosting
== Frappe Cloud
Open your site's dashboard and install **India Compliance** from the Apps tab.

== Self-hosted
Run `bench get-app india_compliance`, then install it on your site.
:::
```

:::tabs key:hosting
== Frappe Cloud
Open your site's dashboard and install **India Compliance** from the Apps tab.

== Self-hosted
Run `bench get-app india_compliance`, then install it on your site.
:::

When only a label differs between versions, write one sentence instead of tabs.

## Cards

For links to what comes next, at the end of a page or on a section's first page. Write a list of links, each with one line below it.

```md
::: cards

- [Installation](/docs/getting-started/installation)
  Add India Compliance to your site.
- [Out of Scope of GST](/docs/configuration/out_of_scope_of_gst)
  Keep a transaction out of GST and out of your returns.

:::
```

::: cards

- [Installation](/docs/getting-started/installation)
  Add India Compliance to your site.
- [Out of Scope of GST](/docs/configuration/out_of_scope_of_gst)
  Keep a transaction out of GST and out of your returns.

:::

## Badge

For the version a feature starts from. Put it after the heading.

```md
### Invoice Management System <Badge type="info" text="v15+" />
```

### Invoice Management System <Badge type="info" text="v15+" />

## Glossary term

For a GST term, the first time it shows on a page. The reader clicks or taps it to see the meaning.

```md
Claim <Term>ITC</Term> only on invoices that show in your <Term k="gstr-2b">2B</Term>.
```

Claim <Term>ITC</Term> only on invoices that show in your <Term k="gstr-2b">2B</Term>.

The meanings live in `pages/.vitepress/theme/glossary.json`, and the [glossary](/docs/glossary) page lists them all. Add a term there before you use it.

## Version notes

These docs describe the latest version. New features reach every supported version together, so most pages need no note. **Say what differs in the page's frontmatter.** The note shows above the page's title and on the [Versions](/docs/versions) page.

```yaml
---
# The page is about a feature that is merged and not in a release yet.
# Remove the line on release day.
unreleased: true

# A feature this version adds or removes. One line, plain words.
changes:
  - v: 16
    text: e-Waybill from Asset Movement.
---
```

See an `unreleased` page at [Out of Scope of GST](/docs/configuration/out_of_scope_of_gst), and a `changes` note at [GSTR-1](/docs/gst-reports/gstr1).

Note only what a version adds or removes, next to the step it changes: "Asset Movement (version 16 onwards)". Skip where a screen sits or how it looks on each version: readers find any screen from the search bar.
