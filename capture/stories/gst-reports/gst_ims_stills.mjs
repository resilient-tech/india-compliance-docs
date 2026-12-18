// Stills for gst_ims.md: one per step or case, on the same July 2026 documents as the video.
export default {
  world: "resilient",
  url: "/desk/gst-invoice-management-system",
  prepare: "ims.july",
  async run(d, data) {
    d.end();
    const { field, page } = d;
    // The form is then exactly one still wide, so no still cuts a word at its edge, and tall enough never to scroll.
    await page.setViewportSize({ width: 1008, height: 1100 });
    // Each spans the form's full width.
    const head = page.locator(".page-head:visible").first();
    const tabs = page.locator(".gst-return-tabs .form-tabs-list:visible").first();
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const row = (text) => page.locator('[data-fieldname="invoice_data"] .dt-scrollable .dt-row', { hasText: text }).first();
    const cell = (who, col) => row(who).locator(`.dt-cell--col-${col}`);
    const dialog = page.locator(".modal.show .modal-content").last();
    const button = (scope, name) => scope.locator("button:visible", { hasText: new RegExp(`^\\s*${name}\\s*$`) }).first();
    // A table cell without its edges, so the ring runs along the cell's borders and clears the cells next to it.
    const inside = (cell) => ({
      boundingBox: async () => {
        const b = await cell.boundingBox();
        return { x: b.x + 6, y: b.y + 6, width: b.width - 12, height: b.height - 12 };
      },
    });
    // Let the toast of the last action go before the next still.
    const settle = () =>
      page.waitForFunction(() => !document.body.innerText.includes("Action applied successfully"), null, { timeout: 20000 });

    await page.evaluate((period) => cur_frm.set_value("period", period), data.period);
    await d.wait(600);
    // A narrow page moves the button into a menu, so this still has no phone copy; its crop made by hand stays.
    await d.shot("download", [head, field("period")], {
      ring: button(page, "Download Invoices"),
      phone: false,
    });

    await page.locator(".page-actions .primary-action:visible").click();
    await page.waitForFunction(() => cur_frm.doc.data_state === "available");
    await tab("Document View").click();
    await d.wait(1000);
    // Set the columns, as a user drags them, so no name or bill number is cut and the table ends on a whole column.
    await page.evaluate(() => {
      const widths = { supplier_name_gstin: 220, bill_no_date: 155, match_status: 120, ims_action: 100, inward_supply_name: 135 };
      const dt = cur_frm.reconciliation_tabs.tabs.invoice_tab.datatable.datatable;
      for (const c of dt.getColumns()) {
        const width = widths[c.field || c.id];
        if (!width) continue;
        dt.datamanager.updateColumn(c.colIndex, { width });
        dt.columnmanager.setColumnHeaderWidth(c.colIndex);
        dt.columnmanager.setColumnWidth(c.colIndex);
      }
      dt.style.setBodyStyle();
    });
    await d.wait(500);
    // The table needs its full width, so this still has no phone copy; its crop made by hand stays.
    await d.shot("list", [tabs, cell("Rangrez", 7)], { pad: 8, ring: cell("Frappe", 2).locator(".btn.eye"), phone: false });

    // Tighter rows, so the still of a whole detail view stays short.
    await page.addStyleTag({
      content: ".modal-dialog { margin-top: 12px !important } .modal .table :is(th, td) { padding: 5px 8px !important }",
    });

    // `shot` names the still of the detail view, if the page uses one.
    const act = async (who, action, shot) => {
      await cell(who, 2).locator(".btn.eye").click();
      await dialog.locator('tr[data-compare="bill_no"]').waitFor();
      await d.wait(800);
      const filters = dialog.locator(".section-head", { hasText: "Link Filters" });
      if (await filters.count()) {
        await filters.click();
        await d.wait(800);
      }
      // Off the table: a hovered row greys its text.
      await page.mouse.move(0, 0);
      await d.wait(300);
      if (shot) await d.shot(shot, [head, dialog]);
      await button(dialog, action).click();
      await d.wait(1500);
    };
    await act("Frappe", "Accept", "accept");
    await settle();
    await act("Fulwari", "Reject", "reject");
    await settle();
    await act("Sonchafa", "Pending");
    await settle();

    // As wide as a still holds, so the table wraps less.
    await page.addStyleTag({ content: ".modal-xl { max-width: 900px }" });
    await row("Rangrez").locator("input[type=checkbox]").click();
    await button(page, "Actions").click();
    await page.getByRole("menuitem", { name: "Accept", exact: true }).first().click();
    const input = (name) => dialog.locator(`input[data-fieldname="${name}"]`);
    await input("igst").waitFor();
    await input("igst").fill("1080");
    await input("remarks").fill("Claimed only ₹1,080");
    await d.wait(600);
    // Only IGST differs here, so the phone still leaves out the CGST, SGST and cess columns, and is a little wider so the remark shows in full.
    await d.shot("credit_note", [head, dialog], {
      ring: inside(input("igst").locator("xpath=..")),
      phone: {
        width: 440,
        css: ".modal.show table :is(td, th):is(:nth-child(3), :nth-child(4), :nth-child(5)) { display: none }\n.modal.show input[data-fieldname=remarks] { min-width: 160px }",
      },
    });
    await button(dialog, "Confirm & Apply").click();
    await settle().catch(() => {});
    await d.wait(4000);
    await settle();

    await d.shot("upload", [head, page.locator(".action-summary").last()]);
    const saved = await page.evaluate(() => cur_frm.reconciliation_tabs.data.map((r) => [r.bill_no, r.ims_action, r._inward_supply.declared_igst]));
    const want = { "FT/26-27/0298": "Accepted", "FF/26-27/1187": "Rejected", "SS/26-27/0456": "Pending", "RDS/CN/26-27/021": "Accepted" };
    if (saved.some(([bill, action]) => want[bill] !== action) || !saved.some((r) => r[2] === 1080)) {
      throw new Error(`the page's actions did not save: ${JSON.stringify(saved)}`);
    }
  },
};
