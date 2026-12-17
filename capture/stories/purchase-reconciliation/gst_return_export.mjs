// Resilient Tech exports its GSTR-2B of September 2026 to Excel, for its auditor.
// The demo bench has no worker, so the export stops at its "Generating" message. Still: the summary of the month.
const hide = ".ic-sandbox-mode, .tooltip { display: none !important }";

export default {
  world: "resilient",
  url: "/desk/gst-return-export",
  prepare: "gst_return_export.documents",
  async run(d, data) {
    const { page, field } = d;
    await page.addStyleTag({ content: hide });
    await page.waitForFunction(() => cur_frm?.doctype === "GST Return Export");
    await d.ready();

    await d.step("Select the GSTIN, GSTR-2B and the month");
    await d.focus(field("company_gstin"), { zoom: 1.5 });
    await d.move(field("company_gstin").locator("input"));
    await page.evaluate((gstin) => cur_frm.set_value("company_gstin", gstin), data.gstin);
    await d.wait(400);
    await d.move(field("gst_return").locator("select"));
    await page.evaluate(() => cur_frm.set_value("gst_return", "GSTR-2B"));
    await d.move(field("from_date").locator("input"));
    // The month pickers take the first day of the month.
    await page.evaluate((month) => cur_frm.set_value({ from_date: month, to_date: month }), data.month);
    await d.ready();
    await d.hold(800);

    await d.step("The summary of September's 2B");
    await d.focus(field("summary_html"), { zoom: 1.3 });
    await d.hold(2500);

    await d.step("Click Export to Excel");
    const exportButton = page.locator(".page-actions button:visible", { hasText: "Export to Excel" }).first();
    await d.focus(exportButton, { zoom: 1.6 });
    await d.click(exportButton);
    await d.hold(2200);
    await d.step(null);
    await d.hold(500);
    d.end();

    // --- Still: the month's summary ---
    await page.setViewportSize({ width: 1008, height: 1100 });
    await d.wait(800);
    await d.shot("summary", [page.locator(".page-head:visible").first(), field("summary_html")], { pad: 12 });
  },
};
