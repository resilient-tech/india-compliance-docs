# User docs reference

The templates, the story and the words behind `SKILL.md`. Copy a template, then
cut any section the page does not need.

## Voice

Simplified Technical English, written to 1 person. A senior colleague who knows
GST and ERPNext explains the task, in short sentences with exact words.

- Talk to "you". Start an instruction with its verb: "Click **Upload**."
- 1 idea in a sentence: at most 20 words for an instruction, 25 for an
  explanation. Split a sentence that a colon, a semicolon or a dash joins.
- Active voice and present tense. Name who acts: "India Compliance adds the
  IGST", "The GST Portal sends an OTP".
- Put the condition first, as an "if" sentence: "If you file every quarter,
  select the last month of the quarter." Write a question only as an FAQ title.
- Write words in full: "do not", "you will", "it is". Keep "the" and "a".
- Say what happens, in place of a figure of speech: "deletes the saved data",
  for "starts clean".
- Say what a short form does the first time: "Enter the new OTP in **EVC OTP**.
  It is your electronic signature." Use `<Term>` for one in the glossary.
- Give the reason where it helps the reader trust a step: "Tick it, so the
  invoice shows in GSTR-1."
- "Must" is for the law, "need" for a step the app requires, "can" for a choice.
- Filing, cancelling, penalties and money are flat and exact.

One word for one action:

| Word | Use it for |
| --- | --- |
| open | a screen, a tab or a document |
| click | a button or a link |
| select | a value in a list |
| enter | text or a number in a field |
| tick | a check box |

And one word for one thing. On the GSTR-1 page: "GST Portal" (also for "the
portal"), "books" (for the sales in ERPNext), "period" (for a month or a
quarter), "Malnad Silkweave Pvt Ltd" (for "the Mysuru invoice").

> **Before:** Fixed an invoice late? **Recompute**, then **Upload** again: the
> portal takes the new one.
>
> **After:** If you correct an invoice after the upload, click **Recompute** on
> the **Books** tab. Then click **Upload** again.

> **Before:** Check **Consider for Tax Withholding** on the Purchase Invoice.
> Once the supplier crosses the threshold, saving the invoice adds the TDS to
> **Purchase Taxes and Charges**.
>
> **After:** If a contractor sends you a bill, tick **Consider for Tax
> Withholding** on the Purchase Invoice. Then save it. When the total of their
> bills crosses the threshold, India Compliance adds the TDS to **Purchase
> Taxes and Charges**.

## The story

One company's month, so a reader meets the same names on every page.

| Who | Where | Shows |
| --- | --- | --- |
| Resilient Tech, the company | Gujarat | Sells ERPNext implementation and support at 18% GST |
| A customer in Gujarat | Same state | CGST and SGST on a sale |
| A customer in Karnataka | Another state | IGST on a sale, and the e-invoice |
| Frappe Technologies, for Frappe Cloud hosting | Maharashtra | A purchase to match with GSTR-2B and act on in IMS |
| A cloud service billed from abroad | Outside India | Reverse charge on an import of services |
| A client abroad | Outside India | An export of services |
| A contractor | Gujarat | TDS on a payment |

- **Numbers add up on the page.** ₹1,00,000 of implementation carries IGST
  ₹18,000, a total of ₹1,18,000. In Gujarat it is CGST ₹9,000 and SGST ₹9,000.
- **Only we appear as ourselves.** Resilient Tech and Frappe use their real
  names and GSTINs, which are public. Every other party has a made-up name,
  and a GSTIN whose PAN has the digits `0000`, so it belongs to nobody.
- **A party abroad trades in its own currency.** Show the foreign amount, then
  its value in rupees: £500 at ₹120 is ₹60,000. An SEZ unit pays in rupees.
- **A software firm moves few goods.** For e-Waybill, Bill of Entry and job
  work, use the goods company in `capture/site/worlds/`.

## Page types

| Type | Use it for | Title |
| --- | --- | --- |
| How-to | 1 task with a result | The task, as a verb: "Generate an e-invoice" |
| Concept | What something is and how India Compliance treats it | The thing: "ITC claim period" |
| Settings | Every setting on 1 screen, as a table | "e-Waybill settings" |
| Troubleshooting | The error messages of 1 area | "Fix e-invoice errors" |
| FAQ | Short answers with no other home | "e-Waybill FAQs" |

A question that a page already answers belongs on that page. Developer guide
pages are for implementers: they follow the same types, with commands in place
of screens.

### How-to

````markdown
# Generate an e-invoice

India Compliance gets the IRN and the QR code of a Sales Invoice from the
e-invoice portal. You need this when <the rule that matters, in plain words>.
<small>Source: [<Page title, site>](<official page>)</small>

![<What the video proves>](./assets/<story>.webm "<Whose example this is>")

## Before you begin

- <1 prerequisite in 1 line>, with 1 link to the page that sets it up.

## Steps

::: steps

### <Do the first thing>

In **<Screen>**, click **<Button>**. <What you see.>

![<What the still proves>](./assets/<story>_<shot>.webp)

If <a case that changes this step>, <what to do here>.

:::

::: check
<What the finished document shows.>
:::

## If something goes wrong

::: details <The exact message, copied from the screen>
**Why:** <1 line, if the message does not say it>.

**Fix:** <1 to 3 steps>.
:::

