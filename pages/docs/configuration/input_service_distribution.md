---
description: Distribute ITC from an Input Service Distributor (ISD) to your branches in ERPNext. Record the bill on the ISD address, create an ISD Distribution Invoice for each branch, and get the ISD Recipient Invoice.

og_title : Distribute ITC as an Input Service Distributor (ISD) - India Compliance Documentation
og_url : https://docs.indiacompliance.app/docs/configuration/input_service_distribution

structured_data:
  - "@context": "https://schema.org"
    "@type": "WebPage"
    name: "Distribute ITC as an Input Service Distributor (ISD) - India Compliance Documentation"
    description: "Distribute ITC from an Input Service Distributor (ISD) to your branches in ERPNext. Record the bill on the ISD address, create an ISD Distribution Invoice for each branch, and get the ISD Recipient Invoice."
    mainEntityOfPage:
      "@type": "WebPage"
      "@id": "https://docs.indiacompliance.app/docs/configuration/input_service_distribution"
---

# Distribute ITC as an Input Service Distributor (ISD) {#input-service-distributor-isd}

If one office gets the bills for services that your other GSTINs use, that office must register as an <Term>ISD</Term>. It must distribute the <Term>ITC</Term> to them in the month that the ITC becomes available.
<small>Source: [Section 20, CGST Act](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter5/section20_v1.00.html) and [Rule 39, CGST Rules](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter5/rule39_v1.00.html), CBIC</small>

## Before you begin {#setting-up}

- Add an address with the GSTIN of the ISD to your company. In **GST Category**, select **Input Service Distributor**.
- In **GST Settings**, tick **Auto Create ISD Recipient Invoice for Intra-Company Distributions**.

## Distribute a bill to your branches {#distribution-from-purchase-invoice}

::: steps

### Record the bill on the ISD address

