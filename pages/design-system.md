---
layout: page
title: Design system
description: "The parts the website and the docs share, for review on pull-request previews."
sidebar: false
aside: false
outline: false
editLink: false
lastUpdated: false
prev: false
next: false
head:
  - - meta
    - name: robots
      content: noindex
---

<script setup>
import Mark from '../shared/components/Mark.vue'
import Moment from '../shared/components/moment/Moment.vue'
import ErpButton from '../shared/components/moment/ErpButton.vue'
import ErpDialog from '../shared/components/moment/ErpDialog.vue'
import ErpField from '../shared/components/moment/ErpField.vue'
import ErpMenu from '../shared/components/moment/ErpMenu.vue'
import ErpTable from '../shared/components/moment/ErpTable.vue'
import ErpTabs from '../shared/components/moment/ErpTabs.vue'
import ErpWindow from '../shared/components/moment/ErpWindow.vue'
import EInvoiceOnSubmit from '../shared/moments/EInvoiceOnSubmit.vue'

// Made up for the demo: 64 random hex characters, as long as a real IRN.
const irn = 'd08b1f0a908d9187567130829fd2b0e65137c7eb01fc3fb0fb005c95f96d09ad'
const invoiceSteps = [{ text: 'Submit the invoice' }, { text: 'The IRN and the e-Waybill number land on it' }]
const ringOnEwaybill = [{ do: 'ring', to: 'ewb-no' }]
const taxColumns = ['Type', 'Account Head', 'Tax Rate', 'Amount', 'Total']
const taxRows = [['On Net Total', 'Output Tax IGST - ATPL', '5', '₹ 15,000.00', '₹ 3,15,000.00']]
const frames = [1150, 1000, 930, 860]
const menuItems = ['Update Vehicle Info', 'Update Transporter', 'Extend Validity', 'Print']
const menuScript = [{ do: 'open', menu: 'ewb-menu', at: 'ewb-btn' }, { do: 'ring', to: 'ewb-menu-1' }]
const dialogScript = [{ do: 'dialog', open: true }, { do: 'ring', to: 'ewb-generate' }]
</script>

<div class="ds vp-doc">

# Design system

The parts the website and the docs share. Samples follow the site's light or dark theme; where two sit side by side, the second is always dark. Pull-request previews build this page; the published site leaves it out.

## The mark

<div class="ds-pair">
<div v-for="dark in [false, true]" :key="String(dark)" class="ds-panel" :class="{ dark }">
<Mark :size="32" name />
<Mark :size="32" />
</div>
</div>

## ERPNext parts

Copies of ERPNext's own parts, at their real size and in its own colours, sampled from the demo-site captures. A screen made of them is hidden from screen readers; the step list beside it is its text.

### Buttons and tabs

<div class="ds-pair">
<div v-for="dark in [false, true]" :key="String(dark)" class="ds-sample" :class="{ dark }" data-moment>
<div class="ds-row">
<ErpButton label="Cancel" />
<ErpButton label="e-Invoice" dropdown />
<ErpButton label="Submit" primary />
<ErpButton label="Create" primary dropdown />
</div>
<ErpTabs :tabs="['Details', 'Payments', 'Terms']" />
</div>
</div>

### Fields

Data, read only, a read-only link, select and check. A required field has a red asterisk.

<div class="ds-pair">
<div v-for="dark in [false, true]" :key="String(dark)" class="ds-sample" :class="{ dark }" data-moment>
<div class="ds-fields">
<ErpField label="Customer" value="Rangoli Apparels Pvt Ltd" kind="readonly" link required />
<ErpField label="Posting Date" value="17-12-2026" kind="readonly" required />
<ErpField label="Vehicle No" value="GJ05BX4821" />
<ErpField label="Mode Of Transport" value="Road" kind="select" />
<ErpField label="Is Return (Credit Note)" kind="check" />
<ErpField label="Update Stock" value="1" kind="check" />
</div>
</div>
</div>

### Table

A column of amounts sits on the right, as in ERPNext.

<div class="ds-pair">
<div v-for="dark in [false, true]" :key="String(dark)" class="ds-sample" :class="{ dark }" data-moment>
<ErpTable label="Sales Taxes and Charges" :columns="['Account Head', 'Amount']" :rows="[['Output Tax IGST - ATPL', '₹ 15,000.00']]" />
</div>
</div>

### Menu and dialog

In a moment, a menu and a dialog are closed until the script opens them, and the screen shows those the script leaves open. Each menu item takes the menu's name and its place: the first item of einv-menu is einv-menu-1. Put a menu inside its dropdown button, and it opens under it.

<div class="ds-pair">
<div v-for="dark in [false, true]" :key="String(dark)" class="ds-sample" :class="{ dark }" data-moment>
<ErpMenu k="einv-menu" :items="['Generate', 'Mark as Generated']" />
</div>
</div>