## Undo or cancel

<How, and the limit: "within 24 hours of generating it".>
````

The example goes in the step where the reader first compares it with the
screen. A case that has its own steps, such as a nil return, gets its own
heading and a link from the step where it starts.

### Concept

```markdown
# <The thing>

<What it is, in the reader's terms.> <What India Compliance does with it.>

## How India Compliance sets it

<The rules, as a numbered list or a table.>

## Example

<A situation from the story, what to do, and the result with its numbers.>

## In your returns

<Where it lands in GSTR-1 or GSTR-3B, as a table.>
```

### Settings

```markdown
# <Screen> settings

<What these settings decide, in 1 line.> <The switch to turn on first.>

| Setting | Turn it on when | Default |
| --- | --- | --- |
```

One row per setting, each with a "when" in the reader's words.

### Troubleshooting

```markdown
---
pageClass: error-list
outline: 2
---

# Fix <area> errors

## <When it happens: "Generating an e-Waybill">

### <The message as the app shows it>

**Why:** <1 line>.

**Fix:** <1 to 3 steps>.

### 2150: Duplicate IRN
```

Readers paste the message or its code into search, so the heading is the
message, word for word, with its own full stop. Keep it plain: no quotes, bold
or code marks. The page sets every message in one plain heading style, so a
mark reads as decoration. A message with a code from a portal is `NNNN: message`: the
page shows the code as a chip, and search finds the heading by the code alone.
Find the code that shows the message first: list an error only where the reader
can meet it. `pageClass: error-list` gives the page its error style and code
chips. Add a new error page to `errorPages` in `scripts/error_headings.mjs`, so
the search check and the code synonyms cover it.

An error has 1 full entry, on the error page of its area. A task page keeps a short accordion for it: the message, a 1-line fix and a link to the full entry.
If the area has no error page, the accordion is the full entry.

If the reader sees a problem but no message, the heading names the problem.
Add `.symptom` and keep its id, so it shows as a plain heading, not as a quoted message:
`### The invoice has no GST {#the-invoice-has-no-gst .symptom}`.

### FAQ

```markdown
## <The question, as the reader asks it>?

<Yes, no or the fact, in 1 to 3 sentences.> See [<the page that owns it>](./page).
```

## Images and video

- The text in square brackets says what the image proves: "Taxes table showing
  IGST at 18%". Each one on a page is different.
- The steps are the text version of the video. Keep them in the video's order.
- A still goes right after the step it shows. A numbered step that names a
  screen without a still is a gap.
- Outside the numbered steps, 1 button or 1 tick box needs no still: the bold
  label finds it. When 2 stills show the same screen, keep 1.
- The picture shows what the text names, with the same values. If the text asks
  for the PAN of the signatory and the still shows the PAN of the company, the
  text says why.
- Write a caption only for a fact that the text and the picture do not give.
  Most stills have none.
- Replace a page's GIFs with video when you next edit the page.

## Source line

- Link to the official page that says the rule in plain words: a GST Portal
  help page before a notification. The sites are the GST Portal, the e-invoice
  and e-Waybill portals, CBIC, the GST Council and the Income Tax Department.
- The link carries the section, the rule and the notification number. Keep them
  out of the sentence.
- Write a start date only when the rule is not in force for everyone yet. Never
  write the date you checked the rule: git has it.

## Words and marks

- Headings in sentence case. Product terms keep their capitals: e-Invoice,
  e-Waybill, GSTR-1, GSTR-2B, IMS, ITC.
- UI labels in bold, exactly as on screen. Bold nothing else.
- Digits for counts. Money as ₹1,25,000. Dates as 7 Nov 2026.
- A full stop where an em dash or a semicolon would go. A colon is for a list,
  a quote or an example.
- Link text names the destination: "[GST Settings](./gst_settings)".
- Cut filler: leverage, robust, seamless, crucial, streamline, optimise,
  utilise, delve, foster, empower, enhance, holistic, synergy, cutting-edge,
  "in order to", "it's important to note", "additionally", "furthermore".
- Cut hedges from instructions: should, may, might, could, try to, ideally,
  generally, where possible.
- Cut "please", "simply", "easily", "shall", hype like "powerful", and openers
  like "This guide will help you".
- Write "if applicable" for a condition that the reader knows from the law:
  "generates the e-Invoice and the e-Waybill, if applicable". A paraphrase such
  as "if the law asks for them" is longer and says less.
- Promise nothing about support: no response times, no "we reply within". The
  help address is hello@indiacompliance.app. `api-support@` is only for orders
  and billing on the India Compliance Account page.

## Before and after

> **Before:** You can cancel the e-Waybill within its validity, if required.
>
> **After:** You can cancel an e-Waybill within 24 hours of generating it.

> **Before:** This guide will help you to seamlessly configure the various
> settings which should be enabled in order to generate e-Invoices.
>
> **After:** Turn on **Enable e-Invoice** in **GST Settings**. India Compliance
> then generates an e-invoice each time you submit a Sales Invoice.

## What the lint checks

`yarn docs:lint` reads the pages you changed and fails on: an em dash, a filler
word, a contraction, a Legal basis box, a "Checked <date>" note, a GIF embed,
alt text that is empty or a file name, a "click here" link, and a full link to
this site where a relative one works.
