// Still for "Export or sell to an SEZ unit": Aarav Textiles' export of cotton poplin to Dubai, with the port code and the
// shipping bill on the More Info tab. Stills only.
export default {
  world: "aarav",
  url: "/desk",
  prepare: "exports_and_sez.goods",
  async run(d, { draft }) {
    const { page } = d;
    d.end();
    // The form is then exactly one still wide, so no still cuts a word at its edge.
    await page.setViewportSize({ width: 1008, height: 1100 });
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();

    await page.goto(new URL(`/desk/sales-invoice/${draft}`, page.url()).href);
    await d.ready();
    await page.waitForFunction((name) => window.cur_frm?.doc?.name === name, draft);
    await page.addStyleTag({ content: "#alert-container,.tooltip{display:none!important}" });
    await page.evaluate(() => cur_frm.sidebar.sidebar.parent().hide());
    // Opens the More Info tab without focus; the highlight goes after 2 s.
    await page.evaluate(() => cur_frm.scroll_to_field("port_code", false));
    await d.wait(2500);
    const gst = page.locator(".form-section:visible", { has: page.locator('[data-fieldname="port_code"]') }).first();
    await d.shot("shipping_bill", gst, { pad: 8, ring: [field("port_code"), field("shipping_bill_date")] });
  },
};