<div class="ds-pair">
<div v-for="dark in [false, true]" :key="String(dark)" class="ds-sample ds-flush" :class="{ dark }" data-moment>
<ErpDialog title="Generate e-Waybill">
<ErpField label="Transporter" value="Sahyog Roadlines Pvt Ltd" />
<ErpField label="GST Transporter ID" value="24AABCS0000K1Z0" identifier />
<ErpField label="Vehicle No" value="GJ05BX4821" />
<ErpField label="Mode Of Transport" value="Road" kind="select" />
<template #footer>
<ErpButton label="Download JSON" />
<ErpButton label="Generate" primary />
</template>
</ErpDialog>
</div>
</div>

### Status

A pill beside the document's name, in ERPNext's colour for it: a draft is red, an unpaid invoice amber, a paid one green and a return grey. This moment is drawn 520px wide, so it shows its crop below 447px.

<Moment id="status" mode="still" :width="520" :steps="[{ text: 'A pill beside the name shows where the document stands' }]">
<div class="ds-stack">
<ErpWindow doctype="Sales Invoice" title="Rathi Fashions Pvt Ltd" :status="{ text: 'Draft', tone: 'red' }" />
<ErpWindow doctype="Sales Invoice" title="Rangoli Apparels Pvt Ltd" :status="{ text: 'Unpaid', tone: 'yellow' }" />
<ErpWindow doctype="Purchase Invoice" title="Frappe Technologies Pvt Ltd" :status="{ text: 'Paid', tone: 'green' }" />
<ErpWindow doctype="Sales Invoice" title="Rathi Fashions Pvt Ltd" :status="{ text: 'Return', tone: 'grey' }" />
</div>
</Moment>

## A wide moment

A screen at ERPNext's real width of 1000px, with only the fields that matter. The 64-character IRN shows whole in a full-width field. The ring marks the result.

<div class="ds-moment">
<Moment id="invoice" mode="still" :steps="invoiceSteps" :script="ringOnEwaybill">
<ErpWindow doctype="Sales Invoice" title="Rangoli Apparels Pvt Ltd" :status="{ text: 'Unpaid', tone: 'yellow' }">
<template #actions>
<ErpButton label="e-Invoice" dropdown />
<ErpButton label="e-Waybill" dropdown />
<ErpButton label="Create" primary dropdown />
</template>
<template #tabs>
<ErpTabs :tabs="['Details', 'Payments', 'Address & Contact', 'Terms', 'More Info']" />
</template>
<ErpField label="Customer" value="Rangoli Apparels Pvt Ltd" kind="readonly" link required data-crop />
<ErpField label="Posting Date" value="17-12-2026" kind="readonly" required />
<ErpField label="Place of Supply" value="29-Karnataka" kind="readonly" data-crop />
<ErpField label="Billing Address GSTIN" value="29AAFCR0000E1Z0" kind="readonly" identifier />
<ErpField label="Grand Total" value="₹ 3,15,000.00" kind="readonly" data-crop />
<ErpField label="IRN" :value="irn" kind="readonly" wide identifier data-crop />
<ErpField label="e-Waybill No." value="231045218890" kind="readonly" k="ewb-no" data-crop />
<ErpField label="Vehicle No" value="GJ05BX4821" kind="readonly" />
<ErpTable label="Sales Taxes and Charges" :columns="taxColumns" :rows="taxRows" />
<ErpTable label="Sales Taxes and Charges" :columns="['Account Head', 'Amount']" :rows="[['Output Tax IGST - ATPL', '₹ 15,000.00']]" data-crop="only" />
</ErpWindow>
</Moment>
</div>

### How it fits its column

The moment fits with CSS alone. Its screen is a size container: from a 1150px column it draws at 1.15 of real size, from 1000px at real size, from 930px at 0.93 and from 860px at 0.86, so 14px text never renders under 12px. Text that ERPNext sets smaller, such as a status pill, grows when the screen draws smaller. Below 860px, or when the moment is set to crop, it shows its crop. Each frame below is as wide as its label, or the page if that is narrower.

<div v-for="frame in frames" :key="frame" class="ds-frame" :style="{ width: `${frame}px` }">
<p class="ds-caption">{{ frame }}px frame</p>
<Moment :id="`zoom-${frame}`" mode="still" :steps="[{ text: 'Add the vehicle number' }]" :script="[{ do: 'ring', to: 'vehicle' }]">
<ErpWindow doctype="Sales Invoice" title="Rangoli Apparels Pvt Ltd" :status="{ text: 'Draft', tone: 'red' }">
<template #actions>
<ErpButton label="Submit" primary />
</template>
<ErpField label="Customer" value="Rangoli Apparels Pvt Ltd" required data-crop />
<ErpField label="Posting Date" value="17-12-2026" required />
<ErpField label="Vehicle No" value="GJ05BX4821" k="vehicle" data-crop />
</ErpWindow>
</Moment>
</div>

