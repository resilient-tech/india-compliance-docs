// Stills for the job work page: the challan's GST, the receipt's original challan and both ITC-04 lists.
// The report gets the half-year of the documents, April to September 2026, so the stills hold after its default moves on.
const hideSandbox = ".ic-sandbox-mode, [data-fieldname] .help-box, .page-head .page-icon-group { display: none !important }";
// As on the reports page: each filter as wide as its text, so no filter is cut in a still one page wide.
const FIT = `
  .page-form .frappe-control { flex: none; width: auto; max-width: none; }
  .page-form input:not([type="checkbox"]), .page-form select { field-sizing: content; width: auto; max-width: none; }
  .page-form select { padding-right: 30px; }
  .tooltip { display: none !important; }
`;

export default {
  world: "aarav",
  url: "/desk",
  prepare: "job_work.received",
  async run(d, data) {
    const { page, field } = d;
    d.end();
    // The sidebar on the right takes 277 px, so the form itself is then exactly one still wide.
    await page.setViewportSize({ width: 1285, height: 1100 });
    const head = page.locator(".page-head:visible").first();
    const section = (name) => page.locator(".form-section:visible", { has: page.locator(`[data-fieldname="${name}"]`) }).first();
    const open = async (route) => {
      await page.goto(new URL(`/desk/${route}`, page.url()).href);
      await d.ready();
      await page.addStyleTag({ content: hideSandbox });
      await d.wait(500);
    };
    // A row of a table without the cells' vertical padding, so the ring runs along its borders.
    const slim = (target, inset = 6) => ({
      boundingBox: async () => {
        const b = await target.boundingBox();
        return { ...b, y: b.y + inset, height: b.height - 2 * inset };
      },
    });

    await open(`stock-entry/${data.challan}`);
    await page.waitForFunction(() => cur_frm?.doc?.docstatus === 1);
    await d.scrollTo(section("taxes_and_charges"), 120);
    await d.wait(400);
    await d.shot("challan", [section("taxes_and_charges"), section("total_taxes")], { pad: 0, ring: field("taxes_and_charges") });

    await open(`subcontracting-receipt/${data.receipt}`);
    await page.waitForFunction(() => cur_frm?.doc?.docstatus === 1);
    await page.getByRole("tab", { name: "Other Info", exact: true }).click();
    await d.wait(400);
    const reference = field("doc_references").locator(".grid-body .grid-row").first();
    await d.shot("references", [page.locator(".form-tabs-list:visible").first(), section("doc_references")], { pad: 0, top: 96, ring: slim(reference, 2) });

    // A report has no sidebar, so the page is then exactly one still wide.
    await page.setViewportSize({ width: 1008, height: 1100 });

    const report = async (shot, category, columns) => {
      await open("query-report/GST Job Work Stock Movement");
      await page.addStyleTag({ content: FIT });
      await page.evaluate((category) => frappe.query_report.set_filter_value({ company_gstin: "24AANCA0000J1Z8", from_date: "2026-04-01", to_date: "2026-09-30", category }), category);
      await d.ready();
      await page.evaluate((columns) => {
        const report = frappe.query_report;
        const total = Object.values(columns).reduce((sum, width) => sum + width);
        report.columns.forEach((c) => {
          c.hidden = !(c.fieldname in columns);
          c.width = Math.floor((columns[c.fieldname] * 876) / total);
        });
        report.render_datatable();
        const { datamanager, columnmanager } = report.datatable;
        datamanager.updateColumn(0, { width: 44 });
        columnmanager.setColumnHeaderWidth(0);
        columnmanager.setColumnWidth(0);
        window.dispatchEvent(new Event("resize"));
        report.datatable.style.setBodyStyle();
      }, columns);
      await d.wait(800);
      const last = Object.keys(columns).length;
      const cell = (col) => page.locator(`.dt-row-0 .dt-cell--col-${col}`).first();
      await d.shot(shot, [head, cell(last)], { pad: 12, ring: [slim(cell(0)), slim(cell(last))] });
    };

    await report("table_4", "Sent for Job Work (Table 4)", {
      posting_date: 116, invoice_no: 140, item_code: 142, qty: 92, taxable_value: 124, cgst_amount: 128, sgst_amount: 128,
    });
    await report("table_5a", "Received back from Job Worker (Table 5A)", {
      posting_date: 110, original_challan_no: 160, invoice_no: 230, item_code: 160, qty: 100,
    });
  },
};
