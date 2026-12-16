// Stills for the GST setup page: one per step, and the in-state invoice that checks the setup. No video.
export default {
  world: "resilient",
  url: "/desk/sales-invoice/new",
  prepare: null,
  async run(d) {
    const { page } = d;
    d.end();
    // The form is then exactly one still wide next to its right sidebar, and tall enough for each still.
    await page.setViewportSize({ width: 1285, height: 1400 });

    // Match the control on screen, not a hidden copy on another tab.
    const field = (name) =>
      page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    // Full width of the form from `top` to `last`, so no still cuts a word at its edge.
    const part = (top, last) => ({
      elementHandle: () => top.elementHandle(),
      boundingBox: async () => {
        const form = page.locator(".form-section:visible").first();
        const [{ x, width }, a, b] = await Promise.all([form, top, last].map((l) => l.boundingBox()));
        return { x, width, y: a.y, height: b.y + b.height - a.y };
      },
    });
    const section = (name) => page.locator(".form-section:visible", { has: field(name) }).first();
    // A table row without its vertical padding, so the ring clears the rows next to it.
    const row = (table, idx) => {
      const line = field(table).locator(`.grid-body .grid-row[data-idx="${idx}"]`).first();
      return {
        boundingBox: async () => {
          const b = await line.boundingBox();
          return { ...b, y: b.y + 6, height: b.height - 12 };
        },
      };
    };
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
    await d.shot("invoice", part(section("customer"), field("taxes")), { ring: [row("taxes", 1), row("taxes", 2)] });

    await open("company", "Resilient Tech LLP");
    const company = await page.evaluate("cur_frm.doc.name");
    await d.shot("company", part(section("gstin"), field("pan")));

    await tab("Print Options").click();
    await d.wait(600);
    await d.shot("print_options", part(field("show_physical_signature"), field("registration_details_for_printing")));

    await open("item", "ERPNext Implementation");
    await d.shot("item", part(section("gst_hsn_code"), field("gst_hsn_code")), { ring: field("gst_hsn_code") });

    // The address of the company, then the address of the customer on the invoice above.
    for (const [shot, name] of [["company_address", company], ["address", "Tanvi Agro Foods LLP"]]) {
      await open("address", `${name}-Billing`);
      await d.shot(shot, part(field("city"), field("gst_state_number")), { ring: field("gstin") });
    }

    await open("gst-settings");
    // Resilient Tech bills a client in London; shown ticked, not saved.
    await page.evaluate(() => cur_frm.set_value("enable_overseas_transactions", 1));
    await d.wait(800);
    await d.shot("settings", part(field("hsn_wise_tax_breakup"), field("require_supplier_invoice_no")), {
      ring: field("enable_overseas_transactions"),
    });
  },
};
