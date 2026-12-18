// Resilient Tech sells scanners that ship from Singapore to London for £200; ticking Out of Scope of GST takes the IGST off.
export default {
  world: "resilient",
  url: "/desk/sales-invoice/SINV-26-00512", // OOS_SALE in the world file
  prepare: "out_of_scope.april",
  async run(d, data) {
    const { field, page } = d;
    const tick = field("is_out_of_scope_of_gst");

    // Low in the frame: the total below the table keeps the old tax until the save.
    const showTaxes = async () => {
      await d.scrollTo(field("taxes_and_charges"), 465);
      await d.zoom(field("taxes"), 1.4);
    };

    // Widen the column, as a user drags it, so the account name shows in full.
    await page.evaluate(() => {
      const { wrapper } = cur_frm.fields_dict.taxes.grid;
      wrapper.find('.grid-static-col[data-fieldname="account_head"]').css({ width: 180, flex: "0 0 180px" });
    });
    await d.step("This sale to London carries IGST");
    await d.hold(1500);
    await showTaxes();
    await d.hold(2000);

    await d.step("Tick Out of Scope of GST");
    await d.scrollTo(tick, 300);
    await d.focus(tick, { zoom: 1.7 });
    await d.click(tick.locator("input.input-with-feedback"));
    await page.waitForFunction("!cur_frm.doc.taxes.length && !cur_frm.doc.taxes_and_charges");
    await d.hold(1000);

    await d.step("India Compliance removes the GST");
    await showTaxes();
    await d.hold();

    await d.step("Save: the reason shows below the tick box");
    await d.scrollTo(tick, 300);
    await d.click(page.locator(".page-head:visible .primary-action"));
    await page.waitForFunction("!cur_frm.is_dirty() && cur_frm.doc.out_of_scope_reason");
    await page.waitForFunction("!cur_frm.doc.total_taxes_and_charges && cur_frm.doc.grand_total === 200");
    await d.focus(tick, { zoom: 1.8 });
    await d.move(tick.locator(".help-box"));
    await d.hold(3000);

    await d.step(null);
    await d.hold(700);
    d.end();

    // Both forms are then exactly one still wide, so no still cuts a word at its edge.
    await page.setViewportSize({ width: 1285, height: 1100 });
    const open = async (path) => {
      await page.goto(new URL(`/desk/${path}`, page.url()).href);
      await d.ready();
    };
    for (const [shot, path, party] of [
      ["purchase", "purchase-invoice/PINV-26-00512", "supplier"],
      ["opening", `sales-invoice/${data.opening}`, "customer"],
    ]) {
      await open(path);
      await d.shot(shot, [field(party), field("due_date"), field("is_out_of_scope_of_gst")], {
        ring: field("is_out_of_scope_of_gst"),
      });
    }

    // This form has no sidebar on the right.
    await page.setViewportSize({ width: 1008, height: 1100 });
    await open("gstr-1");
    await page.waitForFunction("cur_frm?.__setup_complete && cur_frm.doc.company_gstin");
    await page.evaluate((y) => cur_frm.set_value("year", y), data.year);
    await field("month_or_quarter").locator("select").selectOption(data.month);
    await page.waitForFunction("cur_frm.doc.filing_preference === 'Monthly'");
    await page.locator(".page-actions .primary-action:visible").click();
    const pane = (selector) => page.locator(`.gst-return-tabs .tab-pane.active ${selector}:visible`);
    await page.locator("a.description:visible", { hasText: "Document Issued" }).click();
    const excluded = pane(".dt-cell__content").filter({ hasText: "Excluded from Report" });
    await excluded.first().waitFor();
    // Narrow the columns, as a user drags them, so the table ends on a whole column.
    await page.evaluate(() => {
      const widths = { document_type: 330, upload_status: 122, from_sr_no: 138, to_sr_no: 138, total_count: 135 };
      const { tabmanager } = Object.values(cur_frm.gstr1.tabs).find((t) => t.tabmanager?.wrapper.is(":visible"));
      const dt = tabmanager.datatable.datatable;
      for (const c of dt.getColumns()) {
        const width = widths[c.field || c.id];
        if (!width) continue;
        dt.datamanager.updateColumn(c.colIndex, { width });
        dt.columnmanager.setColumnHeaderWidth(c.colIndex);
        dt.columnmanager.setColumnWidth(c.colIndex);
      }
      dt.style.setBodyStyle();
    });
    // Off the row, so it shows at rest.
    await page.mouse.move(5, 400);
    await d.wait(500);
    // A small pad keeps the row of totals out of the still.
    await d.shot("document_issued", [page.locator(".gst-return-tabs .form-tabs-list:visible"), excluded.last()], { pad: 8 });
  },
};
