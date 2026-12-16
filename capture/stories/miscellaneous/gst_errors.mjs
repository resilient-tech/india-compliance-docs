// Stills for "Fix GST errors on invoices": the GST on Resilient Tech's T-shirts, put right. No video.
export default {
  world: "resilient",
  url: "/desk/sales-invoice",
  prepare: "gst_errors.june",
  async run(d, invoice) {
    const { cell, page } = d;
    d.end();
    // The form is then exactly one still wide, so no still cuts a word at its edge, and tall enough for both tables.
    await page.setViewportSize({ width: 1008, height: 1100 });

    // Match the control on screen, not a hidden copy on another tab.
    const field = (name) =>
      page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const visible = (selector) => page.locator(`${selector}:visible`).first();
    // Leave unsaved forms without the "Leave site?" prompt.
    page.on("dialog", (prompt) => prompt.accept());
    const open = async (doctype, name = "") => {
      await page.goto(new URL(`/desk/${doctype}/${encodeURIComponent(name)}`, page.url()).href);
      await page.waitForFunction(() => window.cur_frm?.doc);
      await d.ready();
      // The "Saved" toast and the back-to-top button would sit over the form.
      await page.addStyleTag({ content: "#alert-container,.scroll-to-top{display:none!important}" });
    };
    // A table cell or row without its vertical padding, so the ring runs along the row's borders and clears the rows next to it.
    const text = (target) => ({
      boundingBox: async () => {
        const b = await target.boundingBox();
        return { ...b, y: b.y + 6, height: b.height - 12 };
      },
    });
    const taxRow = (n) => text(field("taxes").locator(`.grid-row[data-idx="${n}"]`).first());

    // The T-shirts are billed at 18% because their row has no item tax template.
    await open("sales-invoice", invoice);
    await d.shot("wrong_amount", [field("items"), field("taxes")], { ring: [taxRow(1), taxRow(2)], top: 120 });
    // As wide as a still, so no word of the form behind it shows at the edges.
    await page.setViewportSize({ width: 1280, height: 1100 });
    await page.addStyleTag({
      content: ".grid-row-open .form-in-grid{width:960px!important;max-width:none!important}",
    });
    await page.evaluate(() => cur_frm.fields_dict.items.grid.grid_rows[0].toggle_view(true));
    await d.wait(1200);
    const rowForm = visible(".form-in-grid");
    const inRow = (name) => rowForm.locator(`.frappe-control[data-fieldname="${name}"]`).first();
    await inRow("gst_treatment").scrollIntoViewIfNeeded();
    await d.wait(500);
    await d.shot("row", [inRow("rate"), inRow("is_free_item"), inRow("gst_treatment")], {
      ring: inRow("item_tax_template"),
    });
    await page.setViewportSize({ width: 1008, height: 1100 });

    // The template picked in the row, then freight above the GST rows, with both GST rows on its total.
    await open("sales-invoice", invoice);
    await page.evaluate(() => {
      const row = cur_frm.doc.items[0];
      return frappe.model.set_value(row.doctype, row.name, "item_tax_template", "GST 5% - RTL");
    });
    await page.waitForFunction("cur_frm.doc.total_taxes_and_charges === 2000");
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
    await d.shot("freight", field("taxes"), { ring: [taxRow(2), taxRow(3)] });

    await open("item", "Event T-Shirt");
    await page.getByRole("tab", { name: "Tax", exact: true }).click();
    await d.wait(600);
    await d.shot("item_taxes", [field("is_ineligible_for_itc"), field("taxes")], {
      ring: text(cell("taxes", 1, "tax_category")),
    });

    // This 5% template has no CGST or SGST account.
    await open("item-tax-template", "GST 5% Apparel - RTL");
    await d.shot("fetch_accounts", [visible(".page-head"), field("fetch_gst_accounts"), field("taxes")], {
      ring: field("fetch_gst_accounts").locator("button"),
    });

    await open("document-naming-settings");
    await page.evaluate(() => cur_frm.set_value("transaction_type", "Sales Invoice"));
    await page.locator(".section-head", { hasText: "Setup Series for transactions" }).click();
    await d.wait(1200);
    // Down to the end of the series list and of the help next to it, so no line of text is cut.
    await d.shot("naming_series", [visible(".page-head"), field("naming_series_options"), field("help_html")]);
  },
};
