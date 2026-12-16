// Resilient Tech sells scanners that ship from Singapore to London; ticking Out of Scope of GST takes the IGST off.
export default {
  world: "resilient",
  url: "/desk/sales-invoice/SINV-26-00512", // OOS_SALE in the world file
  prepare: "out_of_scope_drafts",
  async run(d) {
    const { field, page } = d;
    const tick = field("is_out_of_scope_of_gst");

    // Low in the frame: the total below the table keeps the old tax until the save.
    const showTaxes = async () => {
      await d.scrollTo(field("taxes_and_charges"), 465);
      await d.zoom(field("taxes"), 1.4);
    };

    await d.step("This sale to London carries IGST");
    await d.hold(1500);
    await showTaxes();
    await d.hold(2000);

    await d.step("Tick Out of Scope of GST");
    await d.scrollTo(tick, 300);
    await d.focus(tick, { zoom: 1.7 });
    await d.click(tick.locator("input.input-with-feedback"));
    await page.waitForFunction("!cur_frm.doc.taxes.length && !cur_frm.doc.taxes_and_charges");
    await d.hold(1000);

    await d.step("India Compliance removes the GST");
    await showTaxes();
    await d.hold();

    await d.step("Save: the reason shows below the tick box");
    await d.scrollTo(tick, 300);
    await d.click(page.locator(".page-head:visible .primary-action"));
    await page.waitForFunction("!cur_frm.is_dirty() && cur_frm.doc.out_of_scope_reason");
    await page.waitForFunction("!cur_frm.doc.total_taxes_and_charges && cur_frm.doc.grand_total === 25000");
    await d.focus(tick, { zoom: 1.8 });
    await d.move(tick.locator(".help-box"));
    await d.hold(3000);

    await d.step(null);
    await d.hold(700);
    d.end();

    await page.goto(new URL("/desk/purchase-invoice/PINV-26-00512", page.url()).href);
    await d.ready();
    await d.shot("purchase", [field("supplier"), field("due_date"), field("is_out_of_scope_of_gst")], {
      ring: field("is_out_of_scope_of_gst"),
    });
  },
};
