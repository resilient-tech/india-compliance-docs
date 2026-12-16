// Stills for gst_ims.md: one per step or case, on the same July 2026 documents as the video.
export default {
  world: "resilient",
  url: "/desk/gst-invoice-management-system",
  prepare: "ims.july",
  async run(d, data) {
    d.end();
    const { field, page } = d;
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const row = (text) => page.locator('[data-fieldname="invoice_data"] .dt-scrollable .dt-row', { hasText: text }).first();
    const header = page.locator('[data-fieldname="invoice_data"] .dt-header .dt-cell--col-1').first();
    const cell = (who, col) => row(who).locator(`.dt-cell--col-${col}`);
    const dialog = page.locator(".modal.show .modal-content").last();
    const button = (scope, name) => scope.locator("button:visible", { hasText: new RegExp(`^\\s*${name}\\s*$`) }).first();
    // Let the toast of the last action go before the next still.
    const settle = () =>
      page.waitForFunction(() => !document.body.innerText.includes("Action applied successfully"), null, { timeout: 20000 });

    await page.evaluate((period) => cur_frm.set_value("period", period), data.period);
    await d.wait(600);
    await d.shot("download", [field("company_gstin"), button(page, "Download Invoices"), field("period")], {
      ring: button(page, "Download Invoices"),
    });

    await page.locator(".page-actions .primary-action:visible").click();
    await page.waitForFunction(() => cur_frm.doc.data_state === "available");
    await tab("Document View").click();
    await d.wait(1000);
    // The still starts between the tick boxes and the row numbers: hide the sliver of a tick box it would cut.
    const ticks = await page.addStyleTag({ content: ".dt-cell--col-0 input { visibility: hidden }" });
    await d.shot("list", [header, cell("Rangrez", 8)], { ring: [cell("Frappe", 5), cell("Rangrez", 5)] });
    await ticks.evaluate((el) => el.remove());

    // Tighter rows, so a whole detail view fits the screen down to its buttons.
    await page.addStyleTag({
      content: ".modal-dialog { margin-top: 12px !important } .modal .table :is(th, td) { padding: 5px 8px !important }",
    });

    const decide = async (name, who, action) => {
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
      await d.shot(name, dialog, { ring: button(dialog, action) });
      await button(dialog, action).click();
      await d.wait(1500);
    };
    await decide("accept", "Frappe", "Accept");
    await settle();
    await decide("reject", "Fulwari", "Reject");
    await settle();
    await decide("pending", "Sonchafa", "Pending");
    await settle();

    // The dialog as it opens in a smaller window, so it fits a still.
    await page.addStyleTag({ content: ".modal-xl { max-width: 920px }" });
    await row("Rangrez").locator("input[type=checkbox]").click();
    await button(page, "Actions").click();
    await page.getByRole("menuitem", { name: "Accept", exact: true }).first().click();
    const input = (name) => dialog.locator(`input[data-fieldname="${name}"]`);
    await input("igst").waitFor();
    await input("igst").fill("1080");
    await input("remarks").fill("Claimed only ₹1,080");
    await d.wait(600);
    await d.shot("credit_note", dialog, { ring: input("igst").locator("xpath=..") });
    await button(dialog, "Confirm & Apply").click();
    await settle().catch(() => {});
    await d.wait(4000);
    await settle();

    await d.shot("upload", [button(page, "Upload Invoices"), field("company_gstin"), page.locator(".action-summary").last()], {
      ring: button(page, "Upload Invoices"),
    });
    const saved = await page.evaluate(() => cur_frm.reconciliation_tabs.data.map((r) => [r.bill_no, r.ims_action, r._inward_supply.declared_igst]));
    const want = { "FT/26-27/0298": "Accepted", "FF/26-27/1187": "Rejected", "SS/26-27/0456": "Pending", "RDS/CN/26-27/021": "Accepted" };
    if (saved.some(([bill, action]) => want[bill] !== action) || !saved.some((r) => r[2] === 1080)) {
      throw new Error(`the page's decisions did not save: ${JSON.stringify(saved)}`);
    }
  },
};
