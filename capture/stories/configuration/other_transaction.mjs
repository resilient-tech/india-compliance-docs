// Stills for "Reverse ITC" (other_transaction.md) and "GST on advances received" (gst_on_advances.md). No video.
// The Journal Entry gives back 10% of the ITC on the office rent. The advance is Tanvi Agro Foods' of December 2026.
export default {
  world: "resilient",
  url: "/desk",
  prepare: "other_transaction.advance_and_invoice",
  async run(d, docs) {
    const { page } = d;
    d.end();
    // A page is then exactly one still wide, and tall enough never to scroll.
    await page.setViewportSize({ width: 1008, height: 1400 });
    // Leaves an unsaved form without the "Leave site?" prompt.
    page.on("dialog", (dialog) => dialog.accept());

    // The control on screen, not a hidden copy on another tab.
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const head = page.locator(".page-head:visible").first();
    const gridRow = (table, idx) => field(table).locator(`.grid-body .grid-row[data-idx="${idx}"]`).first();
    // Without its vertical padding, so the ring runs along the row's borders and clears the rows next to it.
    const text = (row, inset = 6) => ({
      boundingBox: async () => {
        const b = await row.boundingBox();
        return { ...b, y: b.y + inset, height: b.height - 2 * inset };
      },
    });
    const route = async (path) => {
      await page.goto(new URL(`/desk/${path}`, page.url()).href);
      await d.ready();
      // The "Saved" toast and the name of a filter would sit over the page.
      await page.addStyleTag({ content: "#alert-container,.tooltip{display:none!important}" });
    };
    const open = async (doctype, name) => {
      await route(`${doctype}/${encodeURIComponent(name)}`);
      await page.waitForFunction((name) => window.cur_frm?.doc?.name === name, name);
      await page.evaluate(() => cur_frm.sidebar.sidebar.parent().hide());
      await d.wait(700);
    };
    // Set the width of a table's columns, as a user drags them, so no account name is cut; 0 hides a column.
    const columns = (table, widths) =>
      page.evaluate(
        ([table, widths]) => {
          const { wrapper } = cur_frm.fields_dict[table].grid;
          for (const [name, width] of Object.entries(widths)) {
            const css = width ? { width, flex: `0 0 ${width}px` } : { display: "none" };
            wrapper.find(`.grid-static-col[data-fieldname="${name}"]`).css(css);
          }
        },
        [table, widths],
      );
    // Opens a report with only the columns in `widths`, in px. Returns its cells.
    const report = async (name, filters, widths) => {
      await route(`query-report/${name}`);
      await page.evaluate((filters) => frappe.query_report.set_filter_value(filters), filters);
      // A filter's own change can refresh the report once more, and a refresh resets the columns.
      await d.ready();
      await page.evaluate((widths) => {
        const report = frappe.query_report;
        report.columns.forEach((c) => {
          c.hidden = !(c.fieldname in widths);
          c.width = widths[c.fieldname] ?? c.width;
        });
        report.render_datatable();
        window.dispatchEvent(new Event("resize"));
        // Version 16's table does not listen for the resize.
        report.datatable.style.setBodyStyle();
      }, widths);
      await d.wait(800);
      return (n, col) => page.locator(`.dt-row-${n} .dt-cell--col-${col}`).first();
    };

    // Captures wait in a queue, so one still that fails leaves the others taken. The run fails at the end.
    const failed = [];
    const still = (name, take) => take().catch((e) => failed.push(`${name}: ${e.message}`));

    try {
      await still("reversal", async () => {
        // Shown, never saved, so it changes no return.
        await route("journal-entry/new");
        await page.evaluate(async () => {
          await cur_frm.set_value({
            voucher_type: "Reversal Of ITC", ineligibility_reason: "As per rules 42 & 43 of CGST Rules", posting_date: "2026-12-15",
          });
          cur_frm.clear_table("accounts");
          for (const [account, debit, credit] of [["Input Tax CGST", 0, 450], ["Input Tax SGST", 0, 450], ["GST Expense", 900, 0]]) {
            cur_frm.add_child("accounts", {
              account: `${account} - RT`, debit_in_account_currency: debit, credit_in_account_currency: credit, debit, credit,
            });
          }
          cur_frm.refresh_field("accounts");
          // Version 16 keeps it on the form's script.
          if (erpnext.journal_entry.update_totals) erpnext.journal_entry.update_totals(cur_frm);
          else cur_frm.cscript.update_totals(cur_frm.doc);
        });
        await d.wait(1000);
        await d.shot("reversal_type", [head, field("voucher_type"), field("ineligibility_reason"), field("company_gstin")], {
          ring: [field("voucher_type"), field("ineligibility_reason")],
        });
        await d.shot("reversal_accounts", [field("accounts"), field("total_debit"), field("total_credit")], {
          phone: { width: 440, css: d.columns("accounts", { account: 190, debit_in_account_currency: 95, credit_in_account_currency: 95 }) },
        });
      });

      await still("advance", async () => {
        await open("payment-entry", docs.payment);
        // As the form was on the day of the payment, before the invoice used it. Shown, never saved.
        await page.evaluate(() => {
          Object.assign(cur_frm.doc, { references: [], total_allocated_amount: 0, unallocated_amount: cur_frm.doc.paid_amount });
          cur_frm.refresh();
        });
        await d.wait(1000);
        // Net Amount is empty on a Payment Entry.
        await columns("taxes", { charge_type: 150, account_head: 210, net_amount: 0 });
        await d.shot("advance", [field("paid_amount"), field("taxes"), field("total_taxes_and_charges")], {
          ring: field("paid_amount"),
          phone: {
            css: [
              d.only("paid_amount", "taxes", "total_taxes_and_charges"),
              d.columns("taxes", { account_head: 168, rate: 70, tax_amount: 100 }),
            ].join("\n"),
          },
        });
      });

      await still("use_advance", async () => {
        await open("sales-invoice", docs.invoice);
        await page.getByRole("tab", { name: "Payments", exact: true }).first().click();
        await d.wait(700);
        await columns("advances", { reference_name: 220, remarks: 0, difference_posting_date: 0 });
        await d.shot("use_advance", [page.locator(".form-tabs-list:visible").first(), field("advances")], {
          pad: 8,
          ring: text(gridRow("advances", 1)),
          // Wider, so the payment and the amounts fit on 1 line; the long headings take 2.
          phone: { width: 460, css: d.columns("advances", { reference_name: 165, advance_amount: 115, allocated_amount: 115 }) },
        });
      });

      await still("ledger", async () => {
        const cell = await report(
          "General Ledger",
          { company: "Resilient Tech", from_date: "2026-12-01", to_date: "2026-12-15", voucher_no: docs.payment },
          { posting_date: 130, account: 395, debit: 170, credit: 170 },
        );
        const { rows, first, last } = await page.evaluate(() => {
          const { data } = frappe.query_report;
          const reversal = data.flatMap((r, i) => (r.posting_date === "2026-12-12" ? [i] : []));
          return { rows: data.length, first: reversal[0], last: reversal.at(-1) };
        });
        // Without the filters, where the number of the payment is cut, and the Closing row, which is the same as Total.
        await d.shot("ledger", [page.locator(".dt-header").first(), cell(rows - 2, 4)], {
          pad: 12,
          ring: [text(cell(first, 0), 9), text(cell(last, 4), 9)],
          // The tax is a debit, so the phone still leaves out the credit.
          phone: {
            width: 440,
            css: d.reportColumns({ 1: 110, 2: 170, 3: 110 }),
            targets: [page.locator(".dt-header").first(), cell(rows - 2, 3)],
            ring: [text(cell(first, 1), 9), text(cell(last, 3), 9)],
          },
        });
      });

      await still("advance_detail", async () => {
        const cell = await report(
          "GST Advance Detail",
          { company: "Resilient Tech", show_for_period: 1, from_date: "2026-12-01", to_date: "2026-12-15", show_summary: 1 },
          { payment_entry: 190, customer: 190, paid_amount: 120, allocated_amount: 150, gst_paid: 110, gst_allocated: 128 },
        );
        await d.shot("advance_detail", [head, cell(0, 6)], {
          pad: 12,
          ring: [text(cell(0, 0), 8), text(cell(0, 6), 8)],
          // On a phone the filters fill the screen, so the still leaves them out.
          phone: {
            width: 510,
            css: `${d.noFilters}\n${d.reportColumns({ 1: 195, 5: 115, 6: 135 })}`,
            ring: [text(cell(0, 1), 8), text(cell(0, 6), 8)],
          },
        });
      });

      await still("gstr1", async () => {
        const visible = (selector, text) => page.locator(`${selector}:visible`, text ? { hasText: text } : {}).first();
        const pane = (selector, text) => visible(`.gst-return-tabs .tab-pane.active ${selector}`, text);
        await page.setViewportSize({ width: 1008, height: 1100 });
        await route("gstr-1");
        await page.waitForFunction("cur_frm?.__setup_complete && cur_frm.doc.company_gstin");
        await page.evaluate((y) => cur_frm.set_value("year", y), docs.year);
        await field("month_or_quarter").locator("select").selectOption(docs.month);
        await page.waitForFunction("cur_frm.doc.filing_preference === 'Monthly'");
        await visible(".page-actions .primary-action").click();
        await visible(".gst-ledger-difference").waitFor();
        await pane(".data-table").waitFor();
        await visible('.gst-return-tabs [data-fieldname="books_tab"]').click();
        await d.wait(600);
        // Narrow the columns, as a user drags them, so the table ends on a whole column.
        await page.evaluate(() => {
          const widths = {
            description: 268, no_of_records: 104, total_taxable_value: 128, total_igst_amount: 118, total_cgst_amount: 118, total_sgst_amount: 118,
          };
          const dt = cur_frm.gstr1.tabs.books_tab.tabmanager.datatable.datatable;
          for (const c of dt.getColumns()) {
            const width = widths[c.field || c.id];
            if (!width) continue;
            dt.datamanager.updateColumn(c.colIndex, { width });
            dt.columnmanager.setColumnHeaderWidth(c.colIndex);
            dt.columnmanager.setColumnWidth(c.colIndex);
          }
          dt.style.setBodyStyle();
        });
        // Only the advances: other pages' stories have sales in this month too.
        await pane(".dt-cell--col-1 .dt-filter").click();
        await page.keyboard.type("Advances", { delay: 50 });
        await pane(".dt-row", "B2B Regular").waitFor({ state: "hidden" });
        await d.wait(600);
        const last = page.locator(".gst-return-tabs .tab-pane.active .dt-row:visible", { hasText: "Advances Adjusted" }).last();
        // The phone still keeps each section and its taxable value.
        await d.shot("gstr1", [visible(".gst-return-tabs .form-tabs-list"), last.locator(".dt-cell--col-6").first()], {
          pad: 4,
          phone: { width: 460, css: d.reportColumns({ 1: 260, 3: 135 }), targets: [visible(".gst-return-tabs .form-tabs-list"), last.locator(".dt-cell--col-3").first()] },
        });
      });
    } finally {
      // Other pages read this site's year, so take the documents back.
      await page.evaluate(async (undo) => {
        for (const [doctype, name] of undo) await frappe.xcall("frappe.client.cancel", { doctype, name });
      }, docs.undo);
    }
    if (failed.length) throw new Error(failed.join("\n"));
  },
};
