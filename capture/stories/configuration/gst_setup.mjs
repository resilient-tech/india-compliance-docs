// Stills for the GST setup page: what India Compliance set up for Resilient Tech, and the in-state invoice it gives.
export default {
  world: "resilient",
  url: "/desk/sales-invoice/new",
  prepare: null,
  async run(d) {
    const { cell, page } = d;
    // Match the control on screen, not a hidden copy on another tab.
    const field = (name) =>
      page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    // Leave the unsaved invoice without the "Leave site?" prompt.
    page.on("dialog", (dialog) => dialog.accept());
    const open = async (doctype, name = "") => {
      await page.goto(new URL(`/desk/${doctype}/${encodeURIComponent(name)}`, page.url()).href);
      await page.waitForFunction(() => window.cur_frm?.doc && !cur_frm.is_new?.());
      await d.ready();
    };

    await d.step("Resilient Tech bills a client in Ahmedabad");
    await d.focus(field("customer"), { zoom: 1.7 });
    await d.click(field("customer").locator("input"));
    await d.type("Tanvi");
    await d.pick("Tanvi Agro Foods");

    await d.step("Add ₹1,00,000 of ERPNext implementation");
    await d.focus(field("items"), { zoom: 1.5 });
    await d.click(cell("items", 1, "item_code"));
    await d.type("ERPNext Imp");
    await d.pick("ERPNext Implementation");
    await page.waitForFunction("cur_frm.doc.total_taxes_and_charges > 1000");

    await d.step("Same state, so CGST and SGST at 9% each");
    await d.focus(field("taxes"), { zoom: 1.6 });
    await d.hold(2500);
    await d.step(null);
    d.end();

    await d.shot(
      "invoice",
      [field("taxes_and_charges"), field("taxes"), field("total_taxes_and_charges")],
      { ring: field("taxes") },
    );

    await open("company", "Resilient Tech LLP");
    await d.shot("company", [field("gstin"), field("pan"), field("gst_category")], {
      ring: field("gst_category"),
    });

    await open("item", "ERPNext Implementation");
    await d.shot("item", [field("item_group"), field("gst_hsn_code")], {
      ring: field("gst_hsn_code"),
    });

    await open("item-tax-template", "GST 18% - RTL");
    await d.shot("item_tax_template", [field("title"), field("gst_treatment"), field("gst_rate")], {
      ring: field("gst_treatment"),
    });

    await open("gst-settings");
    await tab("Accounts").click();
    await d.wait(600);
    // Ring the Account Type column: the text names the 4 kinds of row.
    const accountType = [
      field("gst_accounts").locator('.grid-heading-row [data-fieldname="account_type"]').first(),
      ...[1, 2, 3, 4].map((row) => cell("gst_accounts", row, "account_type")),
    ];
    await d.shot("accounts", [field("gst_accounts")], { ring: accountType });

    // Resilient Tech exports to London and buys from San Francisco; shown ticked, not saved.
    await page.evaluate(() => {
      cur_frm.scroll_to_field("enable_overseas_transactions");
      return cur_frm.set_value("enable_overseas_transactions", 1);
    });
    await d.wait(800);
    await d.shot(
      "settings",
      [field("hsn_wise_tax_breakup"), field("enable_rcm_for_unregistered_supplier")],
      { ring: field("enable_overseas_transactions") },
    );
  },
};
