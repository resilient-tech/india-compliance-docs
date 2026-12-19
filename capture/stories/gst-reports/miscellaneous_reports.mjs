// One still per report on the reports page. Each report opens on a month that has something to show:
// May 2026 (this page's own documents), October (the GSTR-1 page's sales) or November (the GSTR-3B page's).
// `documents` prepares all 3 months, so the story runs on a new site.
const COMPANY = { company: "Resilient Tech" };
const GSTIN = { company_gstin: "24ABGFR8461H1ZY" };
const MAY = ["2026-05-01", "2026-05-31"];
const OCTOBER = ["2026-10-01", "2026-10-31"];
const NOVEMBER = ["2026-11-01", "2026-11-30"];
const between = ([from_date, to_date]) => ({ from_date, to_date });

// On a page one still wide, the desk cuts the filters and the long rows in the middle of a word. This sizes each
// filter to its text, ends a long row with "...", and gives a button in a cell room for its whole height.
// A long heading on 2 lines, for a phone still that has no room for it on 1.
const HEADS = `
  .dt-cell--header .dt-cell__content { white-space: normal !important; overflow: visible !important; text-overflow: clip !important; height: auto !important; }
  .dt-row-header, .dt-row-header .dt-cell--header { height: auto !important; }
`;

const FIT = `
  .page-form .frappe-control { flex: none; width: auto; max-width: none; }
  .page-form input:not([type="checkbox"]), .page-form select { field-sizing: content; width: auto; max-width: none; }
  .page-form select { padding-right: 30px; }
  .page-form .frappe-control[data-fieldtype="MultiSelectList"] { width: 140px; }
  .dt-tree-node > span:last-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .tooltip { display: none !important; }
  .dt-cell__content:has(button) { padding-top: 2px !important; padding-bottom: 2px !important; }
`;

