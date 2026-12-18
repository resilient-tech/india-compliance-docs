// Stills for "How India Compliance picks GST": what it created for Resilient Tech, and where to change it. No video.
export default {
  world: "resilient",
  url: "/desk/gst-settings",
  prepare: null,
  async run(d) {
    const { page } = d;
    d.end();
    // The form is then exactly one still wide next to its right sidebar, and tall enough for each still.
    await page.setViewportSize({ width: 1285, height: 1100 });

    // Match the control on screen, not a hidden copy on another tab.
    const field = (name) =>
      page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const button = (name) => page.getByRole("button", { name }).first();
    // Set the width of a table's columns, as a user drags them, so no name or heading is cut; 0 hides a column.
    const columns = (table, widths) =>
      page.evaluate(
        ([table, widths]) => {
          const { wrapper } = cur_frm.fields_dict[table].grid;
          for (const [name, width] of Object.entries(widths)) {
            const css = width ? { width, flex: `0 0 ${width}px` } : { display: "none" };
            wrapper.find(`.grid-static-col[data-fieldname="${name}"]`).css(css);
          }
        },
        [table, widths],
      );
    // Leave unsaved forms without the "Leave site?" prompt.
    page.on("dialog", (dialog) => dialog.accept());
    const open = async (doctype, name = "") => {
      await page.goto(new URL(`/desk/${doctype}/${encodeURIComponent(name)}`, page.url()).href);
      await page.waitForFunction(() => window.cur_frm?.doc && !cur_frm.is_new?.());
      await d.ready();
    };

    await tab("Accounts").click();
    await d.wait(600);
    // Every row is Resilient Tech's, and without that column each account name shows in full.
    await columns("gst_accounts", { company: 0, account_type: 185 });
    await d.shot("accounts", field("gst_accounts"));

    await open("sales-taxes-and-charges-template", "Output GST In-state - RT");
    await columns("taxes", { account_head: 180 });
    await d.shot("tax_templates", [field("title"), field("taxes")], {
      phone: { css: d.columns("taxes", { account_head: 190, rate: 70 }) },
    });

    await open("item", "ERPNext Implementation");
    await tab("Tax").click();
    await d.wait(600);
    await columns("taxes", { minimum_net_rate: 155, maximum_net_rate: 155 });
    await d.shot("item_taxes", [field("is_ineligible_for_itc"), field("taxes")]);

    // The GST rate, then rows 1 to 3: CGST and SGST at half the rate, IGST at the full rate.
    await open("item-tax-template", "GST 18% - RT");
    const line = (idx) => field("taxes").locator(`.grid-body .grid-row[data-idx="${idx}"]`).first();
    // Without its vertical padding, so the ring clears the rows next to it.
    const row = (idx) => ({
      boundingBox: async () => {
        const b = await line(idx).boundingBox();
        return { ...b, y: b.y + 6, height: b.height - 12 };
      },
    });
    await d.shot("fetch_gst_accounts", [field("title"), field("gst_treatment"), field("gst_rate"), line(3)], {
      ring: [row(1), row(3)],
      pad: 10,
      phone: { css: d.columns("taxes", { tax_type: 200, tax_rate: 70 }) },
    });

    await open("gst-hsn-code", "998314");
    // The page title is then exactly one still wide, so the button fits in the still with the table.
    await page.setViewportSize({ width: 1008, height: 1100 });
    // A new template for the code; shown as if saved, never saved.
    await page.evaluate(() => {
      cur_frm.add_child("taxes", { item_tax_template: "GST 18% - RT" });
      cur_frm.refresh_field("taxes");
      cur_frm.page.clear_indicator();
    });
    await d.wait(600);
    await columns("taxes", { item_tax_template: 140, tax_category: 115, valid_from: 110, minimum_net_rate: 155 });
    // 3 px in from the button's edge, so the ring clears the button next to it.
    const update = {
      boundingBox: async () => {
        const b = await button("Update Taxes for Items").boundingBox();
        return { x: b.x + 3, y: b.y + 3, width: b.width - 6, height: b.height - 6 };
      },
    };
    // A narrow page moves the button into the menu, so the phone still rings nothing.
    await d.shot("hsn_code", [page.locator(".page-head:visible").first(), field("taxes")], {
      ring: update,
      phone: { ring: null, css: d.columns("taxes", { item_tax_template: 170, valid_from: 100 }) },
    });
  },
};
