// Stills for the GSTR-9 page from Resilient Tech's 2026-27, as other pages' stories booked it.
export default {
  world: "resilient",
  url: "/desk/query-report/GST Tax Rate-wise Summary",
  // The reverse charge self-invoice story leaves a bill dated today; the year keeps only the world's own.
  prepare: "e_invoice.take_back_self_invoices",
  async run(d) {
    const { page } = d;
    d.end();

    const company_gstin = "24ABGFR8461H1ZY";
    const year = ["2026-04-01", "2027-03-31"];
    const header = (col) => page.locator(`.dt-cell--header.dt-cell--col-${col}`).first();
    const cell = (col, row) => page.locator(`.dt-row-${row} .dt-cell--col-${col}`).first();
    const footer = (col) => page.locator(`.dt-footer .dt-cell--col-${col}`).first();
    // A row of a tree report, from its number to its last column.
    const row = (n, last) => [inner(cell(0, n)), inner(cell(last, n))];
    // A table cell without its padding, so the ring runs along the cell's borders and crosses no text.
    const inner = (cell) => ({
      boundingBox: async () => {
        const b = await cell.boundingBox();
        return { x: b.x + 6, y: b.y + 6, width: b.width - 12, height: b.height - 12 };
      },
    });

    // `columns` is the fields to show and their share of the width, so the table ends on a whole column.
    // `rows` ends the still after that many rows. `open` folds a tree to its main rows and opens the ones listed.
    // `ring` returns what the reader would miss.
    // `phone` is the phone still: `cols`, the columns it keeps by number and their widths; `filters`, the filters it keeps;
    // and `ring`, when the ring of the full still is on a column it leaves out. Without it, the report gets no phone still.
    const report = async (shot, name, filters, columns, { rows, open, ring, phone } = {}) => {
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
      await page.evaluate(([columns, open]) => {
        const report = frappe.query_report;
        const total = Object.values(columns).reduce((sum, width) => sum + width);
        report.columns.forEach((c) => {
          c.hidden = !(c.fieldname in columns);
          c.width = Math.floor((columns[c.fieldname] * 900) / total);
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
        // A filter is 1 width whatever it holds: widen the ones that cut their value, or the name an empty one shows.
        const pen = document.createElement("canvas").getContext("2d");
        document.querySelectorAll(".page-form .frappe-control :is(input, select)").forEach((filter) => {
          // The `font` shorthand comes back empty for this font, so build it from its parts.
          const { fontWeight, fontSize, fontFamily } = getComputedStyle(filter);
          pen.font = `${fontWeight} ${fontSize} ${fontFamily}`;
          const control = filter.closest(".frappe-control");
          const label = frappe.query_report.get_filter(control.dataset.fieldname)?.df.label;
          const text = filter.selectedOptions?.[0]?.text || filter.value || filter.placeholder || label || "";
          const cut = pen.measureText(text).width + (filter.selectedOptions ? 48 : 28) - filter.clientWidth;
          if (cut <= 0 || !filter.clientWidth) return;
          const width = `${Math.ceil(control.offsetWidth + cut)}px`;
          Object.assign(control.style, { flex: "none", width, maxWidth: width });
        });
        // Fits the table to its folded rows and the filters now, not while the still is taken.
        dispatchEvent(new Event("resize"));
        // Version 16's table does not listen for the resize.
        report.datatable.style.setBodyStyle();
      }, [columns, open]);
      // A long row of a tree ends in "...", not in the middle of a letter. A list filter shows its whole name.
      await page.addStyleTag({
        content: `.dt-tree-node > span:last-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
          .page-form .frappe-control[data-fieldtype="MultiSelectList"] { flex: none !important; width: 190px !important; max-width: none !important; }`,
      });
      await d.wait(800);
      const last = Object.keys(columns).length;
      const count = await page.evaluate(() => frappe.query_report.data.length);
      const bottom = !rows && (await footer(1).count()) ? footer(last) : cell(last, Math.min(rows ?? count, count) - 1);
      const title = page.locator(".page-head .title-area").first();
      if (!phone) return d.shot(shot, [title, header(0), header(last), bottom], { pad: rows ? 4 : 12, ring: await ring?.(), phone: false });
      const keep = Object.keys(phone.cols).map(Number);
      const end = Math.max(...keep);
      const phoneBottom = !rows && (await footer(1).count()) ? footer(end) : cell(end, Math.min(rows ?? count, count) - 1);
      const kept = (phone.filters ?? []).map((f) => `:not([data-fieldname="${f}"])`).join("");
      await d.shot(shot, [title, header(0), header(last), bottom], {
        pad: rows ? 4 : 12,
        ring: await ring?.(),
        phone: {
          css: `.page-form .frappe-control${kept} { display: none !important }\n${d.reportColumns(phone.cols)}`,
          targets: [title, header(keep[0]), phoneBottom],
          width: phone.width,
          ring: await (phone.ring ?? ring)?.(),
        },
      });
    };

    await report(
      "sales_register_overview",
      "GST Sales Register",
      { company_gstin, date_range: year, summary_by: "Overview" },
      { description: 275, no_of_records: 126, taxable_value: 124, igst_amount: 120, cgst_amount: 122, sgst_amount: 121 },
      { ring: () => d.field("summary_by").locator("select"), phone: { cols: { 1: 210, 3: 130 }, filters: ["summary_by"] } },
    );

    await report(
      "reverse_charge",
      "GST Tax Rate-wise Summary",
      { company_gstin, date_range: year, voucher_type: "Purchase Reverse Charge" },
      { description: 150, taxable_value: 180, cgst_amount: 170, sgst_amount: 170, igst_amount: 170 },
      { phone: { cols: { 1: 120, 2: 110, 5: 110 }, filters: ["voucher_type"] } },
    );

    await report(
      "advance_detail",
      "GST Advance Detail",
      { from_date: year[0], to_date: year[1], show_for_period: 1, show_summary: 1 },
      { payment_entry: 185, customer_name: 220, paid_amount: 130, gst_paid: 120, gst_allocated: 130 },
      { ring: () => [inner(cell(4, 0)), inner(cell(5, 0))], phone: { width: 500, cols: { 2: 196, 4: 112, 5: 126 } } },
    );

    await report(
      "note_type",
      "GST Sales Register",
      {
        company_gstin, date_range: year, summary_by: "Summary by Item",
        invoice_category: "Credit/Debit Notes (Registered)",
      },
      { posting_date: 120, invoice_no: 160, customer_name: 230, taxable_value: 140, invoice_type: 150 },
      { ring: () => [inner(header(5)), inner(cell(5, 0))], phone: { cols: { 2: 150, 5: 190 } } },
    );

    await report(
      "purchase_register_overview",
      "GST Purchase Register",
      { company_gstin, date_range: year, filter_by: "ITC Claim Period", sub_section: "4", summary_by: "Overview" },
      { description: 390, no_of_records: 136, igst_amount: 130, cgst_amount: 116, sgst_amount: 122 },
      { ring: () => row(0, 5), phone: { cols: { 1: 220, 3: 120 }, ring: () => [inner(cell(1, 0)), inner(cell(3, 0))] } },
    );

    await report(
      "summary_of_itc_availed",
      "Summary of ITC Availed",
      { company_gstin, date_range: year, filter_by: "ITC Claim Period" },
      { details: 460, igst_amount: 150, cgst_amount: 140, sgst_amount: 146 },
      { open: [0], phone: { cols: { 1: 230, 2: 110 } } },
    );

    await report(
      "by_invoice",
      "GST Purchase Register",
      { company_gstin, date_range: year, summary_by: "Summary by Invoice", sub_section: "4" },
      { voucher_type: 135, voucher_no: 145, posting_date: 115, taxable_value: 125, total_tax: 115, invoice_sub_category: 190 },
      { rows: 6, ring: () => [inner(cell(0, 0)), inner(cell(6, 0))], phone: { cols: { 2: 150, 3: 100, 4: 90 }, ring: () => [inner(cell(2, 0)), inner(cell(4, 0))] } },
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
        phone: {
          cols: { 1: 90, 2: 180, 3: 70 },
          ring: async () => {
            const service = await page.evaluate(() =>
              frappe.query_report.data.findIndex((row) => row.uom === "NA" && row.quantity),
            );
            return [inner(cell(1, service)), inner(cell(3, service))];
          },
        },
      },
    );
  },
};
