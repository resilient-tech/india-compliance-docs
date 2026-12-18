// Stills for tds_configuration.md: one per step or report, on the same August 2026 bills as the video.
export default {
  world: "resilient",
  url: "/desk/tax-withholding-category",
  prepare: "tds.after_threshold",
  async run(d, [firstBill, secondBill]) {
    d.end();
    const { field, page } = d;
    // It spans the form's full width, and names the document on every scroll position.
    const head = page.locator(".page-head:visible").first();
    const row = (table, n = 1) => field(table).locator(".grid-body .grid-row").nth(n - 1);
    // A table row without its vertical padding, so the ring runs along its borders and clears the rows next to it.
    const text = (target) => ({
      boundingBox: async () => {
        const b = await target.boundingBox();
        return { ...b, y: b.y + 6, height: b.height - 12 };
      },
    });
    // Without its right sidebar, the form at 1008 px is exactly one still wide, so no still cuts a word at its edge.
    const open = async (doctype, name, height = 720) => {
      await page.setViewportSize({ width: 1008, height });
      await page.goto(new URL(`/desk/${doctype}/${encodeURIComponent(name)}`, page.url()).href);
      await page.waitForFunction((name) => window.cur_frm?.doc?.name === name, name);
      await page.addStyleTag({ content: ".layout-side-section{display:none!important}" });
      await d.ready();
      await d.wait(600);
    };

    await open("tax-withholding-category", "Payment to Contractors (Individual / HUF) - Individual");
    // The field above the section would show half cut under the title.
    await page.addStyleTag({ content: "[data-fieldname=disable_transaction_threshold]{visibility:hidden}" });
    await d.shot("category", [field("tds_section"), field("rates"), head], {
      ring: text(row("rates")),
      phone: {
        css: [
          d.only("category_name", "tds_section", "rates"),
          d.columns("rates", { tax_withholding_rate: 80, single_threshold: 125, cumulative_threshold: 135 }),
        ].join("\n"),
      },
    });

    await open("supplier", "Chirag Chauhan");
    await page.getByRole("tab", { name: "Tax", exact: true }).click();
    await d.wait(600);
    await d.shot("supplier", [field("gst_category"), field("tax_withholding_category"), head], {
      ring: field("tax_withholding_category"),
      phone: { css: d.only("pan", "gst_category", "tax_withholding_category") },
    });

    await open("purchase-invoice", firstBill);
    await d.shot("tick", [field("supplier"), field("apply_tds"), head], {
      ring: field("apply_tds"),
      phone: { css: d.only("supplier", "posting_date", "apply_tds") },
    });

    await open("purchase-invoice", secondBill, 1000);
    await d.shot("over_threshold", [field("items"), field("taxes"), head], {
      ring: text(row("taxes")),
      phone: {
        css: [
          d.only("items", "taxes"),
          d.columns("items", { item_code: 200, amount: 140 }),
          d.columns("taxes", { account_head: 140, tax_amount: 90, total: 110 }),
        ].join("\n"),
      },
    });
    // A shorter page can scroll the totals above the table out of sight.
    await page.setViewportSize({ width: 1008, height: 720 });
    await page.evaluate(() => cur_frm.fields_dict.section_tax_withholding_entry.collapse(false));
    await d.wait(600);
    await d.shot("entries", [field("tax_withholding_entries"), head], {
      ring: text(row("tax_withholding_entries", 2)),
      phone: {
        css: [d.only("tax_withholding_entries"), d.columns("tax_withholding_entries", { taxable_amount: 170, withholding_amount: 170 })].join("\n"),
      },
    });

    // `columns` is the fields to show and their share of the width, so the table ends on a whole column.
    // `phone` is the columns of the phone still, by index, and their widths.
    const report = async (shot, name, columns, phone) => {
      const query = "from_date=2026-08-01&to_date=2026-08-31";
      await page.setViewportSize({ width: 1020, height: 1000 });
      await page.goto(new URL(`/desk/query-report/${encodeURIComponent(name)}?${query}`, page.url()).href);
      await d.ready();
      await page.locator(".dt-row-0").first().waitFor();
      await page.evaluate((columns) => {
        const { query_report } = frappe;
        const total = Object.values(columns).reduce((sum, width) => sum + width);
        query_report.columns.forEach((c) => {
          c.hidden = !(c.fieldname in columns);
          c.width = Math.floor((columns[c.fieldname] * 900) / total);
        });
        query_report.render_datatable();
      }, columns);
      // Off the filters: a hovered one shows a tooltip.
      await page.mouse.move(640, 900);
      await d.wait(800);
      const last = Object.keys(columns).length;
      const header = (col) => page.locator(`.dt-cell--header.dt-cell--col-${col}`).first();
      const total = (col) => page.locator(`.dt-footer .dt-cell--col-${col}`).first();
      const title = page.locator(".page-head:visible .title-area").first();
      const [first] = Object.keys(phone);
      await d.shot(shot, [title, header(0), header(last), total(last)], {
        pad: 12,
        ring: [text(total(0)), text(total(last))],
        phone: {
          css: `${d.noFilters}\n${d.reportColumns(phone)}`,
          targets: [title, header(first), total(last)],
          ring: [text(total(first)), text(total(last))],
        },
      });
    };
    await report("details", "Tax Withholding Details-India", {
      tds_section: 285, tax_id: 110, party: 125, supplier_invoice_no: 145, total_amount: 130, tax_amount: 105,
    }, { 4: 120, 5: 115, 6: 105 });
    await report("summary", "TDS Computation Summary-India", {
      party: 130, tax_withholding_category: 375, rate: 95, total_amount: 180, tax_amount: 120,
    }, { 1: 120, 4: 115, 5: 105 });
  },
};
