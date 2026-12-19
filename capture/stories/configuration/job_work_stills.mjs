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

// A phone still's report headers wrap, so a narrow column still shows its whole name.
// The step names the report, so its title shows in full: the menu buttons beside it go.
const WRAP_HEADS = `
  .dt-cell--header .dt-cell__content { white-space: normal !important; overflow: visible !important; text-overflow: clip !important; height: auto !important; }
  .dt-row-header, .dt-row-header .dt-cell--header { height: auto !important; }
  .page-head .page-actions, .page-head .es-breadcrumbs li:last-child svg { display: none !important; }
  .page-head .title-area, .page-head .es-breadcrumbs, .page-head .es-breadcrumbs > ol, .page-head .es-breadcrumbs__label {
    max-width: none !important; overflow: visible !important; text-overflow: clip !important;
  }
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
    // As a user drags the columns, each account name shows in full.
    await page.evaluate(() => {
      const widths = { charge_type: 140, account_head: 210, rate: 90, tax_amount: 150, base_total: 150 };
      for (const [name, width] of Object.entries(widths)) {
        cur_frm.fields_dict.taxes.grid.wrapper.find(`.grid-static-col[data-fieldname="${name}"]`).css({ width, flex: `0 0 ${width}px` });
      }
    });
    await d.scrollTo(section("taxes_and_charges"), 120);
    await d.wait(400);
    await d.shot("challan", [section("taxes_and_charges"), section("total_taxes")], {
      pad: 0,
      ring: field("taxes_and_charges"),
      phone: { css: d.columns("taxes", { account_head: 190, tax_amount: 130 }) },
    });

    await open(`subcontracting-receipt/${data.receipt}`);
    await page.waitForFunction(() => cur_frm?.doc?.docstatus === 1);
    await page.getByRole("tab", { name: "Other Info", exact: true }).click();
    await d.wait(400);
    const reference = field("doc_references").locator(".grid-body .grid-row").first();
    await d.shot("references", [page.locator(".form-tabs-list:visible").first(), section("doc_references")], {
      pad: 0,
      top: 96,
      ring: slim(reference, 2),
      // A narrow page cuts the tab after Other Info at the edge.
      phone: {
        css: [d.columns("doc_references", { link_doctype: 175, link_name: 150 }), ".form-tabs-list .nav-item:not(:has(.active)) { display: none !important }"].join("\n"),
      },
    });

    // A report has no sidebar, so the page is then exactly one still wide.
    await page.setViewportSize({ width: 1008, height: 1100 });

    // `phone` is the columns of the phone still, by index, and their widths, and the page width that holds them.
    const report = async (shot, category, columns, phone) => {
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
      const kept = Object.keys(phone.columns);
      await d.shot(shot, [head, cell(last)], {
        pad: 12,
        ring: [slim(cell(0)), slim(cell(last))],
        phone: {
          width: phone.width,
          css: [d.reportColumns(phone.columns), WRAP_HEADS].join("\n"),
          targets: [head, cell(kept.at(-1))],
          ring: [slim(cell(kept[0])), slim(cell(kept.at(-1)))],
        },
      });
    };

    // SGST equals CGST, so the report leaves it out and each heading fits on 1 line.
    await report("table_4", "Sent for Job Work (Table 4)", {
      posting_date: 115, invoice_no: 190, item_code: 165, qty: 100, taxable_value: 125, cgst_amount: 126,
    }, { width: 480, columns: { 3: 165, 5: 125, 6: 126 } });
    await report("table_5a", "Received back from Job Worker (Table 5A)", {
      posting_date: 110, original_challan_no: 160, invoice_no: 230, item_code: 160, qty: 100,
    }, { width: 530, columns: { 2: 141, 3: 160, 4: 165 } });
  },
};
