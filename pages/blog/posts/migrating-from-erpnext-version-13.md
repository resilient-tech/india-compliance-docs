---
date: 2023-01-03
title: Migrating from ERPNext version 13
authors: [smit-vora]
description: Move from ERPNext version 13 to version 14, and check the GST settings, accounts and fields that India Compliance changed.
topics: [setup]
current_docs: /docs/developer-guide/migrating-from-v13
related_docs:
  - /docs/developer-guide/migrating-from-v13
---

Migrations are never easy, and they come with many unknowns.

This guide lists the changes that India Compliance made to version 13, and how to handle each one. It covers only the changes of the India Compliance app.

::: info
India Compliance has patches for a smooth migration. Some cases are ambiguous, and the patches do not change them. Check that these are right before you start to use your systems.
:::

## First steps

First, upgrade your ERPNext site from version 13 to version 14.

::: warning
ERPNext version 14 removed the India-specific features. You must install the new app, India Compliance.
:::

Then add the India Compliance app and install it as the instructions say. The sections below cover the changes to specific features.

## GST Settings

GST Settings and its features have a complete revamp. Review each setting again and check that the configuration works as you expect.

For more details, read the GST Settings documentation.

## Company setup

Company setup is new in version 14. Read the documentation and make the changes you need.

Check that the company and address doctypes have a GSTIN and a GST Category. They make the validations apply at the transaction level.

## GST accounts

GST accounts work a little differently in version 14. Tax Accounts are now standard for organisations of all sizes. Read the documentation and make the changes you need.

**How is it different from version 13?**

- In version 13, a company could have any number of accounts.
- In version 14, a company must have one GST account, and only one, of each type.
- Version 14 defines the account types more clearly.

This standard gives better validations and better tax handling in version 14.

## Party and Address doctypes

Version 14 saves the GST details in the party and address doctypes in a different way. It also fills them in a little differently. Read the documentation and make the changes you need.

**How is it different from version 13?**

- Address and the party doctypes (Customer and Supplier) now have GST Category and GSTIN. This keeps the information complete and makes the default behaviour and the transactions valid.
- "URP" and "NA" are no longer valid for an empty GSTIN or no GSTIN. Leave the field blank.
- The validations are better, so you get the data right.

**What to check after the migration**

A patch handles this, but it cannot handle ambiguous cases or an incomplete database. In the Customer, Supplier and Address doctypes, filter for the cases below and fix them.

- GST Category *is* not set.
- GST Category *not in* Unregistered, Overseas and GSTIN *is* not set.
- For addresses, add a filter: link doctype *is in* Customer, Supplier, Company.

This gives your parties and their addresses a correct GSTIN and GST Category. Your transactions then run without validation failures.

## Fields restructuring

Version 14 makes the fields of the Transaction DocTypes consistent across the sales and purchase cycles.

- Some fields have a new position or a new type.
- Fields that need your input moved up from the GST section below.
- *Is Reverse Charge* and *Is Export with Payment of Tax* are now check boxes.
- *GST Category* is now next to GSTIN.

## Major refactor for e-Invoice

The e-Invoice implementation changed a great deal. It is now more consistent, faster and cleaner, with many fixes. Read the e-Invoice documentation to see how it works.

Your site can need these changes to its e-Invoice implementation.

### E Invoice Settings

E Invoice Settings is deprecated. Its settings moved to GST Settings. Check that the settings migrated correctly.

### E Invoice Request Log

E Invoice Request Log migrated to Integration Request.

### e-Invoice fields restructuring

Sales Invoice is now lighter. It has fewer e-Invoice fields, and only the ones it needs.

Acknowledgement No, Date and other fields moved to e-Invoice Log, which links to Sales Invoice.

### e-Invoice QR and print format

In version 13, the e-Invoice QR was attached to the Sales Invoice. This was not needed and could cause problems. If you use the QR, fix your custom print format. See [the e-Invoice QR guide](../../docs/developer-guide/e_invoice_qr.md) for the new method.

## Doctypes and reports deprecated

::: danger
Version 14 deprecates these reports and doctypes:
:::

- E-Invoice Settings (moved to GST Settings)
- E-Invoice Request Log (migrated to Integration Request)
- Report E-Invoice Summary
- Report Eway Bill
