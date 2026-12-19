---
description: The blocks a writer can use on an India Compliance docs page (steps, examples, callouts, source lines, figures, clips, accordions, tabs, cards, badges and glossary terms), with what to type for each block.

og_title: Blocks for docs pages - India Compliance Documentation
og_url: https://docs.indiacompliance.app/docs/blocks
---

# Blocks for docs pages

This page is for writers. It shows each block that you can type in Markdown: first what you type, then what the reader sees.

You see this page only when you run `yarn docs:dev`. It is not on the published site.

Each block has 1 job. Select the block for the job. If no block fits, use plain text.

| Block | Use it for |
| --- | --- |
| [Steps](#steps) | A task done in order |
| [Example](#example) | A worked case with a named party and numbers |
| [Callouts](#callouts) | The 1 thing that the reader needs to see |
| [Source line](#source-line) | The official page behind a rule of law |
| [Figure and clip](#figure-and-clip) | Showing the screen, still or moving |
| [Accordion](#accordion) | Questions and errors that only some readers need |
| [Tabs](#tabs) | 2 ways to do the same task |
| [Cards](#cards) | Links to what comes next |
| [Badge](#badge) | The version a feature starts from |
| [Glossary term](#glossary-term) | A GST term, the first time that you use it on a page |
| [Version notes](#version-notes) | What a version adds or removes |

## Steps

Use steps for a task that the reader does in order. Each `###` heading is 1 step, with its own number and its own link.

````md
::: steps

### Open a new Sales Invoice

Open the **Sales Invoice** list and click **Add Sales Invoice**.

### Select the customer

In **Customer**, select the customer. India Compliance gets the **Place of Supply** from the address of the customer.

### Save the invoice

Click **Save**. The taxes table shows IGST at 18%.

:::
````

::: steps

### Open a new Sales Invoice

Open the **Sales Invoice** list and click **Add Sales Invoice**.

### Select the customer

In **Customer**, select the customer. India Compliance gets the **Place of Supply** from the address of the customer.

### Save the invoice

Click **Save**. The taxes table shows IGST at 18%.

:::

Write 1 action in a step. Put the result in the same step.

## Example

Use an example block for a worked case: a named party or document, with amounts, dates or quantities that the reader can follow from start to end. The block tells the reader that this is what one company did, not a step to do.

The block shows "Example". Name the party and the period in the text of the example.

```md
::: example
Anand Facility Services files GSTR-1 every quarter. Resilient Tech gets a bill for ₹10,000 from them in November, with CGST ₹900 and SGST ₹900.
:::
```

::: example
Anand Facility Services files GSTR-1 every quarter. Resilient Tech gets a bill for ₹10,000 from them in November, with CGST ₹900 and SGST ₹900.
:::

The block can hold paragraphs, a table, a still or a clip:

::: example
| Bill | Amount | Total of the year | TDS | You pay |
| --- | --- | --- | --- | --- |
| 3 Aug 2026 | ₹25,000 | ₹25,000 | None | ₹25,000 |
| 17 Aug 2026 | ₹95,000 | ₹1,20,000 | ₹1,200 | ₹93,800 |

The 1st bill is under both thresholds, so it has no TDS. The 2nd bill crosses the threshold of ₹1,00,000.
:::

Keep these rules:

- Never put an instruction in an example block. Write the instruction in the steps, before or after the block.
- A short "for example" inside a sentence stays in the sentence: "Select a section, for example **B2B Regular**."
- Do not start the text with "For example" or "In this example". The block says it.
- Put a still or a clip in the block only if it shows the example. A still that shows a step stays in the step.
- To put the block in a step, give the steps block 4 colons: `:::: steps` and `::::`. With 3, the end of the example block also ends the steps.
- Do not put an example block on an error page (`pageClass: error-list`). The page holds only error entries: the message, its Why and its Fix.

## Callouts

Each type has 1 meaning. Use at most 2 on a page. If a page has many callouts, the reader skips them all.

| Type | Means |
| --- | --- |
| `tip` | A shortcut or a better way |
| `info` | Information that helps, but that the task does not need |
| `warning` | A limit, or something that can go wrong |
| `danger` | Something that you cannot undo |
| `check` | What the reader sees when the task is complete |

```md
::: tip Select many invoices
To generate many e-Invoices together, select the invoices in the list.
:::

::: warning You can cancel only within 24 hours
You can cancel an e-Invoice within 24 hours of generating it. After that,
create a credit note.
:::

::: check
The invoice shows an IRN and a QR code.
:::
```

::: tip Select many invoices
To generate many e-Invoices together, select the invoices in the list.
:::

::: info
A plain `info` block looks like this.
:::

::: warning You can cancel only within 24 hours
You can cancel an e-Invoice within 24 hours of generating it. After that, create a credit note.
:::

::: danger
A `danger` block looks like this.
:::

::: check
The invoice shows an IRN and a QR code.
:::

## Source line

Use a source line for a rule of law. Write the rule in plain words. Put `<small>` on the next line, with no blank line between them.

```md
If you file every month, the due date is the 11th of the next month.
<small>Source: [Form GSTR-1 FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/GSTR_1.htm)</small>
```

If you file every month, the due date is the 11th of the next month.
<small>Source: [Form GSTR-1 FAQs, GST Portal](https://tutorial.gst.gov.in/userguide/returns/GSTR_1.htm)</small>

Keep these rules:

- Link only to an official site, for example the GST Portal, CBIC, the GST Council or the Income Tax Department.
- Put the section, the rule and the notification number in the link text, not in the sentence.
- Do not write the date on which you checked the rule.

## Figure and clip

An image is plain Markdown. If you add a caption in quotes, the image becomes a figure. Write a caption only for a fact that the text and the picture do not give.

A `.webm` file from the capture kit becomes a clip. The clip shows a frame from a third of the way in, with a play button and the length of the clip. When the reader clicks it, the clip plays from the start, with controls. If the device of the reader is set to less motion, the clip plays once and does not loop.

```md
![API section of GST Settings with Use API in Sandbox Mode? ticked](./assets/sandbox_on.webp "The demo site for these pictures uses sandbox mode.")

![IGST at 18% on a Sales Invoice to a customer in Karnataka](./assets/gst_on_service_invoice.webm)
```

![API section of GST Settings with Use API in Sandbox Mode? ticked](./developer-guide/assets/sandbox_on.webp "The demo site for these pictures uses sandbox mode.")

![IGST at 18% on a Sales Invoice to a customer in Karnataka](./configuration/assets/gst_on_service_invoice.webm)

The text in square brackets is for a reader who cannot see the image. Write what the image proves, for example "Taxes table showing IGST at 18%".

A full screenshot is too small to read on a phone. To fix this, put a phone copy beside it, with `.phone.webp` in place of `.webp`. Phones show the phone copy, and a tap on it enlarges the phone copy. Other screens show the full screenshot. The text in square brackets must be true for both.

The capture kit writes the phone copy for you: it takes the same part of the screen again with ERPNext 400 px wide, where the form's columns are under each other. For a screenshot that the kit does not take, crop the part that the step names.

## Accordion

Use an accordion for questions and errors that only some readers need. Accordions that follow each other become 1 group.

```md
::: details e-Invoice can only be cancelled upto 24 hours after it is generated
**Why:** you generated the e-Invoice more than 24 hours ago.

**Fix:** create a credit note.
:::

::: details Can I generate an e-Invoice for a past date?
Yes, if the date is within the reporting time limit of the e-invoice portal.
:::
```

::: details e-Invoice can only be cancelled upto 24 hours after it is generated
**Why:** you generated the e-Invoice more than 24 hours ago.

**Fix:** create a credit note.
:::

::: details Can I generate an e-Invoice for a past date?
Yes, if the date is within the reporting time limit of the e-invoice portal.
:::

For an error, use the exact message as the title. Readers copy the message and search for it.

## Tabs

Use tabs when there are 2 ways to do the same task, for example on 2 types of hosting. If tab groups have the same `key`, the site remembers which tab the reader selected.

```md
:::tabs key:hosting
== Frappe Cloud
Open the dashboard of your site. On the **Apps** tab, install **India Compliance**.

== Self-hosted
Run `bench get-app --branch version-16 https://github.com/resilient-tech/india-compliance.git`. Then install the app on your site.
:::
```

:::tabs key:hosting
== Frappe Cloud
Open the dashboard of your site. On the **Apps** tab, install **India Compliance**.

== Self-hosted
Run `bench get-app --branch version-16 https://github.com/resilient-tech/india-compliance.git`. Then install the app on your site.
:::

If only a label is different between versions, write 1 sentence instead of tabs.

## Cards

Use cards for links to the next task, at the end of a page or on the first page of a section. Write a list of links, with 1 line below each link.

If the reader must do the tasks in order, write a numbered list. The cards then show in 1 column, with their numbers.

```md
::: cards

- [Installation](/docs/getting-started/installation)
  Add India Compliance to your site.
- [Out of scope of GST](/docs/configuration/out_of_scope_of_gst)
  Remove a transaction from GST and from your returns.

:::
```

::: cards

- [Installation](/docs/getting-started/installation)
  Add India Compliance to your site.
- [Out of scope of GST](/docs/configuration/out_of_scope_of_gst)
  Remove a transaction from GST and from your returns.

:::

## Badge

Use a badge for the version that a feature starts from. Put it after the heading.

```md
### Invoice Management System <Badge type="info" text="v15+" />
```

### Invoice Management System <Badge type="info" text="v15+" />

## Glossary term

Use this for a GST term, the first time that you use the term on a page. The reader clicks the term to see its meaning.

```md
You can claim <Term>ITC</Term> only on the invoices in your <Term>GSTR-2B</Term>.
```

You can claim <Term>ITC</Term> only on the invoices in your <Term>GSTR-2B</Term>.

If the word on the page is different from the term in the glossary, add the term as `k`: `<Term k="rcm">reverse charge</Term>`.

The meanings are in `pages/.vitepress/theme/glossary.json`. Add a term there before you use it. Write each meaning in 1 or 2 short sentences. The [glossary](/docs/glossary) page shows all the terms.

## Version notes

These docs are for the latest version. All supported versions get new features together, so most pages need no note. If a version adds or removes something, write it in the frontmatter of the page. The note shows on the [Versions](/docs/versions) page. The `unreleased` note also shows above the title of the page.

```yaml
---
# The page is about a feature that is merged and not in a release yet.
# Remove the line on release day.
unreleased: true

# A feature that this version adds or removes. 1 line, in plain words.
changes:
  - v: 16
    text: e-Waybill from Asset Movement.
---
```

For an example of `unreleased`, see [Out of scope of GST](/docs/configuration/out_of_scope_of_gst). For an example of `changes`, see [GSTR-1](/docs/gst-reports/gstr1).

Also write the change in the text of the page. If it changes 1 step, write it next to that step: "Asset Movement (version 16 onwards)". If it changes the whole page, write it below the opening paragraph: "Version 16 renames **GSTR-1 Beta** to **GSTR-1** and removes the legacy GSTR-1 report." Do not write where a screen is or how it looks on each version. Readers can find any screen from the search bar.
