# User docs reference

The templates, the story and the words behind `SKILL.md`. Copy a template, then
cut any section the page doesn't need.

## Voice

Write the way a senior colleague who knows GST and ERPNext explains a task at
your desk. Read a paragraph aloud: if nobody would say it that way, rewrite it.

- Talk to "you", with contractions and everyday verbs: "you'll see", "pick".
- Open with the reader's situation, then the action: "Your customer in
  Karnataka needs a tax invoice. Pick them, and IGST fills in."
- Name who acts, in the active voice: "India Compliance fills IGST".
- Give the reason in a few words where it helps the reader decide or trust a
  step: "Tick it, so the invoice shows in GSTR-1."
- Follow a long sentence with a short one, and open steps in different ways.
- Use a party from [the story](#the-story) in place of "the user".
- Admit a real snag once, plainly, with what to do about it: "You can cancel
  an IRN only within 24 hours, so check the buyer before you submit."
- End a task on its result: "That's it: the IRN is on the invoice."
- Head a task section with the task, and a case with the reader's question:
  "Deduct TDS on a purchase", "When it's ticked for you".
- "Must" is for the law, "need" for a step the app requires, "can" for a choice.
- Keep warmth for the example, the reason and the result. Filing, cancelling,
  penalties and money read flat and exact.

### Tells to cut

Each marks a page as machine-written. Rewrite the sentence around its point.

- Hype and comfort: "powerful", "Absolutely", "we've got you covered".
- Announcements: "This guide will help you", "In this section we will", "Let's
  dive in", "Whether you're X or Y".
- "Please", "simply", "easily", "shall", and exclamation marks.
- Jokes and puns on filing, money or form names.
- 2 or more rhetorical questions in a row.
- The product or feature name opening paragraph after paragraph.
- A list of 3 in sentence after sentence.
- The same sentence shape line after line: "Set X. Set Y. Save."
- Noun stacks: "TDS threshold computation settings".
- Arrow chains for a path: "Go to A --> B --> C".

### Before and after

> **Before:** Check **Consider for Tax Withholding** on the Purchase Invoice
> (**Apply Tax Withholding Amount** before version 16). Once the supplier
> crosses the threshold, saving the invoice adds the TDS to **Purchase Taxes
> and Charges**.
>
> **After:** Booking a contractor's bill? Tick **Consider for Tax
> Withholding** on the Purchase Invoice (**Apply Tax Withholding Amount**
> before version 16) and save. TDS shows in **Purchase Taxes and Charges**
> once their bills cross the threshold, and not before.

> **Before:**
> 1. Login to the e-Waybill portal using your existing credentials.
> 2. Go to Registration --> For GSP and authenticate yourself with OTP.
> 3. Add New User. Choose GSP Name as **Adaequare Info Private Limited**.
> 4. Enter the appropriate Username and Password and add the user.
>
> **After:**
> 1. Log in to the e-Waybill portal with the credentials you already use.
> 2. Open Registration, then For GSP, and enter the OTP the portal sends you.
> 3. Add a user with **Adaequare Info Private Limited** as its GSP Name.
> 4. Pick a Username and Password, and add the user. You'll enter the same
>    pair in GST Settings next.

> **Before:** **Enable e-Waybill Generation from Delivery Note**: Do you want
> to generate an e-Waybill from the delivery note? Do you want to transfer
> goods for Job Work or to your different warehouse? Enable "e-Waybill
> generation from Delivery Note" to start generating e-Waybills from Delivery
> Note.
>
> **After:** **Enable e-Waybill Generation from Delivery Note**: turn it on
> when you send goods for Job Work or to another of your warehouses, and
> generate the e-Waybill straight from the Delivery Note.

## The story

One company's month, so a reader meets the same names on every page.

| Who | Where | Shows |
| --- | --- | --- |
| Resilient Tech LLP, the company | Gujarat | Sells ERPNext implementation and support at 18% GST |
| A customer in Gujarat | Same state | CGST and SGST on a sale |
| A customer in Karnataka | Another state | IGST on a sale, and the e-invoice |
| Frappe Technologies, for Frappe Cloud hosting | Maharashtra | A purchase to match with GSTR-2B and act on in IMS |
| A cloud service billed from abroad | Outside India | Reverse charge on an import of services |
| A client abroad | Outside India | An export of services |
| A contractor | Gujarat | TDS on a payment |

- **Numbers add up on the page.** ₹1,00,000 of implementation carries IGST
  ₹18,000, a total of ₹1,18,000. In Gujarat it is CGST ₹9,000 and SGST ₹9,000.
- **Only we appear as ourselves.** Resilient Tech and Frappe use their real
  names and GSTINs, which are public. Every other party is a made-up name with
  a GSTIN from India Compliance's test records.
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

Submit a Sales Invoice and India Compliance gets its IRN and QR code from the
e-invoice portal. You need this once e-invoicing applies to your company.

::: info Legal basis
<Provision>. Applies to <who>, from <date>. Checked <7 Nov 2026>.
:::

![<What the video proves>](./assets/<story>.webm "<The result, in 1 line>")

Resilient Tech bills a customer in Karnataka ₹1,00,000 for implementation:
IGST ₹18,000, a total of ₹1,18,000.

## Before you begin

- <A setting that must be on>, with a link to the page that sets it.

## Steps

::: steps

### <Do the first thing>

In **<Screen>**, click **<Button>**. <What you see.>

:::

::: check
<What the finished document shows.>
:::

## If your case differs

- **<A case>:** <what to do instead>.

## Undo or cancel

<How, and the limit: "within 24 hours of generating it".>

## If something goes wrong

::: details <The exact message, copied from the screen>
**Why:** <1 line>. **Fix:** <1 to 3 steps>.
:::

## Next

::: cards

- [<The next task>](./page)
  <1 line on what it gets you.>

:::
````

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
# Fix <area> errors

## <The exact message, copied from the screen>

**Why:** <1 line>.
**Fix:** <1 to 3 steps>.
```

Readers paste the message into search, so the heading is the message.

### FAQ

```markdown
## <The question, as the reader asks it>?

<Yes, no or the fact, in 1 to 3 sentences.> See [<the page that owns it>](./page).
```

## Images and video

- The text in square brackets says what the image proves: "Taxes table showing
  IGST at 18%". Each one on a page is different.
- The steps are the text version of the video. Keep them in the video's order.
- A still goes right after the step it shows.
- Replace a page's GIFs with video when you next edit the page.

## Words and marks

- Headings in sentence case. Product terms keep their capitals: e-Invoice,
  e-Waybill, GSTR-1, GSTR-2B, IMS, ITC.
- UI labels in bold, exactly as on screen. Bold nothing else.
- Digits for counts. Money as ₹1,25,000. Dates as 7 Nov 2026.
- A comma, a colon or a full stop where an em dash would go.
- Link text names the destination: "[GST Settings](./gst_settings)".
- Cut filler: leverage, robust, seamless, crucial, streamline, optimise,
  utilise, delve, foster, empower, enhance, holistic, synergy, cutting-edge,
  "in order to", "it's important to note", "additionally", "furthermore".
- Cut hedges from instructions: should, may, might, could, try to, ideally,
  generally, where possible.

### Before and after

> **Before:** You can cancel the e-Waybill within its validity, if required.
>
> **After:** Cancel an e-Waybill within 24 hours of generating it.

> **Before:** This guide will help you to seamlessly configure the various
> settings which should be enabled in order to generate e-Invoices.
>
> **After:** Turn on **Enable e-Invoice** in **GST Settings**. India Compliance
> then generates an e-invoice each time you submit a Sales Invoice.

## What the lint checks

`yarn docs:lint` reads the pages you changed and fails on: an em dash, a filler
word, a GIF embed, alt text that is empty or a file name, a "click here" link,
and a full link to this site where a relative one works.
