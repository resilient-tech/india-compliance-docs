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

![The ISD address goes on a bill, then 3 branches get a share of its ITC by turnover](./assets/input_service_distribution.webm "In this example, Aarav Textiles Pvt Ltd gets a bill of ₹1,00,000 for advertising. The GST on it is CGST ₹9,000 and SGST ₹9,000.")

## Before you begin {#setting-up}

- Add an address with the GSTIN of the ISD to your company. In **GST Category**, select **Input Service Distributor**.
- In **GST Settings**, check that **Auto Create ISD Recipient Invoice for Intra-Company Distributions** is ticked.

## Distribute a bill to your branches {#distribution-from-purchase-invoice}

:::: steps

### Record the bill on the ISD address

[Record the bill](./purchase_transaction#purchase-invoice) as a Purchase Invoice. On the **Address & Contact** tab, select the ISD address in **Select Billing Address**. Then submit the invoice.

![Select Billing Address of the bill set to the ISD Office, with its GSTIN](./assets/input_service_distribution_stills_address.png)

India Compliance ticks **Is ISD Applicable** on the **Details** tab.

![Submitted Purchase Invoice from Kesariya Adworks Pvt Ltd with Is ISD Applicable ticked](./assets/input_service_distribution_stills_applicable.png)

### Open the list of branches

On the submitted Purchase Invoice, click **Create > ISD Distribution Invoices**. The dialog lists the other addresses of your company.

![Dialog with the tax of the bill at the top and the 4 other addresses of Aarav Textiles in the list](./assets/input_service_distribution_stills_branches.png)

Check the **Posting Date**. It cannot be before the date of the bill.

### Keep only the branches that used the service

Tick the rows of the other addresses. Then click **Delete row**.

![List of addresses with the row of Panipat ticked](./assets/input_service_distribution_stills_delete.png)

### Enter the turnover of each branch

In **Turnover Amount (Prev. Yr.)**, enter the turnover of the branch in the previous financial year. India Compliance calculates the **Distribution Ratio (%)** from it. A branch with a turnover of 0 gets no invoice.

![Turnover of 3 branches, with ratios of 30%, 20% and 50%](./assets/input_service_distribution_stills_turnover.png)

::: example
The ISD office is in Gujarat. A branch in the same state gets CGST and SGST. A branch in another state gets the same amount as IGST.

| Branch | Turnover | Share | ITC |
| --- | --- | --- | --- |
| Bhiwandi, Maharashtra | ₹3,00,00,000 | 30% | IGST ₹5,400 |
| Tiruppur, Tamil Nadu | ₹2,00,00,000 | 20% | IGST ₹3,600 |
| Aarav Textiles Pvt Ltd, Gujarat | ₹5,00,00,000 | 50% | CGST ₹4,500 + SGST ₹4,500 |
| **Total** | ₹10,00,00,000 | 100% | ₹18,000 |
:::

If a branch had no turnover in that year, use the last quarter for which you know the turnover of all the branches.

India Compliance saves the turnover. It fills the amount the next time.

### Create the invoices

Click **Create ISD Distribution Invoices**. Then click **View Invoices**. You get 1 draft for each branch.

![List of ISD Distribution Invoices with 3 drafts](./assets/input_service_distribution_stills_drafts.png)

If the bill also has items that are ineligible for ITC, you get a second draft for them. The law requires you to distribute this ITC separately.

### Check and submit each draft

Open the draft and check these parts:

| Part of the invoice | What to check |
| --- | --- |
| **Source Invoices** | The share of the branch in each item of the bill |
| **Taxes** | The ITC that leaves the ISD. The bill has CGST and SGST, so these rows have them too. |
| **Total Expense** | The cost that moves to the branch. If you want to distribute only the ITC, clear **Distribute Expense with ISD Credit** in **GST Settings**. |
| **ISD Provisional Amount** | The amount that stays in the provisional account until the branch records its invoice |

![Draft for Bhiwandi with IGST of ₹5,400 for the branch, and CGST and SGST of ₹2,700 each from the ISD](./assets/input_service_distribution_stills_draft.png)

Then submit the draft. India Compliance creates and submits an ISD Recipient Invoice for the branch.

::::

::: check
The **Connections** tab shows the ISD Recipient Invoice of the branch. The ITC is in Table 4(A)(4) of the GSTR-3B of the branch.
:::

![Connections tab of the submitted invoice with 1 ISD Recipient Invoice](./assets/input_service_distribution_stills_connections.png)

To check all distributions of the month for your GSTR-6, open the [ISD Invoice Register](../gst-reports/miscellaneous_reports#isd-invoice-register-report).

## Distribute a bill to 1 branch {#direct-invoice-creation}

Use this to create the invoice of 1 branch yourself.

1. Create a new **ISD Distribution Invoice**.
2. In **Select Party Address (Recipient)**, select the address of the branch.
3. In **Purchase Invoice**, select the bill. India Compliance fills **Source Invoices** and the ISD address.
4. In **Recipient Branch Turnover**, enter the turnover of the branch in the previous financial year. In **Total Turnover**, enter the total for all the branches that used the service.

   ::: example
   A second advertising bill of ₹40,000 has GST of ₹7,200. Only Bhiwandi and Tiruppur used the service. Their turnovers are ₹3,00,00,000 and ₹2,00,00,000, so the **Total Turnover** is ₹5,00,00,000. Bhiwandi gets 60% of the GST, as IGST ₹4,320.
   :::

5. Check **Source Invoices** and **Taxes**.

   ![ISD Distribution Invoice for Bhiwandi with a ratio of 60% and IGST of ₹4,320](./assets/input_service_distribution_stills_direct.png)

6. Click **Save**, then click **Submit**.

If the item is ineligible for ITC, tick **Is Ineligible for Input Tax Credit**. India Compliance then fills only the ineligible items of the bill.

## Distribute to a branch that is another company in ERPNext {#multi-company}

For this, the branch needs an internal Customer or an internal Supplier that represents its company.

1. In the dialog that [lists the branches](#open-the-list-of-branches), tick **Against Party**. In each row, select the **Party Type**, the **Party** and the address. On an ISD Distribution Invoice that you create yourself, tick **Is against Customer/Supplier** and select the same.
2. Submit the ISD Distribution Invoice.
3. On the submitted invoice, click **Create > ISD Recipient Invoice**.
4. Check the values and submit.

## Record ITC from an ISD outside this ERPNext {#external-company}

Use this if your branch is in this ERPNext but your ISD office is not.

First, create a Supplier for the ISD office and tick **Is Internal Supplier**. Add an address with the GSTIN of the ISD, and select **Input Service Distributor** in **GST Category**.

1. Create a new **ISD Recipient Invoice**. Keep **ISD Distribution Invoice Reference** empty.
2. In **Select Company Address (Recipient)**, select the address of the branch.
3. Tick **Is against Customer/Supplier**. In **Party**, select the Supplier of the ISD office.
4. In **External ISD Invoice Number**, enter the number on the invoice from the ISD office.
5. In **Source Invoices**, add a row for each item. Open the row. Enter the **Distributed Expense** and the GST, for example **Distributed IGST**. India Compliance fills **Taxes** from these rows.

   ![Open row with a Distributed Expense of ₹10,000 and a Distributed IGST of ₹1,800](./assets/input_service_distribution_stills_external_row.png)

6. On the **Address** tab, check the address of the ISD office in **Select Party Address (Distributor)**.
7. Click **Save**, then click **Submit**.

![ISD Recipient Invoice for Tiruppur with the external number ISD/26-27/0041 and IGST of ₹1,800](./assets/input_service_distribution_stills_external.png)

## Reverse a distribution {#credit-notes}

1. Open the submitted ISD Distribution Invoice.
2. Click **Create > Credit Note**. Then submit the credit note.

India Compliance creates the credit note of the branch in the same way as its first invoice. If it did not create the first one for you, open the submitted credit note and click **Create > ISD Recipient Invoice**.

If the ISD office is outside this ERPNext, [record its credit note](#external-company) as an ISD Recipient Invoice. Tick **Is Credit Note**, and enter the amounts with a minus sign.

## If something goes wrong

::: details ISD Provisional Account is required.
**Why:** the company has no account for the amount between the 2 invoices.

**Fix:** open the **Accounts** tab of the company. Select the **Default ISD Provisional Account**.
:::

::: details ISD Invoice Number is required when no ISD Distribution Invoice is linked.
**Why:** the field for the number is hidden until you tick **Is against Customer/Supplier**.

**Fix:** tick **Is against Customer/Supplier** and select the **Party**. Then enter the **External ISD Invoice Number**.
:::

::: details ISD Distribution Invoices is not in the Create menu
**Why:** India Compliance did not tick **Is ISD Applicable** on the Purchase Invoice, or you distributed all its ITC. On a bill under reverse charge, India Compliance never ticks **Is ISD Applicable**. For such a bill, your GSTIN with the same PAN and state as the ISD sends the ISD an invoice for the ITC. Then the ISD distributes the ITC from that invoice.
<small>Source: [Rule 39, CGST Rules](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter5/rule39_v1.00.html) and [Rule 54, CGST Rules](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule54_v1.00.html), CBIC</small>

**Fix:** check that the billing address is the ISD address, and that the **Place of Supply** is the state of the ISD.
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