## A crop

The part of the screen that matters, at real size, under a header of the document type, its title and its status. This is the wide moment above set to crop, in a column as narrow as a docs home stop. The IRN shows its first and last 12 characters around an ellipsis; the full value is in its tooltip.

<div class="ds-pair ds-narrow-pair">
<div v-for="dark in [false, true]" :key="String(dark)" class="ds-panel ds-narrow" :class="{ dark }">
<Moment :id="dark ? 'invoice-crop-dark' : 'invoice-crop'" mode="still" crop :steps="invoiceSteps" :script="ringOnEwaybill">
<ErpWindow doctype="Sales Invoice" title="Rangoli Apparels Pvt Ltd" :status="{ text: 'Unpaid', tone: 'yellow' }">
<ErpField label="Customer" value="Rangoli Apparels Pvt Ltd" kind="readonly" link required data-crop />
<ErpField label="Place of Supply" value="29-Karnataka" kind="readonly" data-crop />
<ErpField label="Grand Total" value="₹ 3,15,000.00" kind="readonly" data-crop />
<ErpField label="IRN" :value="irn" kind="readonly" wide identifier data-crop />
<ErpField label="e-Waybill No." value="231045218890" kind="readonly" k="ewb-no" data-crop />
<ErpTable label="Sales Taxes and Charges" :columns="['Account Head', 'Amount']" :rows="[['Output Tax IGST - ATPL', '₹ 15,000.00']]" data-crop />
</ErpWindow>
</Moment>
</div>
</div>

### What stays in a crop

Give each part the crop keeps the attribute data-crop. A part with data-crop set to only shows in the crop alone, such as the wide moment's tax table cut to two columns. Every other part of the form, the header buttons and the tabs leave the crop.

An identifier, such as the IRN, shows whole in a full-width field of a wide moment, and as its start and end in a crop or a narrower field. Names, amounts, dates and document numbers never shorten: pick field widths and demo data that fit. The moment check in CI, scripts/check_moments.mjs, loads every moment at 375, 768, 1280 and 1440px, in light and dark.

## Open menus and dialogs

A still shows the menu or the dialog its script leaves open, wide and as a crop. The screen is always tall enough for its dialog, and the form behind it blurs.

<div class="ds-moment">
<Moment id="menu-open" mode="still" :steps="[{ text: 'Click e-Waybill, then Update Vehicle Info' }]" :script="menuScript">
<ErpWindow doctype="Sales Invoice" title="Rangoli Apparels Pvt Ltd" :status="{ text: 'Unpaid', tone: 'yellow' }">
<template #actions>
<ErpButton label="e-Invoice" dropdown />
<ErpButton label="e-Waybill" dropdown k="ewb-btn" data-crop><ErpMenu k="ewb-menu" :items="menuItems" /></ErpButton>
<ErpButton label="Create" primary dropdown />
</template>
<ErpField label="IRN" :value="irn" kind="readonly" wide identifier data-crop />
<ErpField label="e-Waybill No." value="231045218890" kind="readonly" data-crop />
<ErpField label="Vehicle No" value="GJ05BX4821" data-crop />
<ErpField label="Mode of Transport" value="Road" kind="select" data-crop />
</ErpWindow>
</Moment>
</div>

<div class="ds-pair ds-narrow-pair">
<div class="ds-panel ds-narrow">
<Moment id="menu-open-crop" mode="still" crop :steps="[{ text: 'Click e-Waybill, then Update Vehicle Info' }]" :script="menuScript">
<ErpWindow doctype="Sales Invoice" title="Rangoli Apparels Pvt Ltd" :status="{ text: 'Unpaid', tone: 'yellow' }">
<template #actions>
<ErpButton label="e-Waybill" dropdown k="ewb-btn" data-crop><ErpMenu k="ewb-menu" :items="menuItems" /></ErpButton>
</template>
<ErpField label="IRN" :value="irn" kind="readonly" wide identifier data-crop />
<ErpField label="e-Waybill No." value="231045218890" kind="readonly" data-crop />
<ErpField label="Vehicle No" value="GJ05BX4821" data-crop />
<ErpField label="Mode of Transport" value="Road" kind="select" data-crop />
</ErpWindow>
</Moment>
</div>
</div>

