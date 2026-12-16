// One still per report on the reports page. Each report opens on a month that has something to show:
// May 2026 (this page's own documents), October (the GSTR-1 page's sales) or November (the GSTR-3B page's).
const COMPANY = { company: "Resilient Tech LLP" };
const GSTIN = { company_gstin: "24ABGFR8461H1ZY" };
const MAY = ["2026-05-01", "2026-05-31"];
const OCTOBER = ["2026-10-01", "2026-10-31"];
const NOVEMBER = ["2026-11-01", "2026-11-30"];
const between = ([from_date, to_date]) => ({ from_date, to_date });

export default {
  world: "resilient",
  url: "/desk",
  prepare: "miscellaneous_reports.may",
  async run(d) {
    const { page, field } = d;
    d.end();
    const cell = (row, col) => page.locator(`.dt-row-${row} .dt-cell--col-${col}`).first();
    const header = (col) => page.locator(`.dt-cell--header.dt-cell--col-${col}`).first();
    const footer = (col) => page.locator(`.dt-footer .dt-cell--col-${col}`).first();

    // `columns` is the fields to show and their share of the width. `open` folds a tree to its
    // main rows and opens the ones listed. `ring` returns what the text names.
    const report = async (shot, name, filters, columns, { ring, open } = {}) => {
      await page.goto(page.url().replace(/\/desk.*/, `/desk/query-report/${name}`));
      await d.ready();
      // Narrow enough that the filters wrap inside a still, tall enough for the longest report.
      // A frame recorded while the size changes can undo it; a new height makes Playwright set it again.
      for (let height = 1000; (await page.evaluate(() => innerWidth)) !== 1020; height++) {
        await page.setViewportSize({ width: 1020, height });
        await d.wait(300);
      }
      await page.evaluate((filters) => frappe.query_report.set_filter_value(filters), filters);
      // A filter's own change can refresh the report once more, and a refresh resets the columns.
      await d.ready();
      await page.evaluate(
        ([columns, open]) => {
          const report = frappe.query_report;
          const total = Object.values(columns).reduce((sum, width) => sum + width);
          report.columns.forEach((c) => {
            c.hidden = !(c.fieldname in columns);
            c.width = Math.floor((columns[c.fieldname] * 900) / total);
          });
          report.render_datatable();
          if (open) {
            report.datatable.rowmanager.setTreeDepth(0);
            open.forEach((row) => report.datatable.rowmanager.openSingleNode(row));
          }
          // Fits the table to its folded rows now, not while the still is taken.
          window.dispatchEvent(new Event("resize"));
        },
        [columns, open],
      );
      await d.wait(800);
      const last = Object.keys(columns).length;
      const rows = await page.evaluate(() => frappe.query_report.data.length);
      const bottom = (await footer(1).count()) ? footer(last) : cell(rows - 1, last);
      const title = page.locator(".page-head .title-area").first();
      await d.shot(shot, [title, header(0), header(last), bottom], { pad: 12, ring: ring?.() });
    };

    await report("sales_register", "GST Sales Register", { ...COMPANY, date_range: OCTOBER, summary_by: "Overview" }, {
      description: 290, no_of_records: 110, taxable_value: 130, igst_amount: 125, cgst_amount: 120, sgst_amount: 120,
    }, { ring: () => field("summary_by"), open: [] });

    await report("e_invoice", "e-Invoice Summary", { ...COMPANY, voucher_type: "Sales Invoice", ...between(NOVEMBER) }, {
      posting_date: 110, sales_invoice: 150, einvoice_status: 150, customer: 220, base_grand_total: 140,
    }, { ring: () => cell(0, 3) });

    await report("hsn_outward", "HSN-wise-summary of outward supplies", { ...COMPANY, ...GSTIN, ...between(NOVEMBER), bifurcate_hsn: 1 }, {
      hsn_code: 80, description: 210, total_taxable_value: 125, total_igst_amount: 125, total_cgst_amount: 115, total_sgst_amount: 115, invoice_type: 80,
    }, { ring: () => field("bifurcate_hsn") });

    await report("advances", "GST Advance Detail", { ...COMPANY, to_date: MAY[1] }, {
      payment_entry: 185, customer_name: 190, paid_amount: 130, gst_paid: 120, gst_allocated: 130, against_voucher: 140,
    }, { ring: () => [footer(4), footer(5)] });

    await report("purchase_register", "GST Purchase Register", {
      ...COMPANY, date_range: NOVEMBER, filter_by: "ITC Claim Period", sub_section: "4", summary_by: "Overview",
    }, {
      description: 390, no_of_records: 110, igst_amount: 130, cgst_amount: 120, sgst_amount: 120,
    }, { ring: () => cell(9, 3) });

    await report("itc_availed", "Summary of ITC Availed", { ...COMPANY, date_range: MAY, filter_by: "ITC Claim Period" }, {
      details: 540, igst_amount: 125, cgst_amount: 115, sgst_amount: 115,
    }, { ring: () => [cell(3, 1), cell(3, 4)], open: [0] });

    await report("hsn_inward", "HSN-wise-summary of inward supplies", { ...COMPANY, ...GSTIN, ...between(MAY), filter_by: "ITC Claim Period" }, {
      hsn_code: 110, description: 210, tax_rate: 60, total_taxable_value: 125, total_igst_amount: 180, total_cgst_amount: 160, total_sgst_amount: 170,
    }, { ring: () => [cell(3, 1), cell(3, 4)] });

    await report("account_wise", "GST Account-wise Summary", { ...COMPANY, date_range: MAY, voucher_type: "Purchase" }, {
      account_name: 300, total_amount: 170, total_itc: 180, total_itc_availed: 230,
    }, { ring: () => field("voucher_type") });

    await report("bill_of_entry", "Bill of Entry Summary", { ...COMPANY, ...between(MAY) }, {
      bill_of_entry_no: 80, bill_of_entry_date: 110, payment_journal_entry: 200, total_customs_duty: 150, "Input Tax IGST - RTL": 155, total_amount_payable: 140,
    }, { ring: () => cell(1, 3) });

    await report("balance", "GST Balance", { ...COMPANY, ...between(MAY), show_summary: 1 }, {
      account: 500, "gstin_24ABGFR8461H1ZY": 250,
    }, { ring: () => footer(2) });

    await report("tax_rate", "GST Tax Rate-wise Summary", { ...COMPANY, date_range: MAY, voucher_type: "Purchase Invoice" }, {
      description: 150, taxable_value: 180, cgst_amount: 170, sgst_amount: 170, igst_amount: 170,
    }, { ring: () => [cell(0, 1), cell(0, 2)] });

    await report("job_work", "GST Job Work Stock Movement", {
      ...COMPANY, ...GSTIN, ...between(MAY), category: "Received back from Job Worker (Table 5A)",
    }, {
      posting_date: 115, original_challan_no: 170, invoice_no: 250, supplier: 150, item_code: 130, qty: 70,
    }, { ring: () => cell(0, 2) });

    await report("gstin_status", "GSTIN Status", { status: "Cancelled" }, {
      party_type: 80, party: 190, gstin: 170, status: 100, last_updated_on: 120, cancelled_date: 120, update_gstin_details_btn: 110,
    }, { ring: () => cell(0, 4) });

    await report("api_usage", "India Compliance API Usage", { from_date: "2026-12-01", to_date: "2026-12-16", report_by: "Linked Document" }, {
      reference_doctype: 200, reference_docname: 220, api_requests_count: 200,
    }, { ring: () => field("report_by") });
  },
};
