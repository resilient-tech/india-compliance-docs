// Stills for tds_configuration.md: one per step or case, on the same August 2026 bills as the video.
export default {
  world: "resilient",
  url: "/desk/tax-withholding-category",
  prepare: "tds.after_threshold",
  async run(d, [firstBill, secondBill]) {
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

    await open("tax-withholding-category", "Payment to Contractors (Individual / HUF) - Individual");
    // Its last line would show half cut under the title.
    await page.addStyleTag({ content: "[data-fieldname=disable_transaction_threshold] .help-box{visibility:hidden}" });
    await d.shot("category", [field("entity_type").locator(".select-icon"), field("tds_section"), field("rates"), title], { ring: firstRow("rates") });
    // Without the title: the rates above it are already in the category still.
    const heading = page.locator(".section-head:visible", { hasText: "Account Details" });
    await d.shot("account", [field("accounts"), heading], { ring: firstRow("accounts"), pad: 12 });

    await open("supplier", "Chirag Chauhan");
    await page.getByRole("tab", { name: "Tax", exact: true }).click();
    await d.wait(600);
    await d.shot("supplier", [field("gst_category"), field("tax_withholding_category"), title], { ring: field("tax_withholding_category") });

    await open("purchase-invoice", firstBill);
    await d.shot("tick", [field("supplier"), field("apply_tds"), title], { ring: field("apply_tds") });
    await resize(1000);
    await d.shot("below_threshold", [field("items"), field("grand_total"), title], { ring: field("grand_total") });
    await resize(720);

    await open("purchase-invoice", secondBill);
    await resize(1000);
    await d.shot("over_threshold", [field("items"), field("taxes"), title], { ring: firstRow("taxes") });
    await resize(720);
    await page.evaluate(() => cur_frm.fields_dict.section_tax_withholding_entry.collapse(false));
    await d.wait(600);
    await d.shot("entries", [field("tax_withholding_entries"), title], {
      ring: field("tax_withholding_entries").locator(".grid-body .grid-row").nth(1),
    });

    // Scrolled right, as a reader would, to the bill and its TDS: all the columns don't fit a 960 px still.
    const report = async (name, widths) => {
      const query = "from_date=2026-08-01&to_date=2026-08-31&party_type=Supplier&party=Chirag%20Chauhan";
      await page.goto(new URL(`/desk/query-report/${encodeURIComponent(name)}?${query}`, page.url()).href);
      await d.ready();
      await page.locator(".dt-row-0").first().waitFor();
      const [first, last] = await page.evaluate((widths) => {
        const { query_report } = frappe;
        query_report.columns.forEach((c) => (c.width = widths[c.fieldname] ?? c.width));
        query_report.render_datatable();
        const at = (fieldname) => query_report.columns.findIndex((c) => c.fieldname === fieldname) + 1;
        return [at("party"), at("tax_amount")];
      }, widths);
      await d.wait(800);
      const header = page.locator(`.dt-cell--header.dt-cell--col-${first}`).first();
      await page.evaluate((first) => {
        const at = (i) => document.querySelector(`.dt-cell--header.dt-cell--col-${i}`).getBoundingClientRect();
        document.querySelector(".dt-scrollable").scrollLeft = at(first).left - at(0).right;
      }, first);
      await d.wait(600);
      // Off the filters: a hovered one shows a tooltip.
      await page.mouse.move(640, 700);
      await d.wait(400);
      return { header, total: page.locator(`.dt-footer .dt-cell--col-${last}`).first() };
    };
    const details = await report("Tax Withholding Details-India", {
      party: 140, party_entity_type: 95, supplier_invoice_no: 165, supplier_invoice_date: 160, rate: 105, total_amount: 135, tax_amount: 110,
    });
    await d.shot("details", [details.header, details.total, title], { ring: details.total });
    const summary = await report("TDS Computation Summary-India", {
      party: 130, party_name: 130, party_entity_type: 110, tax_withholding_category: 200, rate: 105, total_amount: 160, tax_amount: 110,
    });
    await d.shot("summary", [summary.header, summary.total, field("from_date")], { ring: summary.total });
  },
};
