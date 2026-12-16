---
description: What India Compliance API credits cost, which actions use them and how long they last, with steps to sign up, buy credits, get invoice copies and check your balance.

og_title : India Compliance account and API credits - Price, Usage and Validity
og_url : https://docs.indiacompliance.app/docs/getting-started/india_compliance_account

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "India Compliance account and API credits - Price, Usage and Validity"
    description: "What India Compliance API credits cost, which actions use them and how long they last, with steps to sign up, buy credits, get invoice copies and check your balance."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/getting-started/india_compliance_account"
---

# India Compliance account

API credits pay for what India Compliance sends to the government portals for you: e-Invoices, e-Waybills, returns and GSTIN checks. The app itself is free. A credit costs ₹0.50 plus GST, and less as you buy more.

Is your site hosted outside Frappe Cloud? Open an account, try it with free credits, then buy what you need.

Seeing **API Credits Exhausted**? Here's [what to do if you run out](#api-credits-exhausted).

::: tip On Frappe Cloud? You're already set
API access comes with your [Frappe Cloud](https://frappecloud.com/dashboard/signup?referrer=99df7a8f) site, so there's no account to open and no credits to buy. That's also why your search may not show **India Compliance Account**. Go straight to [setting up e-Invoice and e-Waybill](../ewaybill-and-einvoice/gst_settings#gsp-credentials).

Already logged in to an account of your own? [Log out of it](#api-credits-exhausted), or your site keeps using its credits.
:::

![Resilient Tech checking its balance of 1,240 credits, then pricing 20,000 more](./assets/india_compliance_account.webm "20,000 credits come to ₹9,000, or ₹10,620 with GST.")

## What credits cost {#pricing}

The price falls in steps, and each step's price covers only the credits inside it. Here's how Resilient Tech's order of 20,000 adds up:

| Credits | Price each | In an order of 20,000 |
| --- | --- | --- |
| First 10,000 | ₹0.50 | 10,000 credits, ₹5,000 |
| Next 40,000 | ₹0.40 | 10,000 credits, ₹4,000 |
| All after that | ₹0.30 | |
| Net amount | | ₹9,000 |
| GST at 18% | | ₹1,620 |
| **Amount payable** | | **₹10,620** |

The smallest order is 1,000 credits, which is ₹590 with GST. You buy in multiples of 1,000.

Not sure how many you need? Start with your invoices: 1,500 e-Invoices a month is 18,000 credits a year, or 36,000 if each goes out with an e-Waybill. [You can halve that](#use-fewer-credits) if you don't print e-Waybills from ERPNext. Then add your returns from the table below. Credits are non-refundable, so if you're unsure, buy a small lot first.

## What uses a credit {#credits}

Every request to a government portal is 1 credit. Signing in to a portal is free.

| What you do | Credits |
| --- | --- |
| Generate an e-Invoice | 1 |
| Generate an e-Invoice with its e-Waybill | 2: one generates both, the other fetches the e-Waybill's details |
| Generate an e-Waybill on its own | 2: one generates it, the other fetches its details |
| Update a vehicle or transporter, or extend an e-Waybill | 2: one sends the change, the other fetches the new details |
| Cancel an e-Invoice or an e-Waybill | 1 each |
| Fill in a party's name and address from their GSTIN | 1 |
| Download a month's GSTR-2B | 1, or more for a large one |
| Download your IMS invoices | 6, one for each type of document |
| Download a month's GSTR-2A | 11, one for each section |
| Compare a month's GSTR-1 with the portal | Up to 12, one for each section |
| Upload GSTR-1 and get it ready to file | 5 or more, as it checks back until the portal is done |

Returns take a few more than this. India Compliance also checks what you've filed and how often you file, and the portal hands over a large return in parts.

## Use fewer credits {#use-fewer-credits}

Three things in **GST Settings** use credits without a click. Turn off what you don't need.

**e-Waybill details.** India Compliance fetches these to print the e-Waybill and attach its PDF to the invoice. Do you rarely print e-Waybills from ERPNext? Untick **Attach e-Waybill Print After Generation** first, then **Fetch e-Waybill Data After Generation**, and save. Each e-Waybill then takes 1 credit less, and its details are fetched only when you ask for them, such as when you print it. An extension you schedule still takes 2.

![GST Settings with Attach e-Waybill Print After Generation and Fetch e-Waybill Data After Generation unticked](./assets/api_credits_stills_e_waybill.png "Untick both: while Attach is ticked, saving turns Fetch back on.")

**GSTIN checks.** With **Refresh and Validate GSTIN Status in Transactions** on, a party's GSTIN is checked the first time you pick them in a document, and again once that check is 30 days old. To check less often, raise **GSTIN Status Refresh Interval (In Days)**.

**Auto Reconciliation.** On the days you picked, [it downloads](../purchase-reconciliation/auto_reconcile) the GSTR-2A and GSTR-2B months you don't have yet.

## If you run out: API Credits Exhausted {#api-credits-exhausted}

**Why:** "Your India Compliance API credits have exhausted" means the account your site is logged in to has no credits left. Your invoices still submit, but with the e-Invoice status **Failed**.

**Fix:** it depends on where your site is hosted.

- **Outside Frappe Cloud:** [buy credits](#purchase-credits). Then select the failed invoices in the Sales Invoice list and click **Actions > Enqueue Bulk e-Invoice Generation**.
- **On Frappe Cloud:** your site is logged in to its own account, and uses that before the access included with Frappe Cloud. Open **India Compliance Account** and click **Logout**. Then generate the e-Invoice again.

![Logout at the end of the Actions list in India Compliance Account](./assets/india_compliance_account_logout.png)

## Open your account {#account-creation}

A single account covers every company and GSTIN on your site. You need the System Manager role to open it.

::: steps

### Sign up

Search for **India Compliance Account** and enter your email and GSTIN. There's no password: each time you log in, we mail a link to this address, so use one your accounts team can always open.

![Sign-up form with accounts@example.com, Resilient Tech's GSTIN and the Start Free Trial button](./assets/india_compliance_account_signup.png)

### Verify your email

Click the button in the mail we send you, then come back and click **Refresh**. Your account opens.

![Verify your email screen for accounts@example.com, with Change Email and Refresh](./assets/india_compliance_account_verify.png)

### Add your portal login

Turn on **Enable API Features** in **GST Settings**, then [add your API user for e-Invoice and e-Waybill](../ewaybill-and-einvoice/gst_settings#gsp-credentials) or [for returns](../purchase-reconciliation/purchase_reconciliation_setup).

:::

Have a second site? Log in there with the same email, and both sites use the same credits.

### Free trial {#free-trial}

A new account gets 500 free credits, valid for 3 months. They start once you verify your email. The button tells you if your GSTIN qualifies: it says **Start Free Trial** if so, and **Signup** if not.

## Buy credits {#purchase-credits}

::: steps

### Enter how many

In **India Compliance Account**, click **Purchase Credits**. Type the number and click **Calculate** to see the price with GST.

![Calculator for 20,000 credits: net amount ₹9,000, GST ₹1,620 and amount payable ₹10,620](./assets/india_compliance_account_price.png)

### Check who the invoice goes to

Click **Proceed to Payment**. Your billing name, address and GSTIN show above the order. If the GSTIN is wrong, click **Edit** and change it before you pay.

![Edit Billing Address with Resilient Tech's GSTIN, name and address](./assets/india_compliance_account_billing.png)

### Pay

Pay by card, net banking, UPI or a payment app. Your account shows the new credits, and the invoice comes to your registered email.

:::

If none of these ways to pay works for you, write to [api-support@indiacompliance.app](mailto:api-support@indiacompliance.app) before you order.

### Get a copy of an invoice {#invoice-copies}

Click **Invoice History** in your account, pick the dates and click **Get Invoice History**. **Get Invoice** mails you that invoice, at the address in **Email**.

![Invoice History listing the January 2026 invoice for 20,000 credits, ₹10,620, with Get Invoice beside it](./assets/india_compliance_account_invoices.png)

To correct the GSTIN on an invoice you already have, write to [api-support@indiacompliance.app](mailto:api-support@indiacompliance.app).

## How long credits last {#validity}

Credits last 12 months. Buy again before they expire, and the ones you haven't used are extended too.

Resilient Tech has 1,240 credits that expire on 14 Jan 2027. It buys 20,000 more in December, so it keeps the 1,240.

## Check your balance {#balance}

Your account shows the credits you have left and the date they expire. The balance isn't live: it's as of the time in **Last Updated On**.

![India Compliance Account showing 1,240 available credits, valid up to 14 Jan 2027](./assets/india_compliance_account_balance.png)

To see where your credits went, open the **India Compliance API Usage** report. Leave out the rows ending in **auth** or **authenticate**: those are sign-ins. Resilient Tech sent 1,818 requests in November. Take away the 118 sign-ins, and 1,700 are left.

![India Compliance API Usage for November 2026, with 1,580 e-Invoice requests and 118 sign-ins](./assets/india_compliance_account_usage.png "The report stops where the To date begins: pick 1 Dec to include 30 Nov, and look for today's requests tomorrow.")
