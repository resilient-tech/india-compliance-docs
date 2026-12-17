// Resilient Tech bills Harbourline Logistics in London ₹60,000 for annual support in February 2026, under its LUT:
// India Compliance adds no GST. The stills of the other cases are in exports_and_sez_stills.mjs.
export default {
  world: "resilient",
  url: "/desk/sales-invoice/new",
  prepare: "exports_and_sez.february",
  async run(d, { date }) {
    const { field, cell, page } = d;
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const primary = () => page.locator(".page-actions .primary-action:visible");

    await page.waitForFunction(() => cur_frm?.doc?.company);
    // The toasts would cover the totals, and a reader's site never shows the sandbox note.
    await page.addStyleTag({ content: "#alert-container,.ic-sandbox-mode{display:none!important}" });
    await page.evaluate((date) => cur_frm.set_value({ set_posting_time: 1, posting_date: date, due_date: date }), date);

    await d.step("Bill a client in London ₹60,000");
    await d.hold(300);
    await d.focus(field("customer"), { zoom: 1.7 });
    await d.click(field("customer").locator("input"));
    await d.type("Harbour");
    await d.pick("Harbourline Logistics");
    await page.waitForFunction(() => cur_frm.doc.place_of_supply === "96-Other Countries");

    await d.step("Place of supply: 96-Other Countries");
    await d.click(tab("Address & Contact"));
    await d.focus(field("place_of_supply"), { zoom: 1.6 });
    await d.move(field("place_of_supply").locator("input"));
    await d.hold(1100);
    await d.click(tab("Details"));

    await d.step("Add ₹60,000 of annual support");
    await d.focus(field("items"), { zoom: 1.5 });
    await d.click(cell("items", 1, "item_code"));
    await d.type("Annual Sup");
    await d.pick("Annual Support");
    // The price list starts after February 2026, so the rate is typed.
    await d.click(cell("items", 1, "rate"));
    await page.keyboard.press("ControlOrMeta+A");
    await d.type("60000", 40);
    // Tab in the last cell would add an empty row.
    await page.evaluate(() => document.activeElement.blur());
    await page.waitForFunction(() => cur_frm.doc.net_total === 60000);
    await d.hold(500);

    await d.step("Export under LUT: no GST is added");
    await d.focus(field("taxes"), { zoom: 1.5 });
    await d.move(field("taxes_and_charges").locator("input"));
    await d.hold(1300);

    await d.step("Submit the invoice");
    await d.click(primary());
    await page.waitForFunction(() => !cur_frm.is_new() && !cur_frm.is_dirty());
    await d.wait(300);
    await d.click(primary());
    await d.click(page.locator(".modal-dialog:visible .btn-modal-primary, .modal-dialog:visible .btn-primary").first());
    await page.waitForFunction(() => cur_frm.doc.docstatus === 1);
    await d.wait(300);

    await d.step("₹60,000 in total, with no GST");
    await d.focus(field("grand_total"), { zoom: 1.5 });
    await d.hold(1100);

    await d.step(null);
    await d.hold(300);
    d.end();

    // The form is then exactly one still wide, so no still cuts a word at its edge, and tall enough never to scroll.
    await page.setViewportSize({ width: 1008, height: 1400 });
    await page.evaluate(() => cur_frm.sidebar.sidebar.parent().hide());
    await page.evaluate(() => {
      (document.querySelector(".main-section") || document.scrollingElement).scrollTop = 0;
    });
    await d.wait(800);

    await tab("Address & Contact").click();
    await d.wait(600);
    // Both columns, so the still is centred on the form and leaves out the desk sidebar.
    await d.shot("customer", [field("customer_address"), field("territory"), field("place_of_supply")], {
      ring: [field("gst_category"), field("place_of_supply")],
    });

    await tab("Details").click();
    await d.wait(600);
    await d.shot("items", [field("customer"), field("is_export_with_gst"), field("items")], {
      pad: 8,
      ring: field("is_export_with_gst"),
    });
  },
};
