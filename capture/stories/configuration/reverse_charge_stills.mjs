// Stills for "Reverse charge" from Resilient Tech's March 2026: the accounts, the lawyer's ledger and GSTR-3B.
// The video, which books the lawyer's bill, is in reverse_charge.mjs.
export default {
  world: "resilient",
  url: "/desk",
  prepare: "reverse_charge.march_stills",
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
    const tab = (name) => page.getByRole("tab", { name, exact: true }).first();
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
      await d.wait(700);
    };
    const open = async (doctype, name) => {
      await route(`${doctype}/${encodeURIComponent(name)}`);
      await page.waitForFunction((name) => window.cur_frm?.doc?.name === name, name);
      await page.evaluate(() => cur_frm.sidebar?.sidebar?.parent().hide());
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

    // Captures wait in a queue, so one still that fails leaves the others taken. The run fails at the end.
    const failed = [];
    const still = (name, take) => take().catch((e) => failed.push(`${name}: ${e.message}`));

    await still("accounts", async () => {
      await route("gst-settings");
      await page.evaluate(() => cur_frm.sidebar?.sidebar?.parent().hide());
      await tab("Accounts").click();
      await d.wait(700);
      // Wide enough for each account name in full, as a user drags the columns.
      await columns("gst_accounts", { company: 0, account_type: 200, cgst_account: 192, sgst_account: 192, igst_account: 192 });
      const row = (type) => field("gst_accounts").locator(".grid-body .grid-row", { hasText: type }).first();
      await d.shot("accounts", [head, field("gst_accounts")], {
        ring: [text(row("Purchase Reverse Charge")), text(row("Sales Reverse Charge"))],
        // On a phone the row type and its CGST account show the pattern; the full screenshot has all 3 accounts.
        phone: { width: 440, css: d.columns("gst_accounts", { account_type: 180, cgst_account: 200 }) },
      });
    });

    await still("ledger", async () => {
      await route("query-report/General Ledger");
      await page.evaluate((voucher_no) =>
        frappe.query_report.set_filter_value({
          company: "Resilient Tech", from_date: "2026-03-01", to_date: "2026-03-31", voucher_no,
        }), docs.legal);
      // A filter's own change can refresh the report once more, and a refresh resets the columns.
      await d.ready();
      const widths = { posting_date: 130, account: 395, debit: 170, credit: 170 };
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
      const cell = (n, col) => page.locator(`.dt-row-${n} .dt-cell--col-${col}`).first();
      const { rows, first, last } = await page.evaluate(() => {
        const { data } = frappe.query_report;
        const rcm = data.flatMap((r, i) => (`${r.account}`.includes(" RCM ") ? [i] : []));
        return { rows: data.length, first: rcm[0], last: rcm.at(-1) };
      });
      // Without the filters, where the number of the bill is cut, and the Closing row, which is the same as Total.
      await d.shot("ledger", [page.locator(".dt-header").first(), cell(rows - 2, 4)], {
        pad: 12,
        ring: [text(cell(first, 0), 9), text(cell(last, 4), 9)],
        // The phone still leaves out the date, so the account shows in full with its debit and credit.
        phone: { width: 540, css: d.reportColumns({ 2: 255, 3: 110, 4: 110 }), ring: [text(cell(first, 2), 9), text(cell(last, 4), 9)] },
      });
    });

    // CSS for a phone still of a GSTR-3B table: no columns from `from` on, and narrower cells.
    const gstr3bPhone = (from) =>
      `[data-fieldname="gstr3b_form"] :is(td, th):nth-child(n + ${from}) { display: none }\n` +
      `[data-fieldname="gstr3b_form"] :is(td, th) { padding: 6px 4px !important }`;
    await still("gstr3b", async () => {
      await page.setViewportSize({ width: 1008, height: 1100 });
      await open("gstr-3b-report", `GSTR3B-March-2026-24ABGFR8461H1ZY`);
      const form = field("gstr3b_form");
      await form.locator("table").first().waitFor();
      const row = (label) => form.locator("tr", { hasText: label }).first();
      // Each heading of the form on 1 line, such as Integrated Tax.
      await page.addStyleTag({ content: '[data-fieldname="gstr3b_form"] th { white-space: nowrap }' });
      await d.shot("gstr3b_rcm", [form.locator(".gstr3b-report > div").first(), form.locator("table").first()], {
        ring: text(row("Inward Supplies(liable to reverse charge)")),
        // No cess here, so the phone still leaves out that column, and is a little wider so the 3 taxes fit.
        // The text names the taxable value and all 3 taxes, which fit a phone only with their headings on 2 lines.
        phone: { width: 460, css: `${gstr3bPhone(6)}\n[data-fieldname="gstr3b_form"] th { white-space: normal !important }` },
      });
      await d.shot("gstr3b_itc", [form.locator("h5", { hasText: "Eligible ITC" }).first(), row("Net ITC Available")], {
        pad: 12,
        ring: [text(row("Import of services")), text(row("Inward supplies liable to reverse charge (other than"))],
        phone: { css: gstr3bPhone(5) },
      });
    });

    if (failed.length) throw new Error(failed.join("\n"));
  },
};