[Record the bill](./purchase_transaction#purchase-invoice) as a Purchase Invoice. On the **Address & Contact** tab, select the ISD address in **Select Billing Address**. Then submit the invoice. India Compliance ticks **Is ISD Applicable**.

![Creating an ISD-applicable Purchase Invoice](./assets/isd_create_purchase_invoice.gif)

### Open the list of branches

On the submitted Purchase Invoice, click **Create > ISD Distribution Invoices**. The dialog lists the other addresses of your company.

Check the **Posting Date**. It cannot be before the date of the bill.

### Keep only the branches that used the service

Delete the rows of the other addresses.

### Enter the turnover of each branch

In **Turnover Amount (Prev. Yr.)**, enter the turnover of the branch in the previous financial year. India Compliance calculates the **Distribution Ratio (%)** from it. A branch with a turnover of 0 gets no invoice.

In this recording, the branch in Mizoram has ₹1,500 of a total turnover of ₹5,500. So it gets 27.273% of the ITC.

![Distribute ITC to Recipient Branches dialog](./assets/isd_distribution_dialog.gif)

India Compliance saves the turnover. It fills the amount the next time.

### Create the invoices

Click **Create ISD Distribution Invoices**. Then click **View Invoices**. You get 1 draft for each branch.

If the bill also has items that are ineligible for ITC, you get a second draft for them. The law requires you to distribute this ITC separately.

### Check and submit each draft

| Part of the invoice | What to check |
| --- | --- |
| **Source Invoices** | The share of the branch in each item of the bill |
| **Taxes** | The ITC that leaves the ISD |
| **Total Expense** | The cost that moves to the branch. If you want to distribute only the ITC, clear **Distribute Expense with ISD Credit** in **GST Settings**. |
| **ISD Provisional Amount** | The amount that stays in the provisional account until the branch records its invoice |

If the branch is in another state, it gets the CGST and SGST as IGST.

Then submit the draft. India Compliance creates and submits an ISD Recipient Invoice for the branch.

:::

::: check
The **Connections** tab shows the ISD Recipient Invoice of the branch. The ITC is in Table 4(A)(4) of the GSTR-3B of the branch.
:::

To check all distributions of the month for your GSTR-6, open the [ISD Invoice Register](../gst-reports/miscellaneous_reports#isd-invoice-register-report).

## Distribute a bill to 1 branch {#direct-invoice-creation}

In this recording, the branch has ₹2,000 of a total turnover of ₹1,00,000. So it gets 2% of the ITC.

![Creating an ISD Distribution Invoice directly](./assets/isd_direct_invoice_creation.gif)

1. Create a new **ISD Distribution Invoice**.
2. In **Select Party Address (Recipient)**, select the address of the branch.
3. In **Purchase Invoice**, select the bill. India Compliance fills **Source Invoices** and the ISD address.
4. In **Recipient Branch Turnover**, enter the turnover of the branch in the previous financial year. In **Total Turnover**, enter the total for all the branches that used the service.
5. Check **Source Invoices** and **Taxes**.
6. Click **Save**, then click **Submit**.

If the item is ineligible for ITC, tick **Is Ineligible for Input Tax Credit**. India Compliance then fills only the ineligible items of the bill.

## Distribute to a branch that is another company in ERPNext {#multi-company}

For this, the branch needs an internal Customer or an internal Supplier that represents its company.

1. In the dialog that [lists the branches](#open-the-list-of-branches), tick **Against Party**. In each row, select the **Party Type**, the **Party** and the address. On an ISD Distribution Invoice that you create yourself, tick **Is against Customer/Supplier** and select the same.
2. Submit the ISD Distribution Invoice. India Compliance does not create the invoice of the branch for you.
3. On the submitted invoice, click **Create > ISD Recipient Invoice**.
4. Check the values and submit.

## Record ITC from an ISD outside this ERPNext {#external-company}

Use this if your branch is in this ERPNext but your ISD office is not.

![Creating an ISD Recipient Invoice for an external company](./assets/isd_external_branch.gif)

1. Create a new **ISD Recipient Invoice**. Keep **ISD Distribution Invoice Reference** empty.
2. If the ISD office is an internal Supplier in ERPNext, tick **Is against Customer/Supplier** and select the **Party**.
3. In **External ISD Invoice Number**, enter the number on the invoice from the ISD office.
4. On the **Address** tab, select the address of the ISD office in **Select Party Address (Distributor)**.
5. In **Source Invoices**, add a row for each item. Open the row. Enter the **Distributed Expense** and the GST, for example **Distributed IGST**. India Compliance fills **Taxes** from these rows.
6. Click **Save**, then click **Submit**.

## Reverse a distribution {#credit-notes}

1. Open the submitted ISD Distribution Invoice.
2. Click **Create > Credit Note**. Then submit the credit note.

India Compliance creates the credit note of the branch in the same way as its first invoice. If it did not create the first one for you, open the submitted credit note and click **Create > ISD Recipient Invoice**.

If the ISD office is outside this ERPNext, create a new **ISD Recipient Invoice** and tick **Is Credit Note**. Enter the amounts with a minus sign.

## If something goes wrong

::: details ISD Provisional Account is required.
**Why:** the company has no account for the amount between the 2 invoices.

**Fix:** open the **Accounts** tab of the company. Select the **Default ISD Provisional Account**.
:::

::: details ISD Distribution Invoices is not in the Create menu
**Why:** India Compliance did not tick **Is ISD Applicable** on the Purchase Invoice, or you distributed all its ITC.

**Fix:** check that the billing address is the ISD address, and that the **Place of Supply** is the state of the ISD. India Compliance does not distribute a bill under reverse charge.
:::

::: details PAN of Distribution GSTIN … and Recipient GSTIN … must be the same.
**Why:** an ISD can distribute ITC only to GSTINs with its own PAN.

**Fix:** correct the GSTIN on the address, or select another address.
:::

::: details Total Turnover must be …, as used by the earlier distributions of …
**Why:** you already distributed a part of this bill with a different total.

**Fix:** enter the total in the message. If that total is wrong, cancel the earlier ISD Distribution Invoices first.
:::

::: details This distribution takes more than Purchase Invoice … has left to distribute.
**Why:** the shares of the branches are more than 100% together.

**Fix:** check the **Recipient Branch Turnover** and the **Total Turnover**. The total is the sum of all the branches that used the service.
:::
