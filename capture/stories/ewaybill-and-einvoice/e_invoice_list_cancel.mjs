// Resilient Tech raised 2 invoices to Malnad Silkweave a second time by mistake, each with an e-Invoice from the sandbox.
// With automatic cancellation on, cancelling them from the list cancels their e-Invoices too. Stills: the setting and the menu.
const hide = ".ic-sandbox-mode, [data-fieldname] .help-box, .tooltip { display: none !important }";

export default {
  world: "resilient",
  url: "/desk/sales-invoice?po_no=MSW%2FPO%2F2612", // DUPLICATE_PO in the page's data file
  prepare: "e_invoice.list_cancel",
  async run(d, data) {
    const { page } = d;
    const menuItem = (name) => page.getByRole("menuitem", { name, exact: true }).first();
    await page.addStyleTag({ content: hide });
    await d.ready();
    // The demo site runs in sandbox mode; its toast is not what a reader sees.
    await page.evaluate(() => {
      const show = frappe.show_alert;
      frappe.show_alert = (message, ...rest) =>
        String(message?.message ?? message).includes("Sandbox") ? null : show(message, ...rest);
    });

    await d.step("2 invoices were raised twice by mistake");
    await d.focus(page.locator(".frappe-list:visible .result").first(), { zoom: 1.3 });
    await d.hold(1500);

    await d.step("Select them in the list");
    for (const name of data.invoices) await d.click(page.locator(`.list-row-checkbox[data-name="${name}"]`).first());
    await d.hold(600);

    await d.step("Click Actions > Cancel");
    await d.click(page.locator(".page-head:visible .actions-btn-group button").first());
    await d.click(menuItem("Cancel"));
    await d.click(page.getByRole("button", { name: "Yes", exact: true }));

    await d.step("The invoices and their e-Invoices are cancelled");
    // waitForFunction takes a returned Promise as done, so poll from here until no invoice has an IRN.
    for (let i = 0; i < 45; i++) {
      const left = await page.evaluate(
        (names) => frappe.db.get_list("Sales Invoice", { filters: { name: ["in", names], irn: ["is", "set"] } }).then((r) => r.length),
        data.invoices,
      );
      if (!left) break;
      await d.wait(2000);
    }
    // An IRN clears only after its invoice is cancelled, so the list now shows both as cancelled.
    await page.evaluate(() => cur_list.refresh());
    await d.ready();
    await d.wait(800);
    await d.focus(page.locator(".frappe-list:visible .result").first(), { zoom: 1.3 });
    await d.hold(2200);
    await d.step(null);
    await d.hold(500);
    d.end();

    // --- Still: the 2 settings, inside the whole e-Invoice section, as on the setup page ---
    await page.goto(new URL("/desk/gst-settings", page.url()).href);
    await d.ready();
    await page.addStyleTag({ content: `${hide} .scroll-to-top { display: none !important }` });
    await page.getByRole("tab", { name: "General", exact: true }).click();
    await d.wait(800);
    const { field } = d;
    const section = [
      field("enable_e_invoice"),
      field("fetch_e_invoice_details_from_gst_portal"),
      field("e_invoice_reporting_time_limit_days"),
      field("e_invoice_from_pi_applicable_from"),
    ];
    const ring = [field("auto_cancel_e_invoice"), field("reason_for_e_invoice_cancellation")];
    // On a phone the section is a long column, so the phone still ends at the reason.
    await d.shot("settings", section, { ring, phone: { targets: [field("enable_e_invoice"), ring[1]] } });
  },
};
