// Stills for "Fix GST errors on invoices": Resilient Tech's merchandise sale raises each message. No video.
export default {
  world: "resilient",
  url: "/desk/sales-invoice",
  prepare: "gst_errors.june",
  async run(d, drafts) {
    const { cell, page } = d;
    d.end();

    // Match the control on screen, not a hidden copy on another tab.
    const field = (name) =>
      page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const dialog = page.locator(".modal.show .modal-content").last();
    // Leave unsaved forms without the "Leave site?" prompt.
    page.on("dialog", (prompt) => prompt.accept());
    const open = async (doctype, name = "") => {
      await page.goto(new URL(`/desk/${doctype}/${encodeURIComponent(name)}`, page.url()).href);
      await page.waitForFunction(() => window.cur_frm?.doc);
      await d.ready();
      // The "Saved" toast and the back-to-top button would sit over the form.
      await page.addStyleTag({ content: "#alert-container,.scroll-to-top{display:none!important}" });
    };
    // Save the form, then take its message with the part of the form it is about right below it.
    const message = async (shot, ...about) => {
      await page.evaluate(() => {
        cur_frm.dirty();
        cur_frm.save().catch(() => {});
      });
      await dialog.waitFor();
      await d.wait(1200);
      const { y, height } = await dialog.boundingBox();
      await d.shot(shot, [...about.map(field), dialog], { pad: 28, top: y + height + 24 });
    };
    const amounts = [1, 2].map((row) => cell("taxes", row, "tax_amount"));

    // 1. The T-shirts are billed at 18% because their row has no item tax template.
    await open("sales-invoice", drafts.tshirt);
    // Right under the form's tabs, so both tables fit on the screen.
    await d.shot("wrong_amount", [field("items"), amounts[1]], { ring: amounts, top: 96, pad: 12 });
    await page.evaluate(() => cur_frm.fields_dict.items.grid.grid_rows[0].toggle_view(true));
    await d.wait(1200);
    const rowForm = page.locator(".form-in-grid:visible").first();
    const inRow = (name) => rowForm.locator(`.frappe-control[data-fieldname="${name}"]`).first();
    await inRow("gst_treatment").scrollIntoViewIfNeeded();
    await d.wait(500);
    await d.shot("row", [inRow("rate"), inRow("is_free_item"), inRow("gst_treatment")], {
      ring: inRow("item_tax_template"),
    });

    // Picked in the row: the amounts drop to 5%, and the Tax Rate column stays at 9%.
    await open("sales-invoice", drafts.tshirt);
    await page.evaluate(() => {
      const row = cur_frm.doc.items[0];
      return frappe.model.set_value(row.doctype, row.name, "item_tax_template", "GST 5% - RTL");
    });
    await page.waitForFunction("cur_frm.doc.total_taxes_and_charges === 2000");
    await d.wait(800);
    await d.shot("fixed", [field("taxes")], { ring: amounts });

    // Freight above the GST rows, with both GST rows on its total.
    await page.evaluate(async () => {
      const rows = cur_frm.doc.taxes.map(({ account_head, description, rate }) => ({ account_head, description, rate }));
      cur_frm.clear_table("taxes");
      cur_frm.add_child("taxes", {
        charge_type: "Actual",
        account_head: "Freight and Forwarding Charges - RTL",
        description: "Freight and Forwarding Charges",
        tax_amount: 1000,
      });
      for (const row of rows) cur_frm.add_child("taxes", { ...row, charge_type: "On Previous Row Total", row_id: 1 });
      cur_frm.refresh_field("taxes");
      cur_frm.cscript.calculate_taxes_and_totals();
    });
    await page.waitForFunction("cur_frm.doc.grand_total === 43050");
    await d.wait(800);
    await d.shot("freight", [field("taxes")], { ring: [2, 3].map((row) => cell("taxes", row, "charge_type")) });

    await open("item", "Event T-Shirt");
    await page.getByRole("tab", { name: "Tax", exact: true }).click();
    await d.wait(600);
    await d.shot("item_taxes", [field("is_ineligible_for_itc"), field("taxes")], {
      ring: cell("taxes", 1, "tax_category"),
    });

    // 2. The hoodies' own 5% template has no CGST or SGST account.
    await open("sales-invoice", drafts.hoodie);
    await message("missing_account", "taxes");
    await open("item-tax-template", "GST 5% Apparel - RTL");
    await d.shot("fetch_accounts", [field("title"), field("fetch_gst_accounts"), field("taxes")], {
      ring: field("fetch_gst_accounts").locator("button"),
    });

    // The same hoodies, with the invoice's GST rows at 0%.
    await open("sales-invoice", drafts.hoodie);
    await page.evaluate(() => {
      for (const row of cur_frm.doc.taxes) row.rate = 0;
      // The saved row carries the invoice's old 9%; keep only what the template has.
      cur_frm.doc.items[0].item_tax_rate = JSON.stringify({ "Output Tax IGST - RTL": 5 });
      cur_frm.cscript.calculate_taxes_and_totals();
      cur_frm.refresh_field("taxes");
    });
    await page.waitForFunction("cur_frm.doc.total_taxes_and_charges === 0");
    await d.wait(800);
    await message("no_gst", "taxes");

    // This one never saves, so it starts from a new form.
    await open("sales-invoice", "new");
    await page.evaluate(async () => {
      await cur_frm.set_value("customer", "Tanvi Agro Foods LLP");
      await frappe.after_ajax();
      const row = cur_frm.doc.items[0];
      for (const [key, value] of Object.entries({ item_code: "ERPNext User Guide", qty: 20, rate: 500 })) {
        await frappe.model.set_value(row.doctype, row.name, key, value);
        await frappe.after_ajax();
      }
    });
    await page.waitForFunction("cur_frm.doc.taxes.length === 2 && cur_frm.doc.total === 10000");
    await d.ready();
    await message("non_taxable", "items");

    // CGST and SGST typed at the full 5% each.
    await open("item-tax-template", "new");
    await page.evaluate(async () => {
      await cur_frm.set_value({ title: "GST 5% Footwear", company: "Resilient Tech LLP", gst_treatment: "Taxable", gst_rate: 5 });
      cur_frm.clear_table("taxes");
      for (const tax of ["CGST", "SGST"]) cur_frm.add_child("taxes", { tax_type: `Output Tax ${tax} - RTL`, tax_rate: 5 });
      cur_frm.refresh_field("taxes");
    });
    await d.wait(600);
    await message("template_rates", "taxes");

    // 3. The wrong template, then the wrong account.
    await open("sales-invoice", drafts.mysuru);
    await page.evaluate(() => cur_frm.set_value("taxes_and_charges", "Output GST In-state - RTL"));
    await page.waitForFunction("cur_frm.doc.taxes.length === 2");
    await d.wait(800);
    await message("inter_state", "taxes_and_charges", "taxes");

    await open("purchase-invoice", drafts.frappe);
    await page.evaluate(() => {
      const row = cur_frm.doc.taxes[0];
      return frappe.model.set_value(row.doctype, row.name, "account_head", "Output Tax IGST - RTL");
    });
    await d.wait(800);
    await message("invalid_account", "taxes");

    // 4. A 4-digit SAC, and the banner on naming series.
    await open("sales-invoice", drafts.hsn);
    await message("hsn", "items");

    await open("document-naming-settings");
    await page.evaluate(() => cur_frm.set_value("transaction_type", "Sales Invoice"));
    await page.locator(".section-head", { hasText: "Setup Series for transactions" }).click();
    await d.wait(1200);
    // The banner spans the page, too wide for a still, so its link and the title set the frame.
    await d.shot("naming_series", [
      page.locator(".page-head .title-area:visible").first(),
      page.getByRole("link", { name: "Know more" }).first(),
      field("transaction_type"),
      field("naming_series_options"),
    ]);
  },
};
