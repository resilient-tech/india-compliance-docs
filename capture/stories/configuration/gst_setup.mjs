// Stills for the GST setup page: one per step, and the in-state invoice that checks the setup. No video.
export default {
  world: "resilient",
  url: "/desk/sales-invoice/new",
  prepare: null,
  async run(d) {
    const { page } = d;
    d.end();
    // A new form has no right sidebar, so it is then exactly one still wide, and tall enough for the still.
    await page.setViewportSize({ width: 1008, height: 1400 });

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
    // Widen the columns, as a user drags them, so each account name and heading shows in full.
    await page.evaluate(() => {
      const widths = { charge_type: 130, account_head: 185, rate: 80, net_amount: 135, tax_amount: 115, total: 115 };
      for (const [name, width] of Object.entries(widths)) {
        cur_frm.fields_dict.taxes.grid.wrapper.find(`.grid-static-col[data-fieldname="${name}"]`).css({ width, flex: `0 0 ${width}px` });
      }
    });
    // A small pad, here and below, keeps the edge of the part above out of the still.
    await d.shot("invoice", part(section("customer"), field("taxes")), {
      ring: [row("taxes", 1), row("taxes", 2)],
      pad: 8,
      phone: {
        css: [
          d.only("customer", "items", "taxes"),
          d.columns("items", { item_code: 200, amount: 140 }),
          d.columns("taxes", { account_head: 168, rate: 70, tax_amount: 100 }),
        ].join("\n"),
      },
    });

    // The forms below have that sidebar, so the same width of form needs a wider page.
    await page.setViewportSize({ width: 1285, height: 1400 });
    await open("company", "Resilient Tech");
    const company = await page.evaluate("cur_frm.doc.name");
    // On a phone the GST Category sits under the PAN.
    await d.shot("company", part(section("gstin"), field("pan")), { pad: 12, phone: { targets: part(section("gstin"), field("gst_category")) } });

    await tab("Print Options").click();
    await d.wait(600);
    await d.shot("print_options", part(field("show_physical_signature"), field("registration_details_for_printing")));

    await open("item", "ERPNext Implementation");
    await d.shot("item", part(field("item_name"), field("gst_hsn_code")), { ring: field("gst_hsn_code") });

    // The address of the company, then the address of the customer on the invoice above.
    for (const [shot, name] of [["company_address", company], ["address", "Tanvi Agro Foods LLP"]]) {
      await open("address", `${name}-Billing`);
      await d.shot(shot, part(field("city"), field("gst_state")), { ring: field("gstin"), pad: 12 });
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
