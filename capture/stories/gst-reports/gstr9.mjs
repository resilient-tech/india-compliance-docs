// Stills for the GSTR-9 page from Resilient Tech's 2026-27, as other pages' stories booked it.
// The page's 3 overview stills, also named gstr9_*.png, were taken by hand on a test site with a full year of data.
export default {
  world: "resilient",
  url: "/desk/query-report/GST Tax Rate-wise Summary",
  prepare: null,
  async run(d) {
    const { page } = d;
    d.end();

    const company_gstin = "24ABGFR8461H1ZY";
    const year = ["2026-04-01", "2027-03-31"];
    const header = (col) => page.locator(`.dt-cell--header.dt-cell--col-${col}`).first();
    const cell = (col, row) => page.locator(`.dt-row-${row} .dt-cell--col-${col}`).first();
    const footer = (col) => page.locator(`.dt-footer .dt-cell--col-${col}`).first();
    // A table cell without its padding, so the ring runs along the cell's borders and crosses no text.
    const inner = (cell) => ({
      boundingBox: async () => {
        const b = await cell.boundingBox();
        return { x: b.x + 6, y: b.y + 6, width: b.width - 12, height: b.height - 12 };
      },
    });

    // `columns` is the fields to show and their share of the width, so the table ends on a whole column.
    // `rows` ends the still after that many rows. `ring` returns what the reader would miss.
    const report = async (shot, name, filters, columns, { rows, ring } = {}) => {
      await page.goto(page.url().replace(/\/desk\/.*/, `/desk/query-report/${name}`));
      await d.ready();
      // Narrow enough that the filters wrap inside a still, tall enough for the longest report.
      // A frame recorded while the size changes can undo it; a new height makes Playwright set it again.
      for (let height = 1000; (await page.evaluate(() => innerWidth)) !== 1020; height++) {
        await page.setViewportSize({ width: 1020, height });
        await d.wait(300);
      }
      await page.evaluate((f) => frappe.query_report.set_filter_value(f), filters);
      // A filter's own change can refresh the report once more, and a refresh resets the columns.
      await d.ready();
      await page.evaluate((columns) => {
        const report = frappe.query_report;
        const total = Object.values(columns).reduce((sum, width) => sum + width);
        report.columns.forEach((c) => {
          c.hidden = !(c.fieldname in columns);
          c.width = Math.floor((columns[c.fieldname] * 900) / total);
        });
        report.render_datatable();
      }, columns);
      await d.wait(800);
      const last = Object.keys(columns).length;
      const count = await page.evaluate(() => frappe.query_report.data.length);
      const bottom = !rows && (await footer(1).count()) ? footer(last) : cell(last, Math.min(rows ?? count, count) - 1);
      const title = page.locator(".page-head .title-area").first();
      await d.shot(shot, [title, header(0), header(last), bottom], { pad: rows ? 4 : 12, ring: await ring?.() });
    };

    await report(
      "reverse_charge",
      "GST Tax Rate-wise Summary",
      { company_gstin, date_range: year, voucher_type: "Purchase Reverse Charge" },
      { description: 150, taxable_value: 180, cgst_amount: 170, sgst_amount: 170, igst_amount: 170 },
    );

    await report(
      "advance_detail",
      "GST Advance Detail",
      { from_date: year[0], to_date: year[1], show_for_period: 1, show_summary: 1 },
      { payment_entry: 185, customer_name: 220, paid_amount: 130, gst_paid: 120, gst_allocated: 130 },
      { ring: () => [inner(cell(4, 0)), inner(cell(5, 0))] },
    );

    await report(
      "note_type",
      "GST Sales Register",
      {
        company_gstin, date_range: year, summary_by: "Summary by Item",
        invoice_category: "Credit/Debit Notes (Registered)",
      },
      { posting_date: 110, invoice_no: 150, customer_name: 210, is_reverse_charge: 150, taxable_value: 125, invoice_type: 130 },
      { ring: () => [inner(header(6)), inner(cell(6, 0))] },
    );

    await report(
      "by_invoice",
      "GST Purchase Register",
      { company_gstin, date_range: year, summary_by: "Summary by Invoice", sub_section: "4" },
      { voucher_type: 135, voucher_no: 145, posting_date: 115, taxable_value: 125, total_tax: 115, invoice_sub_category: 190 },
      { rows: 6, ring: () => [inner(cell(0, 0)), inner(cell(6, 0))] },
    );

    await report(
      "hsn_inward",
      "HSN-wise-summary of inward supplies",
      { company_gstin, from_date: year[0], to_date: year[1] },
      { hsn_code: 95, description: 210, uom: 65, quantity: 125, tax_rate: 60, total_taxable_value: 130, total_igst_amount: 175 },
      {
        ring: async () => {
          const service = await page.evaluate(() =>
            frappe.query_report.data.findIndex((row) => row.uom === "NA" && row.quantity),
          );
          return [inner(cell(0, service)), inner(cell(7, service))];
        },
      },
    );
  },
};
