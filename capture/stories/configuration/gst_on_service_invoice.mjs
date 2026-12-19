// Resilient Tech (Vadodara) bills a Mysuru client for ERPNext implementation; IC picks IGST 18%.
export default {
  world: "resilient",
  url: "/desk/sales-invoice/new",
  prepare: null,
  async run(d) {
    const { field, cell, page } = d;
    const tab = (name) => page.getByRole("tab", { name, exact: true });

    await d.step("Resilient Tech bills a client in Mysuru");
    await d.hold(1100);
    await d.focus(field("customer"), { zoom: 1.7 });
    await d.click(field("customer").locator("input"));
    await d.type("Malnad");
    await d.pick("Malnad Silkweave");

    await d.step("Place of supply fills in: 29-Karnataka");
    await d.click(tab("Address & Contact"));
    await d.focus(field("place_of_supply"), { zoom: 1.6 });
    await d.move(field("place_of_supply").locator("input"));
    await d.hold(2000);
    await d.click(tab("Details"));

    await d.step("Add ₹1,00,000 of ERPNext implementation");
    await d.focus(field("items"), { zoom: 1.5 });
    await d.click(cell("items", 1, "item_code"));
    await d.type("ERPNext Imp");
    await d.pick("ERPNext Implementation");
    await page.waitForFunction("cur_frm.doc.total_taxes_and_charges > 1000");
    await d.hold(800);

    await d.step("Buyer is in Karnataka, so IGST 18% applies");
    await d.focus(field("taxes"), { zoom: 1.6 });
    await d.move(cell("taxes", 1, "rate"));
    await d.hold(3000);

    await d.step(null);
    await d.hold(700);
    d.end();

    // The ring runs along the row's borders, so it clears the text of the header.
    const gstRow = field("taxes").locator('.grid-row[data-idx="1"]').first();
    const inRow = {
      boundingBox: async () => {
        const b = await gstRow.boundingBox();
        return { ...b, y: b.y + 6, height: b.height - 12 };
      },
    };
    // Wide enough for the whole account name and every heading, as a user drags the columns.
    await page.evaluate(() => {
      const widths = { charge_type: 130, account_head: 185, rate: 80, net_amount: 135, tax_amount: 115, total: 115 };
      for (const [name, width] of Object.entries(widths)) {
        cur_frm.fields_dict.taxes.grid.wrapper.find(`.grid-static-col[data-fieldname="${name}"]`).css({ width, flex: `0 0 ${width}px` });
      }
    });
    // The small pad leaves out the row of fields above the template.
    await d.shot(
      "taxes",
      [
        field("taxes_and_charges"),
        field("taxes"),
        field("total_taxes_and_charges"),
      ],
      {
        pad: 8,
        ring: inRow,
        phone: { css: [d.only("taxes_and_charges", "taxes", "total_taxes_and_charges"), d.columns("taxes", { account_head: 168, rate: 70, tax_amount: 100 })].join("\n") },
      },
    );
    await tab("Address & Contact").click();
    await d.shot(
      "customer",
      [field("customer_address"), field("territory"), field("place_of_supply")],
      { ring: field("place_of_supply") },
    );

    // India Compliance works out the GST of each item on save, so save a draft for this still, then delete it.
    await page.evaluate(() => cur_frm.set_value({ set_posting_time: 1, posting_date: "2026-12-10", due_date: "2026-12-31" }));
    await page.evaluate(() => cur_frm.save());
    try {
      await tab("Details").click();
      // The form of a row scrolls in itself, so make the page tall enough for all of it. The page colour behind it, so no word is cut.
      await page.setViewportSize({ width: 1008, height: 2600 });
      await page.addStyleTag({
        content: "#alert-container{display:none!important} #freeze{opacity:1!important;background:var(--bg-color)!important}",
      });
      await page.evaluate(() => {
        cur_frm.fields_dict.items.grid.grid_rows[0].toggle_view(true);
        cur_frm.cur_grid.grid_form.fields_dict.gst_details_section.collapse(false);
      });
      await d.wait(1000);
      const gst = page.locator(".form-in-grid:visible .form-section", { has: page.locator('[data-fieldname="igst_rate"]') });
      // The row form is taller when its columns stack.
      await d.shot("item", gst.first(), { pad: 0, phone: { height: 5000 } });
    } finally {
      await page.evaluate(() => frappe.xcall("frappe.client.delete", { doctype: cur_frm.doctype, name: cur_frm.docname }));
    }
  },
};
