// Stills for reconciling_purchase.md: one per step or case, on the same September 2026 data as the video.
export default {
  world: "resilient",
  url: "/desk/purchase-reconciliation-tool",
  prepare: "reconcile_september",
  async run(d) {
    d.end();
    const { field, page } = d;
    // The form is then exactly one still wide, so no still cuts a word at its edge, and a whole dialog fits.
    await page.setViewportSize({ width: 1008, height: 1100 });
    // Spans the form's full width.
    const head = page.locator(".page-head:visible").first();
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const row = (table, text) => page.locator(`[data-fieldname="${table}"] .dt-scrollable .dt-row`, { hasText: text }).first();
    const cell = (table, col) => page.locator(`[data-fieldname="${table}"] .dt-scrollable .dt-cell--col-${col}`);
    const dialog = page.locator(".modal.show .modal-content").last();
    const button = (scope, name) => scope.locator("button:visible", { hasText: new RegExp(`^\\s*${name}\\s*$`) }).first();
    const compare = (name) => dialog.locator(`tr[data-compare="${name}"]`);
    // A table row without its vertical padding, so the ring runs along the row's borders and clears the rows next to it.
    const text = (row) => ({
      boundingBox: async () => {
        const b = await row.boundingBox();
        return { ...b, y: b.y + 6, height: b.height - 12 };
      },
    });
    // Narrow the columns, as a user drags them, so the summary shows every column whole.
    const fitSummary = () =>
      page.evaluate(() => {
        const widths = {
          match_status: 140, inward_supply_count: 110, purchase_count: 130, taxable_value_difference: 155,
          tax_difference: 140, action_taken: 125,
        };
        const dt = cur_frm.reconciliation_tabs.tabs.summary_tab.datatable.datatable;
        for (const c of dt.getColumns()) {
          const width = widths[c.field || c.id];
          if (!width) continue;
          dt.datamanager.updateColumn(c.colIndex, { width });
          dt.columnmanager.setColumnHeaderWidth(c.colIndex);
          dt.columnmanager.setColumnWidth(c.colIndex);
        }
        dt.style.setBodyStyle();
      });
    const openDetail = async (who) => {
      await row("invoice_data", who).locator(".btn.eye").click();
      await compare("bill_no").waitFor();
      await d.wait(800);
    };
    // Let the toast of the last action go before the next still.
    const settle = () =>
      page.waitForFunction(() => !document.body.innerText.includes("Action applied successfully"), null, { timeout: 20000 });
    const closeDialog = async () => {
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "detached" }).catch(() => d.wait(800));
    };

    await page.evaluate(() => cur_frm.set_value("period", "Custom"));
    await d.wait(400);
    // The banner counts the whole fiscal year's missing 2B downloads; September's 2B is in.
    await page.evaluate(() => {
      cur_frm.doc.__onload.has_missing_2b_documents = false;
      document.querySelector(".gstr2b-alert")?.remove();
      return cur_frm.set_value({ from_date: "2026-09-01", to_date: "2026-09-30" });
    });
    await d.wait(400);

    await button(page.locator(".page-actions"), "Download 2A/2B").click();
    await dialog.locator('[data-fieldname="date_range"] input').waitFor();
    await d.wait(1200);
    await d.shot("download_2b", [head, dialog], {
      ring: [dialog.locator('.frappe-control[data-fieldname="period"]'), dialog.locator('.frappe-control[data-fieldname="date_range"]')],
    });
    await closeDialog();

    await page.locator(".page-actions .primary-action:visible").click();
    await page.waitForFunction(() => cur_frm.doc.data_state === "available");
    await d.wait(1200);
    await fitSummary();
    await d.wait(500);
    await d.shot("match_summary", [head, cell("summary_data", 2).last()], { pad: 8 });

    await tab("Document View").click();
    await d.wait(600);
    await openDetail("Frappe");
    await d.shot("exact_match", [head, dialog]);
    await button(dialog, "Accept").click();
    await d.wait(1500);
    await closeDialog().catch(() => {});

    await settle();
    await openDetail("Atulya");
    await d.shot("mismatch", [head, dialog], { ring: [text(compare("cgst")), text(compare("taxable_value"))] });
    await button(dialog, "Pending").click();
    await d.wait(1500);
    await closeDialog().catch(() => {});

    await settle();
    await openDetail("Rangrez");
    await dialog.locator('[data-copy-field="bill_no"]').check();
    // Off the table: a hovered row greys its text.
    await page.mouse.move(0, 0);
    await d.wait(400);
    // Shown, never clicked: Copy would end the mismatch this still needs on the next run.
    await d.shot("copy", [head, dialog], { ring: text(compare("bill_no")) });
    await closeDialog();

    await tab("Supplier View").click();
    await d.wait(600);
    // The email opens at the bottom of the window: a short window keeps it under the page's title.
    await page.setViewportSize({ width: 1008, height: 720 });
    await row("supplier_data", "Rudra").locator(".btn.mail").click();
    const composer = page.locator(".modal.show .modal-content").last();
    await composer.locator('.frappe-control[data-fieldname="recipients"]').waitFor();
    await d.wait(2000);
    await d.shot("only_in_books_email", [head, composer]);
    await page.keyboard.press("Escape");
    await d.wait(800);
    await page.setViewportSize({ width: 1008, height: 1100 });

    await tab("Document View").click();
    await d.wait(600);
    await openDetail("Ishaara");
    await dialog.locator(".section-head", { hasText: "Link Filters" }).click();
    await d.wait(800);
    await d.shot("only_in_2b", [head, dialog]);
    await closeDialog();

    const invoice = await page.evaluate(() =>
      frappe.db.get_value("Purchase Invoice", { bill_no: "FT/26-27/0412", docstatus: 1 }, "name").then((r) => r.message.name),
    );
    // This form has a sidebar on the right, so the same width of form needs a wider page.
    await page.setViewportSize({ width: 1285, height: 1100 });
    await page.goto(new URL(`/desk/purchase-invoice/${invoice}`, page.url()).href);
    await d.ready();
    const status = field("bill_no").locator(".indicator");
    await status.waitFor();
    // The status has no space above it, so ring the whole field.
    await d.shot("pi_status", [field("supplier"), field("bill_date"), status], { ring: field("bill_no") });
  },
};
