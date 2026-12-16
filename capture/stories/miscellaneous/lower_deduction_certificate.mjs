// Stills for lower_deduction_certificate.md: Chirag's certificate, then the bill inside its limit and the one that uses it up.
export default {
  world: "resilient",
  url: "/desk/lower-deduction-certificate/LDC-2627-0081",
  prepare: "tds.with_certificate",
  async run(d, [, , insideLimit, overLimit]) {
    d.end();
    const { field, page } = d;
    const open = async (doctype, name) => {
      await page.goto(new URL(`/desk/${doctype}/${encodeURIComponent(name)}`, page.url()).href);
      await page.waitForFunction((name) => window.cur_frm?.doc?.name === name, name);
      await d.ready();
    };
    const resize = async (height) => {
      await page.setViewportSize({ width: 1280, height });
      await d.wait(600);
    };
    // The sticky title names the supplier on every scroll position.
    const title = page.locator(".page-head:visible .navbar-breadcrumbs ol").first();
    const firstRow = (table) => field(table).locator(".grid-body .grid-row").first();

    await d.shot("record", [title, field("tax_withholding_category"), field("certificate_limit")], {
      ring: [field("rate"), field("certificate_limit")],
    });

    await open("purchase-invoice", insideLimit);
    await resize(1000);
    await d.shot("inside_limit", [field("items"), field("taxes"), title], { ring: firstRow("taxes") });
    await resize(720);

    await open("purchase-invoice", overLimit);
    await resize(1000);
    await d.shot("over_limit", [field("items"), field("taxes"), title], { ring: firstRow("taxes") });
    await resize(720);
    await page.evaluate(() => cur_frm.fields_dict.section_tax_withholding_entry.collapse(false));
    await d.wait(600);
    const entries = field("tax_withholding_entries").locator(".grid-body .grid-row");
    await d.shot("split", [field("tax_withholding_entries"), title], { ring: [entries.nth(0), entries.nth(1)] });
  },
};
