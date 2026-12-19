// Resilient Tech cancels the e-Invoice of a wrong invoice to Malnad Silkweave, within 24 hours. Both calls go to the sandbox.
// Stills: Generate for an invoice with no IRN, and the dialog that cancels.
const hideSandbox = "[data-fieldname=irn] .help-box, .ic-sandbox-mode { display: none !important }";

export default {
  world: "resilient",
  url: "/desk/sales-invoice",
  prepare: "e_invoice.documents",
  async run(d, data) {
    const { page } = d;
    // The list stays in the page behind the form, with a customer field of its own.
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const button = page.locator('.inner-group-button[data-label="e-Invoice"]:visible button').first();
    const menuItem = (name) => page.getByRole("menuitem", { name, exact: true }).first();
    const dialog = page.locator(".modal-dialog:visible .modal-content").first();
    await page.addStyleTag({ content: hideSandbox });
    await page.evaluate(() => {
      const show = frappe.show_alert;
      frappe.show_alert = (m, ...rest) => (/Sandbox Mode/.test(m?.message ?? m) ? null : show(m, ...rest));
    });

    await d.step("Open the invoice with the wrong e-Invoice");
    await d.hold(800);
    await d.click(page.locator(`.list-row-container a[data-name="${data.generated}"]:visible`).first());
    await page.waitForFunction((name) => cur_frm?.doc?.name === name && cur_frm.doc.irn, data.generated);
    await field("irn").waitFor({ state: "visible" });
    await d.wait(700);
    await d.focus(field("irn"), { zoom: 1.6 });
    await d.hold(1200);

    await d.step("Click e-Invoice > Cancel");
    await d.click(button);
    await menuItem("Cancel").waitFor();
    await d.wait(400);
    await d.click(menuItem("Cancel"));
    await dialog.waitFor();
    await d.wait(600);

    await d.step("Select the reason, then cancel the IRN");
    await d.zoom(dialog, 1.6);
    await d.hold(1200);
    await d.click(dialog.getByRole("button", { name: "Cancel IRN", exact: true }));
    await page.waitForFunction("!cur_frm.doc.irn && !cur_dialog?.display", null, { timeout: 60000 });

    await d.step("The IRN is gone from the invoice");
    await d.hold(2500);
    await d.step(null);
    await d.hold(500);
    d.end();

    // --- Stills ---
    const head = page.locator(".page-head:visible").first();
    await page.setViewportSize({ width: 1008, height: 1100 });
    const open = async () => {
      await page.goto(new URL(`/desk/sales-invoice/${data.waiting}`, page.url()).href);
      await page.waitForFunction("window.cur_frm?.doc?.docstatus === 1");
      await d.ready();
      // Without the arrows, the header holds its title and its buttons on one line of a still.
      await page.addStyleTag({ content: `${hideSandbox} .page-head .page-icon-group { display: none !important }` });
      // Without the sidebar on the right, as after Menu > Toggle Sidebar, the customer's name fits on 1 line.
      await page.evaluate(() => cur_frm.sidebar?.sidebar?.parent().hide());
      await d.wait(400);
    };

    await open();
    await button.click();
    await menuItem("Generate").waitFor();
    await d.wait(400);
    // The menu item without its padding, so the ring clears the item below it.
    const { x, y, width, height } = await menuItem("Generate").boundingBox();
    const ring = { boundingBox: async () => ({ x, y: y + 5, width, height: height - 10 }) };
    // A narrow page moves the e-Invoice button into a menu, so the phone still cuts the open menu out of this page.
    const menu = page.locator(".es-menu:visible", { has: menuItem("Mark as Generated") }).first();
    await d.shot("generate", [head, menuItem("Mark as Generated"), field("posting_date")], {
      ring,
      phone: { crop: true, targets: [button, menu], css: d.alone('.page-head .inner-group-button[data-label="e-Invoice"]', ".es-menu") },
    });

    await page.evaluate(
      (docname) => frappe.xcall("india_compliance.gst_india.utils.e_invoice.generate_e_invoice", { docname, doctype: "Sales Invoice" }),
      data.waiting,
    );
    await open();
    await button.click();
    await menuItem("Cancel").click();
    await dialog.waitFor();
    // The reason the page names.
    await page.waitForFunction("window.cur_dialog?.display");
    await page.evaluate(() => cur_dialog.set_value("reason", "Data Entry Mistake"));
    await d.wait(800);
    await d.shot("cancel", [head, dialog]);
  },
};
