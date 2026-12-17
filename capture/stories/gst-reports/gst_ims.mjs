// Resilient Tech takes action on July 2026's 3 bills in IMS: accept, reject, pending, then upload.
export default {
  world: "resilient",
  url: "/desk/gst-invoice-management-system",
  prepare: "ims.july_bills",
  async run(d, data) {
    const { field, page } = d;
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const row = (text) => page.locator('[data-fieldname="invoice_data"] .dt-scrollable .dt-row', { hasText: text }).first();
    const button = (scope, name) => scope.locator("button:visible", { hasText: new RegExp(`^\\s*${name}\\s*$`) }).first();
    const menuItem = (name) => page.getByRole("menuitem", { name, exact: true }).first();
    const act = async (who, action) => {
      await d.click(row(who).locator("input[type=checkbox]"));
      await d.click(button(page, "Actions"));
      await d.click(menuItem(action));
    };
    // The supplier's cell: at 1.5x the frame still holds the Action column.
    const focusRow = (who) => d.focus(row(who).locator(".dt-cell--col-3"), { zoom: 1.5 });

    // Sandbox refuses the Returns API, so the portal's replies are played back here; prepare saved the download itself.
    const reply = (method, message) =>
      page.route(new RegExp(`gst_invoice_management_system\\.${method}$`), (route) => route.fulfill({ json: { message } }));
    await reply("(download|save|reset)_invoices", null);
    await reply("check_action_status", { status_cd: "P" });

    await d.step("Select July, then download the list");
    await page.evaluate((period) => cur_frm.set_value("period", period), data.period);
    await d.focus(field("period"), { zoom: 1.5 });
    await d.click(button(page, "Download Invoices"));
    await d.wait(500);
    await page.evaluate(() =>
      frappe.realtime.socket
        .listeners("ims_download_completed")
        .forEach((listener) => listener({ message: "Downloaded Invoices successfully" })),
    );
    await page.waitForFunction(() => cur_frm.doc.data_state === "available");
    await d.wait(400);

    await d.step("3 invoices still have No Action");
    await d.click(tab("Document View"));
    await focusRow("Sonchafa");
    await d.hold(1000);

    await d.step("Frappe's invoice matches the books: Accept");
    await act("Frappe", "Accept");
    await focusRow("Frappe");
    await d.hold(800);

    await d.step("Nobody ordered from Fulwari: Reject");
    await act("Fulwari", "Reject");
    await focusRow("Fulwari");
    await d.hold(800);

    await d.step("The laptops arrive in August: Pending");
    await act("Sonchafa", "Pending");
    await focusRow("Sonchafa");
    await d.hold(800);
    // Left open, the action toasts stack the upload's toasts up over the last row.
    await page.evaluate(() => document.querySelectorAll(".es-toast__close").forEach((close) => close.click()));

    await d.step("Upload the actions to the GST Portal");
    // The app waits 2 s before it asks the portal how each upload went.
    await page.evaluate(() => (cur_frm.ims_actions.RETRY_INTERVALS = [300]));
    await d.click(button(page, "Upload Invoices"));
    await page.getByText("Uploaded Invoices Successfully").waitFor();
    await d.hold(1600);

    await d.step(null);
    await d.hold(500);
    // The page's stills come from gst_ims_stills.mjs.
    d.end();
  },
};
