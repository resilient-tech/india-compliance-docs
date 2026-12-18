// Resilient Tech bills Harbourline Logistics in London £500 for annual support in February 2026, under its LUT:
// India Compliance adds no GST. At ₹120 to the pound, the books get ₹60,000. The stills of the other cases are in
// exports_and_sez_stills.mjs.
export default {
  world: "resilient",
  url: "/desk/sales-invoice/new",
  prepare: "exports_and_sez.february",
  async run(d, { date }) {
    const { field, cell, page } = d;
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const primary = () => page.locator(".page-actions .primary-action:visible");
    const currency = page
      .locator(".form-section:visible", { has: page.locator(".section-head", { hasText: "Currency and Price List" }) })
      .first();
    // The camera holds on both totals: the pounds the client pays and the rupees the books get.
    const totals = {
      boundingBox: async () => {
        const [a, b] = await Promise.all([field("grand_total").boundingBox(), field("base_grand_total").boundingBox()]);
        const x = Math.min(a.x, b.x);
        const y = Math.min(a.y, b.y);
        return { x, y, width: Math.max(a.x + a.width, b.x + b.width) - x, height: Math.max(a.y + a.height, b.y + b.height) - y };
      },
    };

    await page.waitForFunction(() => cur_frm?.doc?.company);
    // The toasts and the white veil of a save would cover the form, and a reader's site never shows the sandbox note.
    await page.addStyleTag({ content: "#alert-container,.es-toast-container,#freeze,.ic-sandbox-mode{display:none!important}" });
    await page.evaluate((date) => cur_frm.set_value({ set_posting_time: 1, posting_date: date, due_date: date }), date);

    await d.step("Bill a client in London £500");
    await d.focus(field("customer"), { zoom: 1.7 });
    await d.click(field("customer").locator("input"));
    await d.type("Harb");
    await d.pick("Harbourline Logistics");
    await page.waitForFunction(() => cur_frm.doc.place_of_supply === "96-Other Countries");

    await d.step("In GBP, at ₹120 to the pound");
    await d.click(currency.locator(".section-head"));
    await d.focus(field("currency"), { zoom: 1.7 });
    await d.click(field("currency").locator("input"));
    await d.replace("GBP");
    await d.pick("GBP");
    // ERPNext reads the rate from the Currency Exchange record of the day.
    await page.waitForFunction(() => cur_frm.doc.currency === "GBP" && cur_frm.doc.conversion_rate === 120);
    await d.hold(900);

    await d.step("Add £500 of annual support");
    await d.focus(field("items"), { zoom: 1.5 });
    await d.click(cell("items", 1, "item_code"));
    await d.type("Annual");
    await d.pick("Annual Support");
    // The price list starts after February 2026, so the rate is typed.
    await d.click(cell("items", 1, "rate"));
    await page.keyboard.press("ControlOrMeta+A");
    await d.type("500", 40);
    // Tab in the last cell would add an empty row.
    await page.evaluate(() => document.activeElement.blur());
    await page.waitForFunction(() => cur_frm.doc.net_total === 500 && cur_frm.doc.base_net_total === 60000);

    await d.step("Export under LUT: no GST is added");
    await d.focus(field("taxes"), { zoom: 1.5 });
    await d.move(field("taxes").locator(".grid-empty"));
    await d.hold(900);

    await d.step("Submit the invoice");
    await d.click(primary());
    await page.waitForFunction(() => !cur_frm.is_new() && !cur_frm.is_dirty());
    await d.wait(300);
    // The confirmation box would cover the form, so it is answered unseen.
    await page.addStyleTag({ content: ".modal,.modal-backdrop{opacity:0!important}" });
    await d.click(primary());
    await page.locator(".modal-dialog:visible .btn-modal-primary, .modal-dialog:visible .btn-primary").first().click();
    await page.waitForFunction(() => cur_frm.doc.docstatus === 1);
    await d.wait(300);

    await d.step("£500, or ₹60,000, with no GST");
    // focus scrolls only to a locator, and the two totals are not one.
    await d.scrollTo(field("grand_total"), 220);
    await d.focus(totals, { zoom: 1.5 });
    await d.hold(1500);

    await d.step(null);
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
    // The customer, the currency with its rate, and the item in pounds.
    await d.shot("items", [field("customer"), field("items")], {
      pad: 8,
      ring: [field("currency"), field("conversion_rate")],
      phone: {
        css: [d.only("customer", "currency", "conversion_rate", "items"), d.columns("items", { item_code: 140, qty: 80, rate: 100 })].join("\n"),
      },
    });
  },
};
