---
description: Open an India Compliance Account, buy API credits and check your balance. See what credits cost, which actions use them and how long they are valid.

og_title : Open an India Compliance Account and buy API credits
og_url : https://docs.indiacompliance.app/docs/getting-started/india_compliance_account

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Open an India Compliance Account and buy API credits"
    description: "Open an India Compliance Account, buy API credits and check your balance. See what credits cost, which actions use them and how long they are valid."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/getting-started/india_compliance_account"
---

# Open an India Compliance Account and buy API credits {#india-compliance-account}

The India Compliance app is free. API credits pay for the requests that it sends to the government portals, for example to generate an e-Invoice or to file a return.

The first 10,000 credits cost ₹0.50 each plus GST. [Credits after that cost less](#pricing). You can start with a [free trial](#free-trial).

::: tip If your site is on Frappe Cloud
[Frappe Cloud](https://frappecloud.com/dashboard/signup?referrer=99df7a8f) includes API access, so you do not need an account or credits. Go to [e-Invoice and e-Waybill setup](../ewaybill-and-einvoice/gst_settings#gsp-credentials).

If your site is logged in to an India Compliance Account, [log out of it](#api-credits-exhausted). If you do not, your site uses the credits of that account.
:::

## Open your account {#account-creation}

You need the System Manager role. 1 account is enough for all the companies and GSTINs on your site.

::: steps

### Sign up

Search for **India Compliance Account** and open it. Enter your email and GSTIN. Then click **Start Free Trial**.

![Sign-up form with accounts@example.com, Resilient Tech's GSTIN and the Start Free Trial button](./assets/india_compliance_account_signup.png)

- Use an email that your accounts team can always open. The account has no password. Each time you log in, you get a link at this email.
- If the button shows **Signup**, your GSTIN does not qualify for the free trial. Click **Signup** to open the account without free credits.

### Verify your email

Open the email from India Compliance and click the button in it. Then go back to your site and click **Refresh**. Your account opens.

![Verify your email screen for accounts@example.com, with Change Email and Refresh](./assets/india_compliance_account_verify.png)

:::

If you have a second site, open **India Compliance Account** there. Click **Login** and enter the same email. The 2 sites then use the same credits.

### Free trial {#free-trial}

The free trial gives you 500 credits for 3 months. It starts when you verify your email.

### Connect to the government portals

Tick **Enable API Features** in **GST Settings** and save. Then add your login for each portal:

- For e-Invoice and e-Waybill, [add your API user](../ewaybill-and-einvoice/gst_settings#gsp-credentials).
- For returns, complete the [GST Returns API setup](../purchase-reconciliation/purchase_reconciliation_setup).

## Buy credits {#purchase-credits}

![Resilient Tech checking its balance of 1,240 credits, then calculating the price of 20,000 more](./assets/india_compliance_account.webm "The example on this page is Resilient Tech's order of 20,000 credits.")

::: steps

### Calculate the price

In **India Compliance Account**, click **Purchase Credits**. Enter the number of credits and click **Calculate**.

![Calculator for 20,000 credits: net amount ₹9,000, GST ₹1,620 and amount payable ₹10,620](./assets/india_compliance_account_price.png)

- The smallest order is 1,000 credits, for ₹590 with GST. You can buy only in multiples of 1,000.
- Credits are non-refundable. If you are not sure [how many you need](#estimate-credits), buy a small number first.

### Check the billing details

Click **Proceed to Payment**. **Billing Details** shows the name, address and GSTIN for your invoice. If they are wrong, click **Edit** next to **Billing Details**. Correct them and click **Save** before you pay.

![Edit Billing Address with Resilient Tech's GSTIN, name and address](./assets/india_compliance_account_billing.png)

### Pay

Pay by card, net banking, UPI or a payment app.

:::

::: check
Your account shows the new credits. You get the invoice at your registered email.
:::

If you cannot use any of these ways to pay, write to [api-support@indiacompliance.app](mailto:api-support@indiacompliance.app) before you order.

### Get a copy of an invoice {#invoice-copies}

1. In **India Compliance Account**, click **Invoice History**.
2. Select the dates and click **Get Invoice History**.
3. Click **Get Invoice** next to the invoice. India Compliance sends it to the address in **Email**.

![Invoice History with the January 2026 invoice for 20,000 credits, ₹10,620, and Get Invoice next to it](./assets/india_compliance_account_invoices.png)

## Check your balance {#balance}

Open **India Compliance Account**. It shows the credits that you have left and the date they expire. The balance is not live. It is the balance at the time in **Last Updated On**.

![India Compliance Account with 1,240 available credits, valid up to 14 Jan 2027](./assets/india_compliance_account_balance.png)

### See where your credits went

1. Open the **India Compliance API Usage** report.
2. Select the dates. The report does not include the day in **To**. For November, select 1 Nov in **From** and 1 Dec in **To**.
3. Add the counts. Leave out the rows that end in **auth** or **authenticate**. These are sign-ins, and sign-ins are free.

![India Compliance API Usage for November 2026, with 1,580 e-Invoice requests and 118 sign-ins](./assets/india_compliance_account_usage.png)

::: example Resilient Tech, November 2026
In November, Resilient Tech sent 1,818 requests. 118 of them were sign-ins, so it used 1,700 credits.
:::

To see the requests of today, open the report tomorrow.

## If something goes wrong

### API Credits Exhausted {#api-credits-exhausted}

**Why:** "Your India Compliance API credits have exhausted" means that the account your site is logged in to has no credits left. You can still submit invoices, but their e-Invoice status is **Failed**.

**Fix:**

- If your site is not on Frappe Cloud, [buy credits](#purchase-credits).
- If your site is on Frappe Cloud, open **India Compliance Account** and click **Logout** under **Actions**. Your site then uses the API access that Frappe Cloud includes.

Then select the failed invoices in the Sales Invoice list and click **Actions > Enqueue Bulk e-Invoice Generation**.

### The search does not show India Compliance Account

**Why:** your site is on Frappe Cloud, or you do not have the System Manager role.

**Fix:** if your site is on Frappe Cloud, you do not need an account. If not, ask your administrator for the System Manager role.

### The GSTIN on the invoice for your credits is wrong

**Fix:** write to [api-support@indiacompliance.app](mailto:api-support@indiacompliance.app). For the next order, correct the GSTIN in **Billing Details** before you pay.

## What credits cost {#pricing}

The price has 3 steps. Each price applies only to the credits in its step. This is the price of 20,000 credits:

| Credits | Price of 1 credit | In an order of 20,000 |
| --- | --- | --- |
| First 10,000 | ₹0.50 | 10,000 credits, ₹5,000 |
| Next 40,000 | ₹0.40 | 10,000 credits, ₹4,000 |
| All after that | ₹0.30 | |
| Net amount | | ₹9,000 |
| GST at 18% | | ₹1,620 |
| **Amount payable** | | **₹10,620** |

### How many credits you need {#estimate-credits}

1. Count your e-Invoices. If you generate 1,500 e-Invoices a month, you need 18,000 credits a year.
2. Count your e-Waybills. If each of these e-Invoices has an e-Waybill, you need 36,000 credits a year in total. If you do not print e-Waybills from ERPNext, [you can halve this](#use-fewer-credits).
3. Add the credits for your returns from the table below.

## What uses a credit {#credits}

Each request to a government portal uses 1 credit. Sign-in is free.

| What you do | Credits |
| --- | --- |
| Generate an e-Invoice | 1 |
| Generate an e-Invoice with its e-Waybill | 2 (1 to generate both, 1 to fetch the e-Waybill details) |
| Generate an e-Waybill on its own | 2 (1 to generate it, 1 to fetch its details) |
| Update a vehicle or transporter, or extend an e-Waybill | 2 (1 to send the change, 1 to fetch the new details) |
| Cancel an e-Invoice or an e-Waybill | 1 each |
| Fill in the name and address of a party from its GSTIN | 1 |
| Download GSTR-2B for a month | 1, or more if it is large |
| Download your invoices from IMS | 6 (1 for each type of document) |
| Download GSTR-2A for a month | 11 (1 for each section) |
| Compare GSTR-1 for a month with the GST Portal | Up to 12 (1 for each section) |
| Upload GSTR-1 and get it ready to file | 5 or more, because India Compliance checks again until the GST Portal is done |

Returns use a few more credits than this table shows:

- India Compliance also checks which returns you filed, and if you file every month or every quarter.
- The GST Portal sends a large return in parts. Each part is 1 request.

## Use fewer credits {#use-fewer-credits}

3 features in **GST Settings** use credits automatically. Turn off the ones that you do not need.

### Fetch e-Waybill details only when you need them

After you generate an e-Waybill, India Compliance fetches its details. It uses them to print the e-Waybill and to attach the PDF to the invoice. If you do not print e-Waybills from ERPNext often, turn this off:

1. Untick **Attach e-Waybill Print After Generation**.
2. Untick **Fetch e-Waybill Data After Generation**.
3. Click **Save**.

![GST Settings with Attach e-Waybill Print After Generation and Fetch e-Waybill Data After Generation unticked](./assets/api_credits_stills_e_waybill.png)

Each e-Waybill then uses 1 credit less. India Compliance fetches the details only when you ask for them, for example when you print the e-Waybill. If you schedule an extension, it still uses 2 credits.

### Check GSTINs less often

If **Refresh and Validate GSTIN Status in Transactions** is ticked, India Compliance checks the GSTIN of a party the first time you select the party in a document. When you select the party later, it checks the GSTIN again only if the last check is 30 days old or more. To check less often, increase **GSTIN Status Refresh Interval (In Days)**.

### Turn off Auto Reconciliation

On the days that you select, [Auto Reconciliation](../purchase-reconciliation/auto_reconcile) downloads the months of GSTR-2A and GSTR-2B that you do not have yet. If you do not need it, untick **Enable Auto Reconciliation** on the **Purchase Reconciliation** tab.

## How long credits last {#validity}

Credits are valid for 12 months. If you buy again before they expire, India Compliance also extends the credits that you have left.

::: example Resilient Tech, December 2026
Resilient Tech has 1,240 credits that expire on 14 Jan 2027. It buys 20,000 more in December 2026, so it keeps the 1,240.
:::
