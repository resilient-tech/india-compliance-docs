// Resilient Tech generates its November 2026 GSTR-3B: 2 sales fill 3.1(a), Cirrusfield's reverse charge 3.1(d) and 4(A)(2), Frappe's bill 4(A)(5).
export default {
  world: "resilient",
  url: "/desk/gstr-3b-report/new",
  prepare: "gstr3b_november",
  async run(d, bills) {
    const { field, page } = d;
    const form = field("gstr3b_form");
    const row = (text) => form.locator("tr", { hasText: text }).first();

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

    await d.step("4(A): ₹7,200 import, ₹4,500 from Frappe");
    await d.focus(form.locator("table", { hasText: "ITC Available" }), { zoom: 1.3 });
    await d.hold(2000);

    await d.step("4(C): net ITC of ₹11,700");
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
    await page.locator(".dt-row-0").first().waitFor();
    await d.wait(800);
    // Wide enough that every voucher and heading reads in full, narrow enough for one still.
    await page.evaluate(() => {
      const widths = {
        voucher_type: 125, voucher_no: 150, posting_date: 100, igst_amount: 115,
        cgst_amount: 95, sgst_amount: 102, cess_amount: 75, invoice_sub_category: 150,
      };
      frappe.query_report.columns.forEach((c) => (c.width = widths[c.fieldname] ?? c.width));
      frappe.query_report.render_datatable();
    });
    await d.wait(500);
    const header = (i) => page.locator(`.dt-cell--header.dt-cell--col-${i}`).first();
    const total = page.locator(".dt-footer .dt-cell--col-4").first();
    await d.shot("details", [header(0), d.field("month_or_quarter"), header(8), total], { ring: total });

    // Anand's bill waits for its supplier's quarterly return.
    await page.goto(page.url().replace(/\/desk\/.*/, `/desk/purchase-invoice/${bills.deferred}`));
    await d.ready();
    await page.evaluate(() => cur_frm.scroll_to_field("itc_claim_period"));
    await d.wait(800);
    await d.shot("deferred", [field("itc_classification"), field("itc_claim_period")], {
      ring: field("itc_claim_period"),
    });
  },
};
