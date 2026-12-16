// Stills for the GSTR-1 page, one per step or case; the video is gstr1.mjs.
// Sandbox refuses the Returns API, so the API-on states load what the portal would send back (world: gstr1_october_portal).
export default {
  world: "resilient",
  url: "/desk/gstr-1",
  prepare: "gstr1_october_portal",
  async run(d, data) {
    // render.py needs at least 1 s of video, even for a stills-only story.
    await d.wait(1000);
    d.end();
    const { field, page } = d;
    const visible = (selector, text) => page.locator(`${selector}:visible`, text ? { hasText: text } : {}).first();
    const pane = (selector, text) => visible(`.gst-return-tabs .tab-pane.active ${selector}`, text);
    const cell = (col, row) => pane(`.dt-cell--${col}-${row}`);
    const header = (text) => pane(".dt-row-header .dt-cell--header", text);
    const tab = (name) => visible(`.gst-return-tabs [data-fieldname="${name}_tab"]`);
    const tabButton = (label) => visible(`.gst-return-tabs button[data-label="${encodeURIComponent(label)}"]`);
    const action = (label) => page.locator(".page-head:visible .page-actions").getByRole("button", { name: label, exact: true }).first();
    const status = (text) => page.locator(".page-head:visible").getByText(text, { exact: true }).first();

    // Narrow the summary's columns, as a user drags them, so IGST, CGST and SGST fit a 960 px still; the body
    // style refresh also drops the blank rows Collapse All leaves.
    const fit = () =>
      page.evaluate(() => {
        const widths = { description: 280, total_taxable_value: 150, total_igst_amount: 120, total_cgst_amount: 120, total_sgst_amount: 120 };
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

    // The form as the GSTR-1 API leaves it, for a state the portal would have produced.
    const show = async (state) => {
      await page.evaluate((s) => {
        Object.assign(gst_settings, { sandbox_mode: 0, enable_gstr_1_api: 1 });
        cur_frm.set_df_property("filing_preference", "read_only", 1);
        cur_frm.doc.__gst_data = s;
        cur_frm.trigger("load_gstr1_data");
      }, data[state]);
      await page.waitForFunction((s) => cur_frm.gstr1.status === s, data[state].status);
      await page.evaluate(() => cur_frm.refresh());
      await d.wait(1000);
    };

    // --- Books, as in the video: sandbox, no API ---
    await page.waitForFunction("cur_frm?.__setup_complete && cur_frm.doc.company_gstin");
    // The form defaults to this year; the world's sales are in data.year.
    await page.evaluate((y) => cur_frm.set_value("year", y), data.year);
    await field("month_or_quarter").locator("select").selectOption(data.month);
    await page.waitForFunction("cur_frm.doc.filing_preference === 'Monthly'");
    await visible(".page-actions .primary-action").click();
    await visible(".gst-ledger-difference").waitFor();
    await pane(".data-table").waitFor();
    await d.wait(800);
    await fit();
    await d.wait(300);

    await d.shot("books", [field("month_or_quarter"), header(""), header("SGST"), cell(1, 6)], {
      pad: 8,
      ring: [cell(1, 0), cell(1, 5)],
    });

    await visible("a.description", "B2B Regular").click();
    await pane(".dt-cell__content", data.karnataka).waitFor();
    await d.wait(500);
    await d.shot("b2b", [tab("books"), header(""), header("Reverse Charge"), cell(6, 1)], {
      ring: [cell(1, 0), cell(5, 1)],
    });
    await visible(".tab-back-button").click();
    await d.wait(500);

    await visible(".gst-return-tabs .tab-pane.active button", "Collapse All").click();
    await fit();
    await d.wait(500);
    const cards = page.locator(".gst-ledger-difference .flex > div");
    await d.shot("ledgers", [cards.nth(0), cards.nth(2), header(""), pane(".dt-row-totalRow .dt-cell--col-6")], {
      pad: 40,
      ring: [pane(".dt-row-totalRow .dt-cell--col-1"), pane(".dt-row-totalRow .dt-cell--col-6")],
    });

    await tab("filed").click();
    await tabButton("Download JSON").click();
    await visible(".modal-dialog .modal-title", "Download JSON").waitFor();
    await d.wait(600);
    await d.shot("json", visible(".modal-dialog .modal-content"), {
      ring: visible('.modal-dialog [data-fieldname="sections"]'),
    });
    await page.keyboard.press("Escape");
    await d.wait(500);

    // Submitting an October invoice now would send this note from the server; deliver it without one.
    await page.evaluate((period) => {
      const filters = { company_gstin: cur_frm.doc.company_gstin, period };
      frappe.realtime.socket.listeners("is_not_latest_gstr1_data").forEach((f) => f({ filters }));
    }, `${String(new Date(`${data.month} 1`).getMonth() + 1).padStart(2, "0")}${data.year}`);
    await visible(".form-message.orange").waitFor();
    await d.wait(400);
    await d.shot("changed", [visible(".page-head .title-area"), field("month_or_quarter")]);
    await page.evaluate(() => cur_frm.set_intro(""));

    // --- With the GSTR-1 API on ---
    await show("unfiled");
    await tab("unfiled").click();
    await visible("a.description", "B2B Regular").click();
    await pane(".dt-cell__content", data.karnataka).waitFor();
    await d.wait(500);
    await d.shot("unfiled", [tab("books"), header(""), header("Reverse Charge"), cell(6, 0)], {
      ring: [cell(1, 0), cell(5, 0)],
    });
    await visible(".tab-back-button").click();
    await d.wait(500);

    await tab("reconcile").click();
    await pane(".tab-title-text", "Books vs Unfiled").waitFor();
    await d.wait(800);
    await pane("button", "Collapse All").click();
    await fit();
    await d.wait(400);
    await d.shot("reconcile", [tab("books"), header(""), header("SGST"), pane(".dt-row-totalRow .dt-cell--col-6")], {
      ring: [cell(1, 0), cell(6, 4)],
    });

    await tab("filed").click();
    await d.wait(500);
    await d.shot("mark_filed", [tabButton("Mark as Filed"), tab("filed")], {
      ring: tabButton("Mark as Filed"),
    });

    await show("errors");
    await tab("errors").click();
    await d.wait(600);
    await d.shot("errors", [tab("books"), header(""), header("Party GSTIN"), cell(5, 0)], {
      ring: [cell(1, 0), cell(5, 0)],
    });

    await show("ready");
    await d.shot("ready", [visible(".page-head .title-area"), field("month_or_quarter"), tab("filed")], {
      ring: status("Ready to File"),
    });
    await d.shot("back", [action("Reset"), action("File"), field("filing_preference")], {
      ring: action("Back to Upload"),
    });
    // Only the confirmation: Escape cancels, so nothing reaches the portal.
    await action("Reset").click();
    await visible(".modal-dialog .modal-content", "reset").waitFor();
    await d.wait(600);
    await d.shot("reset", visible(".modal-dialog .modal-content"), { ring: visible(".modal-dialog .btn-modal-primary") });
    await page.keyboard.press("Escape");
    await d.wait(500);

    await show("uploaded");
    await d.shot("uploaded", [action("Reset"), action("Proceed to File"), field("filing_preference")], {
      ring: action("Proceed to File"),
    });

    await show("filed");
    await d.shot("filed", [visible(".page-head .title-area"), field("month_or_quarter"), tab("filed")], {
      ring: status("Filed"),
    });

    // Ticked to show the fields, never saved: the site stays in sandbox.
    await page.evaluate(() => frappe.set_route("Form", "GST Settings"));
    await page.waitForFunction("cur_frm?.doctype === 'GST Settings' && !!cur_frm.fields_dict.restrict_changes_after_gstr_1");
    await d.wait(800);
    await page.evaluate(() => cur_frm.set_value("enable_gstr_1_api", 1));
    await d.wait(800);
    await d.shot("api", [field("enable_gstr_1_api"), field("restrict_changes_after_gstr_1")], {
      ring: field("enable_gstr_1_api"),
    });
    await page.evaluate(() =>
      cur_frm.set_value({ restrict_changes_after_gstr_1: 1, role_allowed_to_modify: "Accounts Manager" }),
    );
    await d.wait(800);
    await d.shot("lock", [field("restrict_changes_after_gstr_1"), field("role_allowed_to_modify"), field("enable_gstr_1_api")], {
      ring: [field("restrict_changes_after_gstr_1"), field("role_allowed_to_modify")],
    });
  },
};
