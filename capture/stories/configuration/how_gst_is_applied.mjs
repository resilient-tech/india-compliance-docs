// Stills for "How India Compliance picks GST": what it created for Resilient Tech, and where to change it. No video.
export default {
  world: "resilient",
  url: "/desk/gst-settings",
  prepare: null,
  async run(d) {
    const { cell, page } = d;
    // render.py needs a few frames; the page uses only the stills.
    await d.hold(1000);
    d.end();

    // Match the control on screen, not a hidden copy on another tab.
    const field = (name) =>
      page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const button = (name) => page.getByRole("button", { name }).first();
    // Leave unsaved forms without the "Leave site?" prompt.
    page.on("dialog", (dialog) => dialog.accept());
    const open = async (doctype, name = "") => {
      await page.goto(new URL(`/desk/${doctype}/${encodeURIComponent(name)}`, page.url()).href);
      await page.waitForFunction(() => window.cur_frm?.doc && !cur_frm.is_new?.());
      await d.ready();
    };

    await tab("Accounts").click();
    await d.wait(600);
    // Ring the Account Type column: the text names the 4 kinds of row.
    const accountType = [
      field("gst_accounts").locator('.grid-heading-row [data-fieldname="account_type"]').first(),
      ...[1, 2, 3, 4].map((row) => cell("gst_accounts", row, "account_type")),
    ];
    await d.shot("accounts", [field("gst_accounts")], { ring: accountType });

    await open("sales-taxes-and-charges-template", "Output GST In-state - RTL");
    await d.shot("tax_templates", [field("title"), field("taxes")], {
      ring: ["account_head", "rate"].map((f) => [1, 2].map((row) => cell("taxes", row, f))).flat(),
    });

    await open("company", "Resilient Tech LLP");
    await button("Manage").click();
    // The menu lives in a shadow root, which role locators reach.
    const menu = page.getByRole("menu").first();
    await menu.waitFor();
    await d.shot("create_tax_template", [button("Manage"), menu], {
      ring: page.getByRole("menuitem", { name: "Create Tax Template" }),
    });
    await page.keyboard.press("Escape");

    await open("item", "ERPNext Implementation");
    await tab("Tax").click();
    await d.wait(600);
    await d.shot("item_taxes", [field("is_ineligible_for_itc"), field("taxes")], { ring: field("taxes") });

    await open("item", "Frappe Cloud Hosting");
    await tab("Tax").click();
    await d.wait(600);
    await d.shot("ineligible_itc", [field("is_ineligible_for_itc"), field("taxes")], {
      ring: field("is_ineligible_for_itc"),
    });

    await open("item-tax-template", "GST 18% - RTL");
    await d.shot("item_tax_template", [field("title"), field("gst_treatment"), field("gst_rate")], {
      ring: field("gst_treatment"),
    });
    // Rows 1 to 3: CGST and SGST at half the rate, IGST at the full rate.
    const rows = [1, 2, 3];
    // The heading row centres the still on the table; a small pad stops at row 3.
    const heading = field("taxes").locator(".grid-heading-row").first();
    await d.shot("fetch_gst_accounts", [field("fetch_gst_accounts"), heading, cell("taxes", 3, "tax_rate")], {
      ring: rows.map((r) => cell("taxes", r, "tax_rate")),
      pad: 10,
    });

    await open("gst-hsn-code", "998314");
    // A new template for the code; shown, not saved.
    await page.evaluate(() => {
      cur_frm.add_child("taxes", { item_tax_template: "GST 18% - RTL" });
      cur_frm.refresh_field("taxes");
    });
    await d.wait(600);
    // The Update Taxes for Items button sits too far right to share a 960 px still with the table.
    await d.shot("hsn_code", [field("taxes")], {
      ring: cell("taxes", 1, "item_tax_template"),
    });
  },
};
