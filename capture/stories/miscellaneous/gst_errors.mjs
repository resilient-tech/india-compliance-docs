// Stills for "Fix GST errors on invoices": the GST on Resilient Tech's T-shirts, put right. No video.
export default {
  world: "resilient",
  url: "/desk/sales-invoice",
  prepare: "gst_errors.june",
  async run(d, invoice) {
    const { cell, page } = d;
    d.end();
    // A form is then exactly one still wide, so no still cuts a word at its edge, and tall enough for both tables.
    const beside = { width: 1285, height: 1100 }; // the form alone, next to its sidebar
    const whole = { width: 1008, height: 1100 }; // the form and its sidebar, for a still with the page head
    await page.setViewportSize(beside);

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
    // Set the width of a table's columns, as a user drags them, so no name or heading is cut; 0 hides a column.
    const columns = (table, widths) =>
      page.evaluate(
        ([table, widths]) => {
          const { wrapper } = cur_frm.fields_dict[table].grid;
          for (const [name, width] of Object.entries(widths)) {
            const css = width ? { width, flex: `0 0 ${width}px` } : { display: "none" };
            wrapper.find(`.grid-static-col[data-fieldname="${name}"]`).css(css);
          }
        },
        [table, widths],
      );

    // The T-shirts are billed at 18% because their row has no item tax template.
    await open("sales-invoice", invoice);
    await columns("taxes", { charge_type: 130, account_head: 200, rate: 75, net_amount: 130, tax_amount: 110, total: 105 });
    await d.shot("wrong_amount", [field("items"), field("taxes")], {
      ring: [taxRow(1), taxRow(2)],
      top: 120,
      phone: {
        css: [
          d.only("items", "taxes"),
          d.columns("items", { item_code: 150, qty: 70, rate: 100 }),
          d.columns("taxes", { account_head: 168, rate: 70, tax_amount: 100 }),
        ].join("\n"),
      },
    });
    // A little wider than a still, so nothing of the form behind it shows at the edges.
    await page.addStyleTag({
      content: ".grid-row-open .form-in-grid{width:964px!important;max-width:none!important}",
    });
    await page.evaluate(() => cur_frm.fields_dict.items.grid.grid_rows[0].toggle_view(true));
    await d.wait(1200);
    const rowForm = visible(".form-in-grid");
    const inRow = (name) => rowForm.locator(`.frappe-control[data-fieldname="${name}"]`).first();
    await inRow("gst_treatment").scrollIntoViewIfNeeded();
    await d.wait(500);
    // The row's scroll bar puts its fields off centre, so the still takes its width from the row itself.
    const rowWidth = {
      boundingBox: async () => ({ ...(await inRow("rate").boundingBox()), x: (await rowForm.boundingBox()).x + 2, width: 960 }),
    };
    await d.shot("row", [inRow("rate"), rowWidth, inRow("gst_treatment")], { ring: inRow("item_tax_template") });

    // The template picked in the row, then freight above the GST rows, with both GST rows on its total.
    await open("sales-invoice", invoice);
    await page.evaluate(() => {
      const row = cur_frm.doc.items[0];
      return frappe.model.set_value(row.doctype, row.name, "item_tax_template", "GST 5% - RT");
    });
    await page.waitForFunction("cur_frm.doc.total_taxes_and_charges === 2000");
    await page.evaluate(async () => {
      const rows = cur_frm.doc.taxes.map(({ account_head, description, rate }) => ({ account_head, description, rate }));
      cur_frm.clear_table("taxes");
      cur_frm.add_child("taxes", {
        charge_type: "Actual",
        account_head: "Freight and Forwarding Charges - RT",
        description: "Freight and Forwarding Charges",
        tax_amount: 1000,
      });
      for (const row of rows) cur_frm.add_child("taxes", { ...row, charge_type: "On Previous Row Total", row_id: 1 });
      cur_frm.refresh_field("taxes");
      cur_frm.cscript.calculate_taxes_and_totals();
    });
    await page.waitForFunction("cur_frm.doc.grand_total === 43050");
    // The freight account and On Previous Row Total in full; the text names the ₹41,000 the GST is on, not the running total.
    await columns("taxes", { charge_type: 165, account_head: 270, rate: 80, net_amount: 130, tax_amount: 110, total: 0 });
    await d.wait(800);
    await d.shot("freight", field("taxes"), {
      ring: [taxRow(2), taxRow(3)],
      // The type and the freight account in full need a wider page, and the amounts would make it too wide to read.
      phone: { width: 500, css: d.columns("taxes", { charge_type: 165, account_head: 270 }) },
    });

    await open("item", "Event T-Shirt");
    await page.getByRole("tab", { name: "Tax", exact: true }).click();
    await d.wait(600);
    await columns("taxes", { minimum_net_rate: 155, maximum_net_rate: 155 });
    await d.shot("item_taxes", [field("is_ineligible_for_itc"), field("taxes")], {
      ring: text(cell("taxes", 1, "tax_category")),
      phone: { css: [d.only("is_ineligible_for_itc", "taxes"), d.columns("taxes", { item_tax_template: 160, tax_category: 125 })].join("\n") },
    });

    // This 5% template has no CGST or SGST account.
    await page.setViewportSize(whole);
    await open("item-tax-template", "GST 5% Apparel - RT");
    await d.shot("fetch_accounts", [visible(".page-head"), field("fetch_gst_accounts"), field("taxes")], {
      ring: field("fetch_gst_accounts").locator("button"),
      // The phone page puts the template's links above its fields, so they go with every field but the button and the table.
      phone: {
        css: [
          ".form-dashboard { display: none !important }",
          d.only("fetch_gst_accounts", "taxes"),
          d.columns("taxes", { tax_type: 220, tax_rate: 90 }),
        ].join("\n"),
      },
    });

    await open("document-naming-settings");
    await page.evaluate(() => cur_frm.set_value("transaction_type", "Sales Invoice"));
    await page.locator(".section-head", { hasText: "Setup Series for transactions" }).click();
    await d.wait(1200);
    // Down to the end of the series list and of the help next to it, so no line of text is cut.
    await d.shot("naming_series", [visible(".page-head"), field("naming_series_options"), field("help_html")]);
  },
};
