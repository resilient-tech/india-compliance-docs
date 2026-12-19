// Aarav Textiles moves the HSN code of its polyester yarn from 12% to 5% from 22 September 2025, then updates every
// item with that code in one click. The video of the blog post "Item tax changes with GST HSN Code".
export default {
  world: "aarav",
  url: "/desk/gst-hsn-code",
  prepare: "blog_update_taxes.before_cut",
  async run(d, data) {
    const { field, cell, page } = d;

    await d.step("Find the HSN code of polyester yarn");
    await d.hold(400);
    const filter = page.locator('.page-form .frappe-control[data-fieldname="hsn_code"] input:visible').first();
    await d.focus(filter, { zoom: 1.6 });
    await d.click(filter);
    await d.replace(data.hsn);
    const row = page.locator(`.list-row-container:visible a[href$="/${data.hsn}"]`).first();
    await row.waitFor();
    await d.hold(500);
    await d.click(row);
    await page.waitForFunction((hsn) => window.cur_frm?.doc?.name === hsn, data.hsn);
    await d.ready();

    await d.step("Today its items carry GST 12%");
    await d.focus(field("taxes"), { zoom: 1.5 });
    await d.hold(1200);

    await d.step("Add 5% from 22 September 2025");
    await d.focus(field("taxes"), { zoom: 1.5 });
    await d.click(field("taxes").locator(".grid-add-row"));
    await d.wait(400);
    await d.click(cell("taxes", 2, "item_tax_template"));
    await d.type("GST 5%");
    await d.pick("GST 5% - ATPL");
    await d.click(cell("taxes", 2, "valid_from"));
    await d.type("22-09-2025");
    await page.keyboard.press("Escape");
    await page.evaluate(() => document.activeElement?.blur());
    await page.waitForFunction(() => cur_frm.doc.taxes[1]?.valid_from === "2025-09-22");
    await d.hold(800);

    await d.step("Save the HSN code");
    await d.click(page.locator(".page-actions .primary-action:visible"));
    await page.waitForFunction(() => !cur_frm.is_dirty() && cur_frm.doc.taxes.length === 2);
    await d.hold(600);

    await d.step("Update every item with this HSN code");
    const update = page.locator(".page-actions button:visible", { hasText: "Update Taxes for Items" }).first();
    await d.focus(update, { zoom: 1.5 });
    await d.click(update);
    const yes = page.getByRole("button", { name: "Yes", exact: true }).filter({ visible: true }).first();
    await yes.waitFor();
    await d.hold(900);
    await d.click(yes);

    // The message says it; a caption would sit over it.
    await d.step(null);
    const toast = page.getByText("Items with this HSN code will be updated shortly").first();
    await toast.waitFor();
    await d.focus(toast, { zoom: 1.6 });
    await d.hold(2400);
    await d.zoomOut();
    await d.hold(400);
    d.end();
  },
};
