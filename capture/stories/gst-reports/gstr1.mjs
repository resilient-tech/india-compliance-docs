// Resilient Tech prepares its October 2026 GSTR-1 from books: check the totals, upload, then file with an OTP.
// Sandbox refuses the Returns API, so the browser answers the portal's calls from the world: gstr1_october_portal.
export default {
  world: "resilient",
  url: "/desk/gstr-1",
  prepare: "gstr1_october_portal",
  async run(d, data) {
    const { field, page } = d;
    const visible = (selector, text) => page.locator(`${selector}:visible`, text ? { hasText: text } : {}).first();
    const primary = () => visible(".page-actions .primary-action");
    const books = () => visible(".gst-return-tabs .tab-pane.active .data-table");

    await page.waitForFunction("cur_frm?.__setup_complete && cur_frm.doc.company_gstin");
    // Show the buttons a production site shows, and answer for the portal; nothing reaches it.
    const { company_gstin } = await page.evaluate(() => cur_frm.doc);
    const portal = { company_gstin, month_or_quarter: data.month, year: String(data.year), status_cd: "P" };
    const answers = {
      generate_gstr1: data.unfiled,
      upload_gstr1: null,
      upload: portal,
      proceed_to_file_gstr1: null,
      proceed_to_file: { ...portal, filing_status: "Ready to File" },
    };
    await page.route(/run_doc_method|perform_gstr1_action|check_action_status|generate_evc_otp/, (route) => {
      const body = route.request().postDataJSON();
      const call = body.action ?? body.method;
      if (call === "get_amendment_data") return route.continue();
      if (!(call in answers)) return route.abort();
      return route.fulfill({ json: { message: answers[call] } });
    });
    await page.evaluate(() => {
      Object.assign(gst_settings, { sandbox_mode: 0, enable_gstr_1_api: 1 });
      cur_frm.set_df_property("filing_preference", "read_only", 1);
    });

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

    // App bug: Proceed to File empties the File tab's table until the next Generate. Keep its rows.
    await page.evaluate(() => (cur_frm.gstr1.refresh_no_data_message = () => {}));
    await d.step("Upload sends what the portal lacks");
    await d.click(primary().filter({ hasText: "Upload" }));
    await page.waitForFunction("cur_frm.gstr1.status === 'Ready to File'");

    await d.step("Portal matches your books: Ready to File");
    await d.zoom(visible(".page-head .title-area"), 1.5);
    await d.hold(2300);

    await d.step("Check the liability, then file with an OTP");
    // The upload's alert would cover Get OTP.
    await page.evaluate(() => $(".es-toast__close").click());
    await d.click(primary().filter({ hasText: "File" }));
    const liability = visible('.modal-dialog [data-fieldname="liability_breakup_html"] table');
    await liability.waitFor();
    await d.wait(500);
    await d.focus(visible(".modal-dialog .modal-content"), { zoom: 1.4 });
    await d.move(visible(".modal-dialog .btn-modal-primary"));
    await d.hold(2200);

    await d.step(null);
    await d.hold(500);
    d.end();

    // The page behind the dialog is then one still wide, as in gstr1_stills.mjs.
    await page.setViewportSize({ width: 1008, height: 1100 });
    // Off the button, so the still shows it at rest. Get OTP is never clicked.
    await page.mouse.move(5, 400);
    await d.wait(600);
    // The phone still keeps IGST and CGST, each on 1 line; SGST equals CGST and the cess is 0.
    await d.shot("file", [visible(".page-head"), visible(".modal-dialog .modal-content")], {
      ring: liability,
      phone: { width: 470, css: ".modal-dialog table :is(td, th):nth-child(n + 4) { display: none } .modal-dialog table :is(td, th) { white-space: nowrap }" },
    });
  },
};
