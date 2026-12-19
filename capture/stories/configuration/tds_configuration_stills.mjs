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
    // Set the width of a table's columns, as a user drags them, so no name or heading is cut; 0 hides a column.
    const columns = (table, widths) =>
      page.evaluate(
        ([table, widths]) => {
          for (const [name, width] of Object.entries(widths)) {
            const css = width ? { width, flex: `0 0 ${width}px` } : { display: "none" };
            cur_frm.fields_dict[table].grid.wrapper.find(`.grid-static-col[data-fieldname="${name}"]`).css(css);
          }
        },
        [table, widths],
      );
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
    // The rate and both thresholds in full; the group is empty and the text names no end date.
    await columns("rates", { from_date: 105, to_date: 0, tax_withholding_group: 0, tax_withholding_rate: 170, cumulative_threshold: 175, single_threshold: 180 });
    await d.shot("category", [field("tds_section"), field("rates"), head], {
      ring: text(row("rates")),
      // Wider, so the category's whole name fits beside the back arrow; the long headings take 2 lines.
      phone: {
        width: 480,
        css: [
          d.only("category_name", "tds_section", "rates"),
          d.columns("rates", { tax_withholding_rate: 125, cumulative_threshold: 125, single_threshold: 125 }),
        ].join("\n"),
      },
    });

    await open("supplier", "Chirag Chauhan");
    await page.getByRole("tab", { name: "Tax", exact: true }).click();
    await d.wait(600);
    await d.shot("supplier", [field("gst_category"), field("tax_withholding_category"), head], {
      ring: field("tax_withholding_category"),
      // A little wider, so the whole name of the category fits in its field.
      phone: { width: 450, css: d.only("pan", "gst_category", "tax_withholding_category") },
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
          d.columns("taxes", { account_head: 135, tax_amount: 100, total: 100 }),
        ].join("\n"),
      },
    });
    // A shorter page can scroll the totals above the table out of sight.
    await page.setViewportSize({ width: 1008, height: 720 });
    await page.evaluate(() => cur_frm.fields_dict.section_tax_withholding_entry.collapse(false));
    // The category and the amounts' headings in full; the empty group and the bill go.
    await columns("tax_withholding_entries", { tax_withholding_category: 350, taxable_amount: 160, tax_rate: 80, withholding_amount: 140, tax_withholding_group: 0, taxable_name: 0 });
    await d.wait(600);
    await d.shot("entries", [field("tax_withholding_entries"), head], {
      ring: text(row("tax_withholding_entries", 2)),
      phone: {
        css: [d.only("tax_withholding_entries"), d.columns("tax_withholding_entries", { taxable_amount: 170, withholding_amount: 170 })].join("\n"),
      },
    });

    // `columns` is the fields to show and their share of the width, so the table ends on a whole column.
    // `phone` is the columns of the phone still, by index, and their widths; `phoneWidth` the page width that holds them.
    const report = async (shot, name, columns, phone, phoneWidth) => {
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
          width: phoneWidth,
          css: `${d.noFilters}\n${d.reportColumns(phone)}`,
          targets: [title, header(first), total(last)],
          ring: [text(total(first)), text(total(last))],
        },
      });
    };
    // The PAN is in the supplier's own still, so this report leaves it out and each section and heading fits.
    await report("details", "Tax Withholding Details-India", {
      tds_section: 290, party: 135, supplier_invoice_no: 170, total_amount: 145, tax_amount: 110,
    }, { 3: 170, 4: 145, 5: 110 }, 485);
    // The category's whole name needs the room of the rate column, which the category's own still shows.
    await report("summary", "TDS Computation Summary-India", {
      party: 125, tax_withholding_category: 410, total_amount: 167, tax_amount: 115,
    }, { 1: 135, 3: 175, 4: 110 }, 485);
  },
};
