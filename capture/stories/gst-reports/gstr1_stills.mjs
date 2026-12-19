// Stills for the GSTR-1 page, one per step or case; the video is gstr1.mjs.
// Sandbox refuses the Returns API, so the API-on states load what the portal would send back (world: gstr1_october_portal).
export default {
  world: "resilient",
  url: "/desk/gstr-1",
  prepare: "gstr1_october_portal",
  async run(d, data) {
    d.end();
    const { field, page } = d;
    // The form is then exactly one still wide, so no still cuts a word at its edge, and tall enough never to scroll.
    await page.setViewportSize({ width: 1008, height: 1100 });
    const visible = (selector, text) => page.locator(`${selector}:visible`, text ? { hasText: text } : {}).first();
    const pane = (selector, text) => visible(`.gst-return-tabs .tab-pane.active ${selector}`, text);
    const cell = (col, row) => pane(`.dt-cell--${col}-${row}`);
    const total = (col) => pane(`.dt-row-totalRow .dt-cell--col-${col}`);
    const tab = (name) => visible(`.gst-return-tabs [data-fieldname="${name}_tab"]`);
    const tabButton = (label) => visible(`.gst-return-tabs button[data-label="${encodeURIComponent(label)}"]`);
    const action = (label) => page.locator(".page-head:visible .page-actions").getByRole("button", { name: label, exact: true }).first();
    const status = (text) => page.locator(".page-head:visible").getByText(text, { exact: true }).first();
    const dialog = visible(".modal-dialog .modal-content");
    // Each spans the form's full width.
    const head = visible(".page-head");
    const tabs = visible(".gst-return-tabs .form-tabs-list");
    // A table cell without its vertical padding, so the ring runs along the row's borders and clears the rows next to it.
    const text = (cell) => ({
      boundingBox: async () => {
        const b = await cell.boundingBox();
        return { ...b, y: b.y + 6, height: b.height - 12 };
      },
    });

    // Narrow the columns, as a user drags them, so the table ends on a whole column; the body style refresh also
    // drops the blank rows Collapse All leaves.
    const fit = () =>
      page.evaluate(() => {
        const widths = {
          description: 268, no_of_records: 104, total_taxable_value: 128, total_igst_amount: 118, total_cgst_amount: 118, total_sgst_amount: 118,
          document_date: 110, document_number: 140, customer_gstin: 166, customer_name: 189, document_type: 114, reverse_charge: 137,
          category: 120, error_code: 100, error_message: 332,
        };
        for (const t of Object.values(cur_frm.gstr1.tabs)) {
          const dt = t.tabmanager?.datatable?.datatable;
          if (!dt || !t.tabmanager.wrapper.is(":visible")) continue;
          for (const c of dt.getColumns()) {
            const width = widths[c.field || c.id];
            if (!width) continue;
            dt.datamanager.updateColumn(c.colIndex, { width });
            dt.columnmanager.setColumnHeaderWidth(c.colIndex);
            dt.columnmanager.setColumnWidth(c.colIndex);
          }
          dt.style.setBodyStyle();
        }
      });
    // Returns the button that closes the table, to end a still on.
    const collapse = async () => {
      await pane("button", "Collapse All").click();
      await fit();
      await d.wait(500);
      // On version 16, Collapse All can stay in place after a click; the still then ends on it.
      const expand = pane("button", "Expand All");
      return (await expand.count()) ? expand : pane("button", "Collapse All");
    };

    const api = (on) =>
      page.evaluate((on) => {
        Object.assign(gst_settings, { sandbox_mode: on ? 0 : 1, enable_gstr_1_api: on });
        cur_frm.set_df_property("filing_preference", "read_only", on);
        cur_frm.refresh();
      }, on ? 1 : 0);

    // The form as the GSTR-1 API leaves it, for a state the portal would have produced.
    const show = async (state) => {
      await api(true);
      await page.evaluate((s) => {
        cur_frm.doc.__gst_data = s;
        cur_frm.trigger("load_gstr1_data");
      }, data[state]);
      await page.waitForFunction((s) => cur_frm.gstr1.status === s, data[state].status);
      await page.evaluate(() => cur_frm.refresh());
      await d.wait(1000);
    };

    await page.waitForFunction("cur_frm?.__setup_complete && cur_frm.doc.company_gstin");
    // The form defaults to this year; the world's sales are in data.year.
    await page.evaluate((y) => cur_frm.set_value("year", y), data.year);
    await field("month_or_quarter").locator("select").selectOption(data.month);
    await page.waitForFunction("cur_frm.doc.filing_preference === 'Monthly'");
    await api(true);
    await d.wait(500);
    await d.shot("month", [head, field("month_or_quarter")], { ring: field("month_or_quarter") });

    // --- Without the API: sandbox, as in the video ---
    await api(false);
    await visible(".page-actions .primary-action").click();
    await visible(".gst-ledger-difference").waitFor();
    await pane(".data-table").waitFor();
    await tab("filed").click();
    await tabButton("Download JSON").click();
    await visible(".modal-dialog .modal-title", "Download JSON").waitFor();
    await d.wait(600);
    await d.shot("json", [head, dialog]);
    await page.keyboard.press("Escape");
    await d.wait(500);

    // --- With the GSTR-1 API on ---
    await show("unfiled");
    await tab("books").click();
    await fit();
    await d.wait(500);
    // On a phone the GST accounts sit above the tabs, so the phone still starts at the tabs and keeps each section's name and value.
    await d.shot("books", [head, cell(1, 6)], {
      pad: 4,
      phone: { width: 490, css: d.reportColumns({ 1: 285, 3: 140 }), targets: [tabs, cell(1, 6)] },
    });

    await visible("a.description", "B2B Regular").click();
    await pane(".dt-cell__content", data.karnataka).waitFor();
    await fit();
    await d.wait(500);
    // The phone still keeps the invoice and the customer the text names.
    await d.shot("b2b", [tabs, cell(6, 1)], { phone: { width: 430, css: d.reportColumns({ 2: 150, 4: 210 }), targets: [tabs, cell(4, 1)] } });
    // Version 16 has no icon font, so its back arrow is empty and has no size to click.
    await page.evaluate(() => $(".tab-back-button:visible").first().trigger("click"));
    await d.wait(500);

    const closeButton = await collapse();
    // The time the books were computed sits under the table, so the still ends below it, not across it.
    const computed = visible(".gst-return-tabs .tab-pane.active").getByText(/^Created /).first();
    // On a phone the GST accounts sit above the tabs; the still keeps the Total Liability row and its 3 taxes, which the text compares with them.
    await d.shot("ledgers", [tabs, visible(".gst-ledger-difference"), closeButton, computed], {
      pad: 8,
      ring: [text(total(0)), text(total(6))],
      phone: {
        width: 540,
        css: [d.reportColumns({ 1: 135, 4: 112, 5: 112, 6: 112 }), ".gst-return-tabs .tab-pane.active .dt-scrollable { display: none !important }"].join("\n"),
        targets: [visible(".gst-ledger-difference"), tabs, closeButton, computed],
        ring: [text(total(1)), text(total(6))],
      },
    });

    await tab("reconcile").click();
    await pane(".tab-title-text", "Books vs Unfiled").waitFor();
    await d.wait(800);
    await d.shot("reconcile", [tabs, await collapse()], {
      pad: 8,
      ring: [text(cell(0, 0)), text(cell(6, 4))],
      phone: { width: 460, css: d.reportColumns({ 1: 265, 3: 130 }), ring: [text(cell(1, 0)), text(cell(3, 4))] },
    });

    await tab("filed").click();
    await d.wait(500);
    await fit();
    // A narrow page hides the button, so this still has no phone copy; its crop made by hand stays.
    await d.shot("mark_filed", [tabs, pane(".dt-header")], { pad: 2, ring: tabButton("Mark as Filed"), phone: false });

    // Submitting an October invoice now would send this note from the server; deliver it without one.
    await page.evaluate((period) => {
      const filters = { company_gstin: cur_frm.doc.company_gstin, period };
      frappe.realtime.socket.listeners("is_not_latest_gstr1_data").forEach((f) => f({ filters }));
    }, `${String(new Date(`${data.month} 1`).getMonth() + 1).padStart(2, "0")}${data.year}`);
    await visible(".form-message.orange").waitFor();
    await d.wait(400);
    // On a phone the message runs under its close button.
    await d.shot("changed", [head, field("month_or_quarter")], { phone: { css: ".form-message { padding-right: 44px !important }" } });
    await page.evaluate(() => cur_frm.set_intro(""));

    await show("errors");
    await tab("errors").click();
    await fit();
    await d.wait(600);
    await d.shot("errors", [tabs, cell(5, 0)], {
      ring: [text(cell(0, 0)), text(cell(5, 0))],
      // Wider, so the code and the invoice each show in full; the message is a sentence, so it takes 2 lines.
      phone: {
        width: 480,
        css: [
          d.reportColumns({ 2: 101, 3: 170, 4: 145 }),
          ".dt-cell__content--col-3 { white-space: normal !important; height: auto !important } .dt-row, .dt-row .dt-cell { height: auto !important }",
        ].join("\n"),
        targets: [tabs, cell(4, 0)],
        ring: [text(cell(2, 0)), text(cell(4, 0))],
      },
    });

    await show("ready");
    // On a phone the File tab sits far below, so the phone still ends at the period, as the uploaded one does.
    await d.shot("ready", [head, tab("filed")], { ring: status("Ready to File"), phone: { targets: [head, field("month_or_quarter")] } });
    // Only the confirmation: Escape cancels, so nothing reaches the portal.
    await action("Reset").click();
    await visible(".modal-dialog .modal-content", "reset").waitFor();
    await d.wait(600);
    await d.shot("reset", [head, dialog]);
    await page.keyboard.press("Escape");
    await d.wait(500);

    await show("uploaded");
    await d.shot("uploaded", [head, field("month_or_quarter")], { ring: status("Uploaded") });

    await show("filed");
    await d.shot("filed", [head, field("month_or_quarter")], { ring: status("Filed") });

    // This form has a sidebar on the right, so the same width of form needs a wider page.
    await page.setViewportSize({ width: 1285, height: 1100 });
    // Ticked to show the fields, never saved: the site stays in sandbox.
    await page.evaluate(() => frappe.set_route("Form", "GST Settings"));
    await page.waitForFunction("cur_frm?.doctype === 'GST Settings' && !!cur_frm.fields_dict.restrict_changes_after_gstr_1");
    await d.wait(800);
    await page.evaluate(() =>
      cur_frm.set_value({ enable_gstr_1_api: 1, restrict_changes_after_gstr_1: 1, role_allowed_to_modify: "Accounts Manager" }),
    );
    await d.wait(800);
    await d.shot("lock", page.locator(".form-section:visible", { has: field("restrict_changes_after_gstr_1") }).first(), {
      pad: 0,
      ring: [field("restrict_changes_after_gstr_1"), field("role_allowed_to_modify")],
    });
  },
};
