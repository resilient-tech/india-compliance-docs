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
    // Every column of the summary in one still, the cess included, as a user drags the section column narrower.
    await page.addStyleTag({ content: d.reportColumns({ 0: 150, 1: 110, 2: 140, 3: 115, 4: 110, 5: 110, 6: 90 }) });
    await d.wait(800);
    // On a phone the section table keeps the section, its documents and their value, and the filters keep the GSTIN, the return and the months.
    await d.shot("summary", [page.locator(".page-head:visible").first(), field("summary_html")], {
      pad: 12,
      phone: {
        targets: [field("company_gstin"), field("summary_html")],
        css: [d.only("company_gstin", "gst_return", "from_date", "to_date", "summary_html"), d.reportColumns({ 0: 90, 1: 100, 2: 140 })].join("\n"),
      },
    });

    // A still is wider than a dialog: a backdrop in the page colour keeps the cut words of the page out of it.
    await page.addStyleTag({ content: ".modal-backdrop.show { opacity: 1 !important; background: var(--bg-color) !important; }" });

    // --- Still: the Sync dialog, opened and closed without a download ---
    const dialog = (title) => page.locator(".modal-dialog:visible .modal-content", { has: page.locator(".modal-title", { hasText: title }) }).first();
    await page.locator(".page-actions button:visible", { hasText: "Sync" }).first().click();
    await dialog("Sync from GST Portal").waitFor();
    await d.wait(800);
    await d.shot("sync", [dialog("Sync from GST Portal")], { pad: 0 });
    await page.evaluate(() => cur_dialog.hide());
    await d.wait(600);

    // --- Still: the One file choice, which shows for more than 1 month. August is not synced, so the export warns first ---
    await page.evaluate(() => cur_frm.set_value("from_date", "2026-08-01"));
    await d.ready();
    await exportButton.click();
    await dialog("Export to Excel").waitFor({ timeout: 20000 });
    await d.wait(800);
    await d.shot("split", [dialog("Export to Excel")], { pad: 0 });
  },
};
