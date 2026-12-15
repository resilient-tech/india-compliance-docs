// Stills for the GST setup page: one per step, and the in-state invoice that checks the setup. No video.
export default {
  world: "resilient",
  url: "/desk/sales-invoice/new",
  prepare: null,
  async run(d) {
    const { page } = d;
    // render.py needs a few frames; the page uses only the stills.
    await d.hold(1000);
    d.end();

    // Match the control on screen, not a hidden copy on another tab.
    const field = (name) =>
      page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    // Leave unsaved forms without the "Leave site?" prompt.
    page.on("dialog", (dialog) => dialog.accept());
    const open = async (doctype, name = "") => {
      await page.goto(new URL(`/desk/${doctype}/${encodeURIComponent(name)}`, page.url()).href);
      await page.waitForFunction(() => window.cur_frm?.doc && !cur_frm.is_new?.());
      await d.ready();
    };

    // The check: Resilient Tech bills the Ahmedabad client, and CGST and SGST fill in.
    await page.evaluate(async () => {
      await cur_frm.set_value("customer", "Tanvi Agro Foods LLP");
      const row = cur_frm.doc.items[0];
      await frappe.model.set_value(row.doctype, row.name, "item_code", "ERPNext Implementation");
    });
    await page.waitForFunction("cur_frm.doc.total_taxes_and_charges === 18000");
    await d.wait(800);
    // Customer to taxes is taller than the 720 px viewport.
    await page.setViewportSize({ width: 1280, height: 1300 });
    await d.wait(500);
    await d.shot("invoice", [field("customer"), field("taxes")], { ring: field("taxes") });
    await page.setViewportSize({ width: 1280, height: 720 });

    await open("company", "Resilient Tech LLP");
    await d.shot("company", [field("gstin"), field("pan"), field("gst_category")], {
      ring: field("gst_category"),
    });

    await tab("Print Options").click();
    await d.wait(600);
    await d.shot("print_options", [
      field("show_physical_signature"),
      field("bank_details_for_printing"),
      field("registration_details_for_printing"),
    ]);

    await open("item", "ERPNext Implementation");
    await d.shot("item", [field("item_group"), field("gst_hsn_code")], {
      ring: field("gst_hsn_code"),
    });

    await open("address", "Tanvi Agro Foods LLP-Billing");
    await d.shot("address", [field("city"), field("state"), field("gstin"), field("gst_category")], {
      ring: field("gstin"),
    });

    await open("gst-settings");
    // Resilient Tech bills a client in London; shown ticked, not saved.
    await page.evaluate(() => cur_frm.set_value("enable_overseas_transactions", 1));
    await d.wait(800);
    await d.shot(
      "settings",
      [field("hsn_wise_tax_breakup"), field("enable_rcm_for_unregistered_supplier"), field("require_supplier_invoice_no")],
      { ring: field("enable_overseas_transactions") },
    );
  },
};