export default {
  world: "resilient",
  url: "/desk",
  prepare: "miscellaneous_reports.documents",
  async run(d) {
    const { page, field } = d;
    d.end();
    // The report page is then exactly one still wide, so no still cuts a word at its edge.
    await page.setViewportSize({ width: 1008, height: 1100 });
    const head = page.locator(".page-head:visible").first();
    const cell = (row, col) => page.locator(`.dt-row-${row} .dt-cell--col-${col}`).first();
    const footer = (col) => page.locator(`.dt-footer .dt-cell--col-${col}`).first();
    // The whole row from its number to column `last`, without the cells' vertical padding: the ring then runs
    // along the row's borders and clears the rows next to it.
    const text = (cell) => ({
      boundingBox: async () => {
        const b = await cell.boundingBox();
        return { ...b, y: b.y + 6, height: b.height - 12 };
      },
    });
    const row = (n, last) => [text(cell(n, 0)), text(cell(n, last))];
    const totals = (last) => [text(footer(0)), text(footer(last))];
    // The same, from column `first`, for a phone still that leaves out the columns before it.
    const cells = (n, first, last) => [text(cell(n, first)), text(cell(n, last))];
    // The box of a Select filter, without the blank space to its right.
    const select = (name) => field(name).locator("select");

    // `columns` is the fields to show and their share of the width: each header needs about 26 px more than its text.
    // `tick` is a box to click as the reader does: if the story sets it, the report does not hide its filters.
    // `open` folds a tree to its main rows and opens the ones listed. `ring` returns what the text names.
    // `phone` is the phone still: `cols`, the columns it keeps by number and their widths; `filters`, the filters it keeps;
    // and `ring`, when the ring of the full still is on a column it leaves out. Without it, the crop made by hand stays.
    const report = async (shot, name, filters, columns, { ring, open, tick, phone } = {}) => {
      await page.goto(page.url().replace(/\/desk.*/, `/desk/query-report/${name}`));
      await d.ready();
      await page.addStyleTag({ content: FIT });
      await page.evaluate((filters) => frappe.query_report.set_filter_value(filters), filters);
      // A filter's own change can refresh the report once more, and a refresh resets the columns.
      await d.ready();
      if (tick) {
        await field(tick).locator("input").first().click();
        // The pointer stays where it is for the next reports, and a filter under it shows its name.
        await page.mouse.move(1000, 1090);
        await d.ready();
      }
      await page.evaluate(
        ([columns, open]) => {
          const report = frappe.query_report;
          // The label of an empty Select lies over it, so it needs room of its own.
          document.querySelectorAll(".page-form select").forEach((s) => s.value || (s.style.minWidth = "150px"));
          const total = Object.values(columns).reduce((sum, width) => sum + width);
          report.columns.forEach((c) => {
            c.hidden = !(c.fieldname in columns);
            c.width = Math.floor((columns[c.fieldname] * 876) / total);
          });
          report.render_datatable();
          // Room for a row number with 2 digits.
          const { datamanager, columnmanager } = report.datatable;
          datamanager.updateColumn(0, { width: 44 });
          columnmanager.setColumnHeaderWidth(0);
          columnmanager.setColumnWidth(0);
          if (open) {
            report.datatable.rowmanager.setTreeDepth(0);
            open.forEach((row) => report.datatable.rowmanager.openSingleNode(row));
          }
          // Fits the table to its folded rows now, not while the still is taken.
          window.dispatchEvent(new Event("resize"));
          // Version 16's table does not listen for the resize.
          report.datatable.style.setBodyStyle();
        },
        [columns, open],
      );
      await d.wait(800);
      const last = Object.keys(columns).length;
      const rows = await page.evaluate(() => frappe.query_report.data.length);
      const bottom = (await footer(1).count()) ? footer(last) : cell(rows - 1, last);
      if (!phone) return d.shot(shot, [head, bottom], { pad: 12, ring: ring?.(), phone: false });
      const end = Math.max(...Object.keys(phone.cols).map(Number));
      const kept = (phone.filters ?? []).map((f) => `:not([data-fieldname="${f}"])`).join("");
      await d.shot(shot, [head, bottom], {
        pad: 12,
        ring: ring?.(),
        phone: {
          css: `.page-form .frappe-control${kept} { display: none !important }\n${d.reportColumns(phone.cols)}\n${phone.css ?? ""}`,
          targets: [head, (await footer(1).count()) ? footer(end) : cell(rows - 1, end)],
          width: phone.width,
          ring: (phone.ring ?? ring)?.(),
        },
      });
    };

    await report("sales_register", "GST Sales Register", { ...COMPANY, date_range: OCTOBER, summary_by: "Overview" }, {
      description: 278, no_of_records: 123, taxable_value: 122, igst_amount: 118, cgst_amount: 124, sgst_amount: 123,
    }, { ring: () => select("summary_by"), open: [], phone: { width: 500, cols: { 1: 295, 3: 140 }, filters: ["summary_by"] } });

    await report("e_invoice", "e-Invoice Summary", { ...COMPANY, voucher_type: "Sales Invoice", ...between(MAY) }, {
      posting_date: 110, sales_invoice: 150, einvoice_status: 150, customer: 220, base_grand_total: 140,
    }, { ring: () => row(1, 5), phone: { width: 420, cols: { 3: 150, 4: 205 }, ring: () => cells(1, 3, 4) } });

    await report("hsn_outward", "HSN-wise-summary of outward supplies", { ...COMPANY, ...GSTIN, ...between(NOVEMBER), bifurcate_hsn: 1 }, {
      hsn_code: 100, total_taxable_value: 130, total_igst_amount: 190, total_cgst_amount: 168, total_sgst_amount: 180, invoice_type: 120,
    }, { ring: () => field("bifurcate_hsn").locator("label"), phone: { cols: { 1: 100, 2: 130, 6: 110 }, filters: ["bifurcate_hsn"] } });

    await report("advances", "GST Advance Detail", { ...COMPANY, to_date: MAY[1] }, {
      payment_entry: 188, customer_name: 190, paid_amount: 126, gst_paid: 116, gst_allocated: 126, against_voucher: 142,
    }, { ring: () => totals(6), phone: { width: 430, cols: { 3: 126, 4: 112, 5: 126 }, ring: () => [text(footer(3)), text(footer(5))] } });

    await report("purchase_register", "GST Purchase Register", {
      ...COMPANY, date_range: NOVEMBER, filter_by: "ITC Claim Period", sub_section: "4", summary_by: "Overview",
    }, {
      description: 404, no_of_records: 128, igst_amount: 126, cgst_amount: 112, sgst_amount: 118,
    }, { ring: () => row(9, 5), phone: { width: 500, cols: { 1: 300, 3: 135 }, ring: () => cells(9, 1, 3) } });

    // The phone still keeps IGST, which imports carry, and CGST; SGST equals CGST.
    await report("itc_availed", "Summary of ITC Availed", { ...COMPANY, date_range: MAY, filter_by: "ITC Claim Period" }, {
      details: 480, igst_amount: 146, cgst_amount: 126, sgst_amount: 136,
    }, { ring: () => row(3, 4), open: [0], phone: { width: 480, cols: { 1: 140, 2: 151, 3: 126 }, ring: () => cells(3, 1, 3) } });

    // No rate column: the report adds up the rates, so its total means nothing.
    await report("hsn_inward", "HSN-wise-summary of inward supplies", { ...COMPANY, ...GSTIN, ...between(MAY), filter_by: "ITC Claim Period" }, {
      hsn_code: 130, total_taxable_value: 160, total_igst_amount: 215, total_cgst_amount: 190, total_sgst_amount: 193,
    }, { ring: () => row(3, 5), phone: { width: 465, cols: { 1: 100, 2: 125, 3: 175 }, ring: () => cells(3, 1, 3) } });

    await report("account_wise", "GST Account-wise Summary", { ...COMPANY, date_range: MAY, voucher_type: "Purchase" }, {
      account_name: 300, total_amount: 170, total_itc: 180, total_itc_availed: 230,
    }, { ring: () => select("voucher_type"), phone: { width: 550, cols: { 1: 256, 3: 110, 4: 120 }, filters: ["voucher_type"], css: HEADS } });

    await report("bill_of_entry", "Bill of Entry Summary", { ...COMPANY, ...between(MAY) }, {
      bill_of_entry_no: 80, bill_of_entry_date: 110, payment_journal_entry: 200, total_customs_duty: 150, "Input Tax IGST - RT": 155, total_amount_payable: 140,
    }, { ring: () => row(1, 6), phone: { cols: { 1: 90, 3: 250 }, ring: () => cells(1, 1, 3) } });

    await report("balance", "GST Balance", { ...COMPANY, ...between(MAY) }, {
      account: 500, "gstin_24ABGFR8461H1ZY": 250,
    }, { ring: () => totals(2), tick: "show_summary", phone: { width: 440, cols: { 1: 215, 2: 160 }, ring: () => [text(footer(1)), text(footer(2))] } });

    await report("tax_rate", "GST Tax Rate-wise Summary", { ...COMPANY, date_range: MAY, voucher_type: "Purchase Invoice" }, {
      description: 150, taxable_value: 180, cgst_amount: 170, sgst_amount: 170, igst_amount: 170,
    }, { ring: () => row(0, 5), phone: { cols: { 1: 170, 2: 170 }, ring: () => cells(0, 1, 2) } });

    await report("job_work", "GST Job Work Stock Movement", {
      ...COMPANY, ...GSTIN, ...between(MAY), category: "Received back from Job Worker (Table 5A)",
    }, {
      posting_date: 114, original_challan_no: 160, invoice_no: 272, supplier: 136, item_code: 124, qty: 82,
    }, { ring: () => row(0, 6), phone: { width: 450, cols: { 2: 165, 5: 140, 6: 80 }, ring: () => cells(0, 2, 6) } });

    await report("gstin_status", "GSTIN Status", { status: "Cancelled" }, {
      party: 180, gstin: 166, status: 100, last_updated_on: 128, cancelled_date: 134, update_gstin_details_btn: 180,
    }, { phone: { cols: { 1: 200, 5: 140 }, filters: ["status"] } });

    await report("api_usage", "India Compliance API Usage", {
      ...between(OCTOBER), report_by: "Linked Document",
    }, {
      reference_doctype: 200, reference_docname: 220, api_requests_count: 200,
    }, { ring: () => select("report_by"), phone: { width: 440, cols: { 2: 210, 3: 160 }, filters: ["report_by"] } });
  },
};
