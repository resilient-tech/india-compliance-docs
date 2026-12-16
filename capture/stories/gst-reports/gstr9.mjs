// Stills for the GSTR-9 page from Resilient Tech's 2026-27, as other pages' stories booked it.
// The page's overview stills, also named gstr9_*.png, were taken by hand on a test site with a full year of data.
export default {
  world: "resilient",
  url: "/desk/query-report/GST Tax Rate-wise Summary",
  prepare: null,
  async run(d) {
    const { field, page } = d;
    d.end();

    const company_gstin = "24ABGFR8461H1ZY";
    const year = ["2026-04-01", "2027-03-31"];
    // Keeps the row below the last one out of a still.
    const pad = 10;
    const header = (i) => page.locator(`.dt-cell--header.dt-cell--col-${i}`).first();
    const cell = (i, row) => page.locator(`.dt-row-${row} .dt-cell--col-${i}`).first();
    const footer = (i) => page.locator(`.dt-footer .dt-cell--col-${i}`).first();

    // Opens a report with these filters, its columns narrow enough for one still with their headings in full.
    const report = async (name, filters, widths) => {
      await page.goto(page.url().replace(/\/desk\/.*/, `/desk/query-report/${name}`));
      await d.ready();
      await page.evaluate((f) => frappe.query_report.set_filter_value(f), filters);
      await d.wait(1500);
      await page.locator(".dt-row-0").first().waitFor();
      await d.wait(800);
      await page.evaluate((widths) => {
        frappe.query_report.columns.forEach((c) => (c.width = widths[c.fieldname] ?? c.width));
        frappe.query_report.render_datatable();
      }, widths);
      await d.wait(500);
    };

    const scrollRight = async () => {
      await page.evaluate(() => {
        const body = document.querySelector(".dt-scrollable");
        body.scrollLeft = body.scrollWidth;
      });
      await d.wait(500);
    };

    await report(
      "GST Tax Rate-wise Summary",
      { company_gstin, date_range: year, voucher_type: "Purchase Reverse Charge" },
      { description: 170, taxable_value: 140, cgst_amount: 140, sgst_amount: 140, igst_amount: 140, cess_amount: 140 },
    );
    await d.shot("reverse_charge", [header(0), field("company"), field("voucher_type"), footer(6)], {
      ring: [footer(1), footer(6)],
    });

    await report(
      "GST Advance Detail",
      { from_date: year[0], to_date: year[1], show_for_period: 1, show_summary: 1 },
      {
        payment_entry: 160, customer: 130, customer_name: 155, paid_amount: 115, allocated_amount: 125,
        gst_paid: 100, gst_allocated: 110,
      },
    );
    await d.shot("advance_detail", [header(0), field("company"), field("show_summary"), header(7), footer(7)], {
      ring: [header(6), footer(7)],
    });

    const notes = "Credit/Debit Notes (Registered)";
    await report(
      "GST Sales Register",
      { company_gstin, date_range: year, summary_by: "Summary by Item", invoice_category: notes },
      {},
    );
    // Invoice Type is the last column.
    await scrollRight();
    const type = page.locator(".dt-cell--header", { hasText: "Invoice Type" }).first();
    const typeCell = page.locator(".dt-row-0 .dt-cell", { hasText: "Regular B2B" }).first();
    await d.shot("note_type", [field("invoice_category"), type, typeCell], { pad, ring: [type, typeCell] });

    const byInvoice = { company_gstin, date_range: year, summary_by: "Summary by Invoice", sub_section: "4" };
    const registerWidths = {
      voucher_type: 135, voucher_no: 135, posting_date: 110, gst_category: 150, taxable_value: 115,
      cgst_amount: 110, sgst_amount: 110,
    };
    await report("GST Purchase Register", byInvoice, registerWidths);
    await d.shot("by_invoice", [header(0), field("company"), header(7), cell(7, 5)], {
      pad,
      ring: [header(3), cell(3, 5)],
    });

    await report(
      "GST Purchase Register",
      { ...byInvoice, invoice_sub_category: ["As per rules 42 & 43 of CGST Rules and section 17(5)"] },
      registerWidths,
    );
    await d.shot("reversal", [header(0), field("company"), header(7), cell(7, 0)], {
      pad,
      ring: [header(1), cell(1, 0)],
    });

    await report("Bill of Entry Summary", { from_date: year[0], to_date: year[1] }, {
      bill_of_entry_no: 90, total_assessable_value: 170, total_customs_duty: 150, "Input Tax IGST - RTL": 160,
    });
    await scrollRight();
    const igst = page.locator(".dt-cell--header", { hasText: "Input Tax IGST" }).first();
    const payable = page.locator(".dt-cell--header", { hasText: "Amount Payable" }).first();
    const igstTotal = page.locator(".dt-footer .dt-cell", { hasText: "16,200" }).first();
    await d.shot("bill_of_entry", [field("to_date"), payable, igstTotal], { ring: [igst, igstTotal] });

    await report(
      "HSN-wise-summary of inward supplies",
      { company_gstin, from_date: year[0], to_date: year[1] },
      {
        hsn_code: 95, description: 150, uom: 60, quantity: 118, document_value: 125, tax_rate: 60,
        total_taxable_value: 125, total_igst_amount: 175,
      },
    );
    const lastRow = page.locator(".dt-scrollable .dt-cell--col-4[data-row-index]").last();
    await d.shot("hsn_inward", [header(0), field("from_date"), header(8), footer(8)], { ring: [header(3), lastRow] });
  },
};