<div class="ds-moment">
<Moment id="dialog-open" mode="still" :steps="[{ text: 'Fill in the transport details, then click Generate' }]" :script="dialogScript">
<ErpWindow doctype="Sales Invoice" title="Rangoli Apparels Pvt Ltd" :status="{ text: 'Unpaid', tone: 'yellow' }">
<template #actions>
<ErpButton label="e-Waybill" dropdown />
</template>
<ErpField label="Customer" value="Rangoli Apparels Pvt Ltd" kind="readonly" link required data-crop />
<ErpField label="Place of Supply" value="29-Karnataka" kind="readonly" data-crop />
<ErpField label="Grand Total" value="₹ 3,15,000.00" kind="readonly" data-crop />
</ErpWindow>
<ErpDialog title="Generate e-Waybill">
<ErpField label="Transporter" value="Sahyog Roadlines Pvt Ltd" />
<ErpField label="GST Transporter ID" value="24AABCS0000K1Z0" identifier />
<ErpField label="Vehicle No" value="GJ05BX4821" />
<ErpField label="Mode Of Transport" value="Road" kind="select" />
<template #footer>
<ErpButton label="Download JSON" />
<ErpButton label="Generate" primary k="ewb-generate" />
</template>
</ErpDialog>
</Moment>
</div>

<div class="ds-pair ds-narrow-pair">
<div class="ds-panel ds-narrow">
<Moment id="dialog-open-crop" mode="still" crop :steps="[{ text: 'Fill in the transport details, then click Generate' }]" :script="dialogScript">
<ErpWindow doctype="Sales Invoice" title="Rangoli Apparels Pvt Ltd" :status="{ text: 'Unpaid', tone: 'yellow' }">
<ErpField label="Customer" value="Rangoli Apparels Pvt Ltd" kind="readonly" link required data-crop />
<ErpField label="Grand Total" value="₹ 3,15,000.00" kind="readonly" data-crop />
</ErpWindow>
<ErpDialog title="Generate e-Waybill">
<ErpField label="Transporter" value="Sahyog Roadlines Pvt Ltd" />
<ErpField label="GST Transporter ID" value="24AABCS0000K1Z0" identifier />
<ErpField label="Vehicle No" value="GJ05BX4821" />
<ErpField label="Mode Of Transport" value="Road" kind="select" />
<template #footer>
<ErpButton label="Download JSON" />
<ErpButton label="Generate" primary k="ewb-generate" />
</template>
</ErpDialog>
</Moment>
</div>
</div>

## An animated moment

The first moment the website plays: the vehicle number goes on a draft invoice, the invoice is submitted, and its IRN and e-Waybill number land on it. The step player plays one moment at a time, the one most in view, and only while the page shows. The pause button stops it on the frame it shows, and a step in the list shows that step's end state. With less motion there is no cursor, and each step fades in.

<div class="ds-moment">
<EInvoiceOnSubmit />
</div>

Without scripts, or as a still in the docs, the same moment shows its end state, with the ring on the result.

<div class="ds-moment">
<EInvoiceOnSubmit id="e-invoice-on-submit-still" mode="still" />
</div>

As a crop, light and dark. Only one of the two plays at a time.

<div class="ds-pair ds-narrow-pair">
<div v-for="dark in [false, true]" :key="String(dark)" class="ds-panel ds-narrow" :class="{ dark }">
<EInvoiceOnSubmit :id="dark ? 'e-invoice-on-submit-crop-dark' : 'e-invoice-on-submit-crop'" crop />
</div>
</div>

</div>

<style>
.ds {
  max-width: 1280px;
  margin: 0 auto;
  padding: 32px 24px 96px;
}

@media (min-width: 640px) {
  .ds {
    padding-inline: 48px;
  }
}

@media (min-width: 960px) {
  .ds {
    padding-inline: 64px;
  }
}

.ds-pair {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
  margin: 16px 0 24px;
}

.ds-panel {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 24px;
  padding: 20px;
  border: 1px solid var(--ic-divider);
  border-radius: var(--ic-radius-lg);
  color: var(--ic-text-1);
  background: var(--ic-bg);
}

/* A sample sits on ERPNext's own page colour, as it would in the app. */
.ds-sample {
  display: grid;
  gap: 20px;
  align-content: start;
  padding: 20px;
  border: 1px solid var(--erp-div);
  border-radius: var(--ic-radius-lg);
  background: var(--erp-bg);
}

.ds-flush {
  padding: 0;
  border: 0;
}

.ds-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.ds-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px 30px;
}

.ds-stack {
  display: grid;
  gap: 12px;
}

.ds-moment {
  margin: 16px 0 32px;
}

.ds-frame {
  max-width: 100%;
  margin: 24px 0 40px;
}

.vp-doc .ds-caption {
  margin: 0 0 12px;
  font-size: 13px;
  color: var(--ic-text-2);
}

.ds-narrow-pair {
  grid-template-columns: repeat(auto-fit, minmax(300px, 420px));
}

.ds-narrow {
  display: block;
}
</style>
