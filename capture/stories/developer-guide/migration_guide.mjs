// Still for "Check your item tax templates": the Exempted template on an HSN code. Shown, never saved. No video.
export default {
  world: "resilient",
  url: "/desk/gst-hsn-code/999900",
  prepare: null,
  async run(d) {
    const { page } = d;
    d.end();
    await page.setViewportSize({ width: 1008, height: 1100 });
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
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
    await page.waitForFunction("window.cur_frm?.doc?.name === '999900'");
    await page.evaluate(() => {
      cur_frm.add_child("taxes", { item_tax_template: "Exempted - RT" });
      cur_frm.refresh_field("taxes");
    });
    await d.wait(800);
    await columns("taxes", { item_tax_template: 200, minimum_net_rate: 0, maximum_net_rate: 0 });
    await d.shot("hsn_code", [page.locator(".page-head:visible").first(), field("taxes")], {
      ring: page.getByRole("button", { name: "Update Taxes for Items" }).first(),
    });
  },
};
