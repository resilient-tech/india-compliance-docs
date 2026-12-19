// Stills for the GSTR-3B and ITC claim period pages from Resilient Tech's November 2026; gstr3b.mjs holds the video.
export default {
  world: "resilient",
  url: "/desk/gstr-3b-report/new",
  prepare: "gstr3b_november",
  async run(d, bills) {
    d.end();
    const { field, page } = d;
    // The form is then exactly one still wide, so no still cuts a word at its edge, and tall enough to hold Table 4.
    await page.setViewportSize({ width: 1008, height: 1100 });
    const visible = (selector, text) => page.locator(`${selector}:visible`, text ? { hasText: text } : {}).first();
    const head = visible(".page-head");
    const fields = visible(".form-layout .form-section");
    // A saved form has a sidebar on the right; without it, as after Menu > Toggle Sidebar, the form takes the full width.
    const hideSidebar = () => page.evaluate(() => cur_frm.sidebar.sidebar.parent().hide());
    // A table row without its vertical padding, so the ring runs along the row's borders and clears the rows next to it.
    const text = (row) => ({
      boundingBox: async () => {
        const b = await row.boundingBox();
        return { ...b, y: b.y + 6, height: b.height - 12 };
      },
    });

    // The new form defaults to last month; the world's bills are in November 2026.
    await page.evaluate(() => cur_frm.set_value({ year: "2026", month_or_quarter: "November" }));
    await d.wait(500);
    await d.shot("new", [head, fields], { pad: 8, ring: field("month_or_quarter") });

    await visible(".page-actions .primary-action").click();
    await page.waitForFunction(() => !cur_frm.is_new() && cur_frm.doc.json_output);
    const form = field("gstr3b_form");
    await form.locator("table").first().waitFor();
    await hideSidebar();
    await d.wait(1000);
    // The "Saved" toast would sit over the tables. Each heading of the form on 1 line, such as Integrated Tax.
    await page.addStyleTag({ content: '#alert-container{display:none!important} [data-fieldname="gstr3b_form"] th{white-space:nowrap}' });

    // Without the arrows and the doctype before the name, the header holds the whole name of the report.
    const fitName = await page.addStyleTag({ content: ".page-head .page-icon-group, .page-head .es-breadcrumbs li:not(:last-child), .page-head .es-breadcrumbs li::before { display: none !important }" });
    const download = visible(".page-actions button", "Download");
    await download.click();
    const menu = visible("[role=menu]", "Excel");
    await menu.waitFor();
    // A narrow page moves the Download button into a menu, so the phone still cuts the open menu out of this page.
    await d.shot("download", [head, menu, fields], {
      pad: 8,
      phone: { crop: true, targets: [download, menu], css: d.alone('.page-actions .inner-group-button[data-label="Download"]', "[role=menu]") },
    });
    await download.click();
    await menu.waitFor({ state: "hidden" });
    await fitName.evaluate((style) => style.remove());

    const row = (label) => form.locator("tr", { hasText: label }).first();
    // The text names the taxable values, so the phone still leaves out the tax columns.
    await d.shot("generated", [form.locator(".gstr3b-report > div").first(), form.locator("table").first()], {
      phone: { css: '[data-fieldname="gstr3b_form"] :is(td, th):nth-child(n + 3) { display: none }' },
    });
    // A tighter pad keeps the row below out of the crop.
    await d.shot("import", [form.locator("h5", { hasText: "Eligible ITC" }).first(), row("Net ITC Available")], {
      pad: 12,
      ring: text(row("Import of services")),
      // These rows carry IGST alone, so the phone still leaves out the other tax columns.
      phone: { css: '[data-fieldname="gstr3b_form"] :is(td, th):nth-child(n + 3) { display: none }' },
    });

    // A shorter page scrolls the closed sections above GST Details out of the still.
    await page.setViewportSize({ width: 1008, height: 720 });
    const bill = async (shot, name) => {
      await page.goto(page.url().replace(/\/desk\/.*/, `/desk/purchase-invoice/${name}`));
      await d.ready();
      await hideSidebar();
      // Opens the More Info tab without focus, so the field has no blue ring of its own; its highlight goes after 2 s.
      await page.evaluate(() => cur_frm.scroll_to_field("itc_claim_period", false));
      await d.wait(2500);
      await d.shot(shot, [field("itc_classification"), head, field("itc_claim_period")], {
        ring: field("itc_claim_period"),
      });
    };
    await bill("claim_period", bills.frappe);
    await bill("deferred", bills.deferred);
  },
};
