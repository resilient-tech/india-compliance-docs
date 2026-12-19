// Stills for reconciling_purchase.md, on the same September 2026 data as the video. The last 3 are for its auto
// reconciliation section and purchase_reconciliation_setup.md.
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
    // Narrow the columns, as a user drags them, so the summary shows every column.
    const fitSummary = () =>
      page.evaluate(() => {
        const widths = {
          match_status: 130, inward_supply_count: 104, purchase_count: 124, taxable_value_difference: 162,
          tax_difference: 148, action_taken: 136,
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
      // Version 16 has no icon font, so the eye button has no size to click; the event still reaches it.
      await row("invoice_data", who).locator(".btn.eye").dispatchEvent("click");
      await compare("bill_no").waitFor();
      // Each row's name on 1 line, such as ITC Claim Period (Books).
      await page.addStyleTag({ content: ".modal-content table.table-bordered th { white-space: nowrap }" });
      await d.wait(800);
    };
    // At 400 px the dialog's table runs past its edge, so a phone gets the whole dialog of the wide page.
    const wholeDialog = { crop: true, width: 580, targets: [dialog] };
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
    // Off the Generate button: a hovered button is grey.
    await page.mouse.move(0, 0);
    await d.wait(500);
    // At 400 px the summary cuts its columns, so this still has no phone copy; its crop made by hand stays.
    await d.shot("match_summary", [head, cell("summary_data", 2).last()], { pad: 8, phone: false });

    await tab("Document View").click();
    await d.wait(600);
    await openDetail("Frappe");
    await d.shot("exact_match", [head, dialog], { phone: wholeDialog });
    await button(dialog, "Accept").click();
    await d.wait(1500);
    await closeDialog().catch(() => {});

    await settle();
    await openDetail("Atulya");
    await d.shot("mismatch", [head, dialog], { ring: [text(compare("cgst")), text(compare("taxable_value"))], phone: wholeDialog });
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
    await d.shot("copy", [head, dialog], { ring: text(compare("bill_no")), phone: wholeDialog });
    await closeDialog();

    await tab("Supplier View").click();
    await d.wait(600);
    // The email opens at the bottom of the window: a short window keeps it under the page's title.
    await page.setViewportSize({ width: 1008, height: 720 });
    // Version 16 names the button envelope.
    await row("supplier_data", "Rudra").locator(".btn.mail, .btn.envelope").dispatchEvent("click");
    const composer = page.locator(".modal.show .modal-content").last();
    await composer.locator('.frappe-control[data-fieldname="recipients"]').waitFor();
    // The click on the email icon scrolled the table to the right, over the supplier names.
    await page.locator('[data-fieldname="supplier_data"] .dt-scrollable').evaluate((table) => (table.scrollLeft = 0));
    // Full screen, as a user does, so the subject and the title show in full. It is then 40 px narrower than the window.
    await composer.getByRole("button", { name: "Full screen" }).click();
    await page.setViewportSize({ width: 1000, height: 720 });
    // Off the buttons: a hovered button is grey.
    await page.mouse.move(5, 700);
    await d.wait(2000);
    // A phone line holds no more than half the subject, so the phone still keeps the address and the message.
    await d.shot("only_in_books_email", composer, {
      phone: { css: ".email-composer-modal :is(.modal-title, .email-composer-subject-row) { display: none !important }" },
    });
    await page.keyboard.press("Escape");
    await d.wait(800);
    await page.setViewportSize({ width: 1008, height: 1100 });

    await tab("Document View").click();
    await d.wait(600);
    await openDetail("Ishaara");
    await dialog.locator(".section-head", { hasText: "Link Filters" }).click();
    await d.wait(800);
    await d.shot("only_in_2b", [head, dialog], { phone: wholeDialog });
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

    // Auto reconciliation: the download that starts a login for every GSTIN.
    await page.setViewportSize({ width: 1008, height: 1100 });
    await page.goto(new URL("/desk/purchase-reconciliation-tool", page.url()).href);
    await d.ready();
    await button(page.locator(".page-actions"), "Download 2A/2B").click();
    const period = dialog.locator('.frappe-control[data-fieldname="period"]');
    await period.locator("select").selectOption("Last Month");
    await d.wait(1200);
    await d.shot("download_all", [head, dialog], { ring: period });

    // Wide enough for the whole Credentials table, with the form's sidebar outside the still.
    await page.setViewportSize({ width: 1280, height: 1100 });
    await page.goto(new URL("/desk/gst-settings", page.url()).href);
    await d.ready();
    const tabs = page.locator(".form-tabs-list");
    // Shown, never saved.
    await page.evaluate(() => {
      const days = ["monday", "wednesday", "thursday", "friday", "saturday", "sunday"];
      return cur_frm.set_value({
        enable_auto_reconciliation: 1,
        inward_supply_period: 2,
        reconcile_on_tuesday: 1,
        ...Object.fromEntries(days.map((day) => [`reconcile_on_${day}`, 0])),
      });
    });
    await tab("Purchase Reconciliation").click();
    await d.wait(800);
    // A tight pad starts the still under the page title, which version 16 puts just above the tabs.
    await d.shot("auto_days", [tabs, field("reconcile_on_thursday"), field("reconcile_on_friday")], {
      pad: 12,
      ring: field("reconcile_on_tuesday"),
      phone: { pad: 4 },
    });

    // purchase_reconciliation_setup.md: the Returns row next to the e-Invoice row, so the 2 usernames differ.
    await page.evaluate(() => {
      const { company, gstin } = cur_frm.doc.credentials[0];
      cur_frm.add_child("credentials", { company, gstin, service: "Returns", username: "resilient.gst" });
      cur_frm.refresh_field("credentials");
    });
    await tab("Credentials").click();
    await d.wait(800);
    await d.shot("credentials", [tabs, field("credentials")], {
      pad: 12,
      ring: text(field("credentials").locator('.grid-row[data-idx="2"]')),
      phone: { pad: 4, width: 540, css: d.columns("credentials", { company: 115, service: 155, username: 120, password: 88 }) },
    });
  },
};
