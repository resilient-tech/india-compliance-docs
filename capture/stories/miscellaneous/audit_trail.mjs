// Stills for the audit trail page: the setting, and the report. The setting is never saved: it cannot be undone. No video.
export default {
  world: "resilient",
  url: "/desk/accounts-settings",
  prepare: null,
  async run(d) {
    const { page } = d;
    d.end();
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    await page.setViewportSize({ width: 1285, height: 1100 });
    await page.getByRole("tab", { name: "Invoice and Billing", exact: true }).click();
    await d.wait(800);
    await d.shot("setting", [
      page.locator(".form-tabs-list:visible").first(),
      page.locator(".form-section:visible", { has: field("enable_audit_trail") }).first(),
    ], {
      pad: 0,
      // The narrow page would break the notification's date at a hyphen.
      phone: { css: "[data-fieldname=enable_audit_trail] .help-box :is(a, b, strong) { white-space: nowrap }" },
    });

    await page.setViewportSize({ width: 1008, height: 1100 });
    await page.evaluate(() =>
      frappe.set_route("query-report", "Audit Trail", { report: "Detailed", date_option: "This Week", doctype: "Sales Invoice" }),
    );
    await page.waitForFunction("frappe.query_report?.report_name === 'Audit Trail' && frappe.query_report.datatable?.getRows().length");
    await d.wait(1500);
    // Remove and narrow columns, as a user does, so the table ends on a whole column.
    await page.evaluate(async () => {
      const dt = frappe.query_report.datatable;
      const index = (name) => dt.getColumns().find((c) => (c.fieldname || c.id) === name)?.colIndex;
      for (const name of ["doctype", "creation_date", "party_type", "remarks"]) {
        dt.columnmanager.removeColumn(index(name));
        // It returns before the table is drawn again.
        await new Promise((done) => setTimeout(done, 500));
      }
      const widths = { date_time: 180, document_name: 165, party_name: 190, amount: 85, created_by: 130, modified_by: 130 };
      for (const [name, width] of Object.entries(widths)) {
        const col = index(name);
        dt.datamanager.updateColumn(col, { width });
        dt.columnmanager.setColumnHeaderWidth(col);
        dt.columnmanager.setColumnWidth(col);
      }
      dt.style.setBodyStyle();
    });
    // Away from the filters, so no tooltip covers the report.
    await page.mouse.move(700, 900);
    await d.wait(1000);
    // The phone still keeps the time, the party, the amount and the last user, so it is a little wider.
    await d.shot("report", [page.locator(".page-head:visible").first(), page.locator(".dt-cell--0-4:visible").first()], {
      pad: 0,
      phone: {
        width: 520,
        css: `${d.noFilters}\n${d.reportColumns({ 1: 165, 3: 150, 4: 70, 6: 105 })}`,
        targets: [page.locator(".page-head:visible").first(), page.locator(".dt-cell--1-4:visible").first()],
      },
    });
  },
};
