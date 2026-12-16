// Resilient Tech prepares its October 2026 GSTR-1 from books: check the totals, an invoice list, then the JSON to file.
export default {
  world: "resilient",
  url: "/desk/gstr-1",
  prepare: "gstr1_october",
  async run(d, data) {
    const { field, page } = d;
    const visible = (selector, text) => page.locator(`${selector}:visible`, text ? { hasText: text } : {}).first();
    const primary = () => visible(".page-actions .primary-action");
    const tabButton = (label) => visible(`.gst-return-tabs button[data-label="${encodeURIComponent(label)}"]`);
    const books = () => visible(".gst-return-tabs .tab-pane.active .data-table");

    await page.waitForFunction("cur_frm?.__setup_complete && cur_frm.doc.company_gstin");
    await d.step("Generate October's GSTR-1 from your books");
    await d.hold(300);
    await d.focus(field("month_or_quarter"), { zoom: 1.6 });
    await d.move(field("month_or_quarter").locator("select"));
    // The form defaults to this year; the world's sales are in data.year.
    await page.evaluate((y) => cur_frm.set_value("year", y), data.year);
    await field("month_or_quarter").locator("select").selectOption(data.month);
    await page.waitForFunction("cur_frm.doc.filing_preference === 'Monthly'");
    await d.hold(400);
    await d.click(primary());
    await visible(".gst-ledger-difference").waitFor();
    await books().waitFor();
    await d.wait(400);

    await d.step("Ledgers: IGST ₹14,400, CGST and SGST ₹9,000");
    await d.focus(visible(".gst-ledger-difference"), { zoom: 1.5 });
    await d.hold(2000);

    await d.step("Total liability matches the ledgers");
    await d.focus(books(), { zoom: 1.3 });
    await d.move(visible(".gst-return-tabs .dt-cell__content", "Total Liability"));
    await d.hold(1800);

    await d.step("2 B2B invoices, to Karnataka and Gujarat");
    await d.click(visible("a.description", "B2B Regular"));
    await visible(".gst-return-tabs .dt-cell__content", data.karnataka).waitFor();
    await d.focus(books(), { zoom: 1.3 });
    await d.hold(2000);

    await d.step("The File tab holds what you'll file");
    await d.click(visible(".tab-back-button"));
    await d.click(visible('.gst-return-tabs [data-fieldname="filed_tab"]'));
    await visible(".tab-title-text", "Summary of Draft GSTR-1").waitFor();
    await d.focus(visible(".gst-return-tabs .tab-pane.active"), { zoom: 1.3 });
    await d.hold(1500);

    await d.step("Download the JSON for the GST Portal");
    await d.click(tabButton("Download JSON"));
    await visible(".modal-dialog .modal-title", "Download JSON").waitFor();
    await d.wait(500);
    await d.focus(visible(".modal-dialog"), { zoom: 1.4 });
    await d.move(visible(".modal-dialog .btn-modal-primary"));
    await d.hold(1800);

    await d.step(null);
    await d.hold(500);
    d.end();
    await page.keyboard.press("Escape");

    // Filing needs the GSTR-1 API, which sandbox refuses: mark the return Ready to File, as Proceed to File
    // would, and show the buttons a production site shows. Nothing reaches the portal.
    await page.evaluate((log) => frappe.db.set_value("GST Return Log", log, "filing_status", "Ready to File"), data.log);
    await page.evaluate(() => Object.assign(gst_settings, { sandbox_mode: 0, enable_gstr_1_api: 1 }));
    await page.evaluate(() => cur_frm.gstr1.gstr1_action.generate_gstr1_data());
    await page.waitForFunction("cur_frm.gstr1.status === 'Ready to File'");
    await page.evaluate(() => cur_frm.refresh());
    await primary().filter({ hasText: "File" }).click();
    await visible('.modal-dialog [data-fieldname="liability_breakup_html"] table').waitFor();
    await d.wait(600);
    await d.shot("file", visible(".modal-dialog .modal-content"), {
      ring: visible('.modal-dialog [data-fieldname="liability_breakup_html"] table'),
    });

    await page.keyboard.press("Escape");
    await page.evaluate((log) => frappe.db.set_value("GST Return Log", log, "filing_status", "Not Filed"), data.log);
  },
};
