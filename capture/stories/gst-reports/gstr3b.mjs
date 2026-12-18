// Resilient Tech generates its November 2026 GSTR-3B: 2 sales fill 3.1(a), Cirrusfield's reverse charge 3.1(d) and 4(A)(2), Frappe's bill 4(A)(5).
export default {
  world: "resilient",
  url: "/desk/gstr-3b-report/new",
  prepare: "gstr3b_november",
  async run(d) {
    const { field, page } = d;
    const form = field("gstr3b_form");
    const row = (text) => form.locator("tr", { hasText: text }).first();

    // The new form defaults to last month; the world's bills are in November 2026.
    await page.evaluate(() => cur_frm.set_value({ year: "2026", month_or_quarter: "November" }));
    await d.wait(300);
    await d.step("Resilient Tech's GSTR-3B for November");
    await d.focus(page.locator(".form-layout .form-section:visible").first(), { zoom: 1.4 });
    await d.hold(1800);

    await d.step("Generate: the form fills from the books");
    await d.click(page.locator(".page-actions .primary-action:visible"));
    await page.waitForFunction(() => !cur_frm.is_new() && cur_frm.doc.json_output);
    await form.locator("table").first().waitFor();
    await d.wait(800);

    await d.step("3.1(a): ₹1,60,000 of sales, GST ₹28,800");
    await d.focus(row("Outward taxable supplies(other than"), { zoom: 1.6 });
    await d.hold(2200);

    await d.step("3.1(d): Cirrusfield's reverse charge");
    await d.focus(row("Inward Supplies(liable to reverse charge)"), { zoom: 1.6 });
    await d.hold(2200);

    await d.step("4(A): ₹8,100 import, ₹4,500 from Frappe");
    await d.focus(form.locator("table", { hasText: "ITC Available" }), { zoom: 1.3 });
    await d.hold(2000);

    await d.step("4(C): net ITC of ₹12,600");
    await d.focus(row("Net ITC Available"), { zoom: 1.6 });
    await d.hold(1800);

    await d.step("Download it as JSON, Excel or PDF");
    await d.click(page.locator('.inner-group-button[data-label="Download"] button').first());
    const menu = page.locator("[role=menu]", { hasText: "Excel" }).first();
    await menu.waitFor();
    await d.zoom(menu, 1.6);
    await d.hold(2200);

    await d.step(null);
    await d.hold(500);
    d.end();
    await page.keyboard.press("Escape");

    // Where each table 4 figure comes from.
    await page.goto(page.url().replace(/\/desk\/.*/, "/desk/query-report/GSTR-3B Details"));
    await d.ready();
    // The report also defaults to last month.
    await page.evaluate(() => frappe.query_report.set_filter_value({ year: "2026", month_or_quarter: "November" }));
    await d.wait(1500);
    await page.locator(".dt-row-0").first().waitFor();
    await d.wait(800);
    // Cess is removed, as from its column menu, so every other heading and value reads in full, with room for the ring.
    await page.evaluate(() => {
      const widths = {
        voucher_type: 130, voucher_no: 135, posting_date: 120, igst_amount: 125,
        cgst_amount: 108, sgst_amount: 118, invoice_sub_category: 140,
      };
      frappe.query_report.columns.forEach((c) => {
        c.hidden = c.fieldname === "cess_amount";
        c.width = widths[c.fieldname] ?? c.width;
      });
      frappe.query_report.render_datatable();
    });
    await d.wait(500);
    const header = (col) => page.locator(`.dt-cell--header.dt-cell--col-${col}`).first();
    // A total without its vertical padding, so the ring runs along the row's borders and clears the bill above.
    const total = (col) => ({
      boundingBox: async () => {
        const b = await page.locator(`.dt-footer .dt-cell--col-${col}`).first().boundingBox();
        return { ...b, y: b.y + 6, height: b.height - 12 };
      },
    });
    // A tighter pad keeps the filter above out of the crop.
    // The bills here carry IGST alone, so the phone still keeps the bill, its IGST and its category.
    await d.shot("details", [header(0), header(7), total(7)], {
      pad: 8,
      ring: [total(1), total(7)],
      phone: { width: 440, css: d.reportColumns({ 2: 155, 4: 105, 7: 150 }), targets: [header(2), header(7), total(7)], ring: [total(2), total(7)] },
    });
  },
};
