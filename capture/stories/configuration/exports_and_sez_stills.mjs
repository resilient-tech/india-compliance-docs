// Stills for "Export or sell to an SEZ unit": the LUT number, IGST on an export and on an SEZ sale, the SEZ unit, the
// e-Invoice of an export, and February 2026 in GSTR-1 and GSTR-3B. The video and its steps are in exports_and_sez.mjs.
export default {
  world: "resilient",
  url: "/desk",
  prepare: "exports_and_sez.stills",
  async run(d, data) {
    const { page } = d;
    d.end();
    // A page is then exactly one still wide, so no still cuts a word at its edge.
    await page.setViewportSize({ width: 1008, height: 1400 });
    // Leaves an unsaved form without the "Leave site?" prompt.
    page.on("dialog", (dialog) => dialog.accept());

    // The control on screen, not a hidden copy on another tab.
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const visible = (selector, text) => page.locator(`${selector}:visible`, text ? { hasText: text } : {}).first();
    const head = visible(".page-head");
    const tab = (name) => page.getByRole("tab", { name, exact: true }).first();
    const gridRow = (table, idx) => field(table).locator(`.grid-body .grid-row[data-idx="${idx}"]`).first();
    // Without its vertical padding, so the ring runs along the row's borders and clears the rows next to it.
    const text = (row, inset = 6) => ({
      boundingBox: async () => {
        const b = await row.boundingBox();
        return { ...b, y: b.y + inset, height: b.height - 2 * inset };
      },
    });
    const goto = async (path) => {
      await page.goto(new URL(path, page.url()).href);
      await d.ready();
      // The "Saved" toast would sit over the page.
      await page.addStyleTag({ content: "#alert-container,.es-toast-container,.tooltip{display:none!important}" });
      await page.evaluate(() => window.cur_frm?.sidebar?.sidebar?.parent().hide());
      await d.wait(700);
    };
    const openTab = async (name) => {
      await tab(name).click();
      await d.wait(700);
    };
    // Wide enough for the whole account name and every heading, as a user drags the columns.
    const wideAccount = () =>
      page.evaluate(() => {
        const widths = { charge_type: 130, account_head: 185, rate: 80, net_amount: 135, tax_amount: 115, total: 115 };
        for (const [name, width] of Object.entries(widths)) {
          cur_frm.fields_dict.taxes.grid.wrapper.find(`.grid-static-col[data-fieldname="${name}"]`).css({ width, flex: `0 0 ${width}px` });
        }
      });
    const currencySection = page
      .locator(".form-section:visible", { has: page.locator(".section-head", { hasText: "Currency and Price List" }) })
      .first();
    // A new invoice in February 2026, filled in as a user does: the customer, the currency, the item, then the tick.
    const invoice = async (customer, item_code, rate, gst, currency) => {
      await goto("/desk/sales-invoice/new");
      await page.waitForFunction(() => cur_frm?.doc?.company);
      await page.evaluate(() => cur_frm.set_value({ set_posting_time: 1, posting_date: "2026-02-20" }));
      await page.evaluate((customer) => cur_frm.set_value("customer", customer), customer);
      await page.waitForFunction(() => cur_frm.doc.place_of_supply && cur_frm.doc.customer_address);
      await d.wait(800);
      if (currency) {
        const head = currencySection.locator(".section-head");
        if (await head.evaluate((el) => el.classList.contains("collapsed"))) await head.click();
        await page.evaluate((currency) => cur_frm.set_value("currency", currency), currency);
        // ERPNext reads the rate from the Currency Exchange record of the day.
        await page.waitForFunction((rate) => cur_frm.doc.conversion_rate === rate, data.rate);
        await d.wait(800);
      }
      await page.evaluate((item_code) => {
        const row = cur_frm.doc.items[0] || cur_frm.add_child("items");
        frappe.model.set_value(row.doctype, row.name, "item_code", item_code);
      }, item_code);
      await page.waitForFunction(() => cur_frm.doc.items[0]?.item_name);
      await d.wait(800);
      // The price list starts after February 2026, so the rate is set as a user types it.
      await page.evaluate((rate) => {
        const row = cur_frm.doc.items[0];
        frappe.model.set_value(row.doctype, row.name, "rate", rate);
      }, rate);
      await page.waitForFunction((rate) => cur_frm.doc.net_total === rate, rate);
      await d.wait(800);
      await page.evaluate(() => cur_frm.set_value("is_export_with_gst", 1));
      await page.waitForFunction((gst) => cur_frm.doc.total_taxes_and_charges === gst, gst);
      await d.wait(800);
      await wideAccount();
    };

    // Captures wait in a queue, so one still that fails leaves the others taken. The run fails at the end.
    const failed = [];
    const still = (name, take) => take().catch((e) => failed.push(`${name}: ${e.message}`));

    try {
      await still("lut", async () => {
        await goto("/desk/company/Resilient Tech");
        await openTab("Print Options");
        // Shown, never saved: every print of the site would carry it.
        await page.evaluate(() => {
          cur_frm.clear_table("registration_details_for_printing");
          cur_frm.add_child("registration_details_for_printing", { print_label: "LUT No.", print_value: "AD240325000072G" });
          cur_frm.refresh_field("registration_details_for_printing");
        });
        await d.wait(800);
        await d.shot("lut", [head, field("show_physical_signature"), field("registration_details_for_printing")], {
          ring: text(gridRow("registration_details_for_printing", 1)),
          phone: { css: d.columns("registration_details_for_printing", { print_label: 110, print_value: 170 }) },
        });
      });

      await still("igst", async () => {
        // £500 at ₹120: IGST of £90 is ₹10,800.
        await invoice("Harbourline Logistics Ltd", "Annual Support", data.support, (data.support * 18) / 100, data.currency);
        // The top of the form and its currency: the taxes it adds are in the still of the SEZ unit.
        await d.shot("igst", [visible(".form-section", "Is Export With Payment of GST"), currencySection], {
          pad: 8,
          ring: field("is_export_with_gst"),
          phone: { css: d.only("customer", "is_export_with_gst", "currency", "conversion_rate") },
        });
      });

      await still("sez_address", async () => {
        await goto(`/desk/address/${encodeURIComponent(`${data.sez_unit}-Billing`)}`);
        const taxDetails = visible(".form-section", "GST Category");
        await d.shot("sez_address", [head, taxDetails], {
          ring: field("gst_category"),
          phone: { css: d.only("address_line1", "city", "gstin", "gst_category") },
        });
      });

      await still("sez_igst", async () => {
        await invoice(data.sez_unit, "ERPNext Implementation", 100000, 18000);
        await d.shot("sez_igst", [field("taxes_and_charges"), field("taxes"), field("grand_total")], {
          pad: 8,
          ring: text(gridRow("taxes", 1)),
          phone: {
            css: [d.only("taxes_and_charges", "taxes", "grand_total"), d.columns("taxes", { account_head: 170, tax_amount: 110 })].join("\n"),
          },
        });
      });

      await still("e_invoice", async () => {
        const query = new URLSearchParams({ doctype: "Sales Invoice", name: data.e_invoice, format: "e-Invoice" });
        await goto(`/printview?${query}`);
        const section = (n) => visible(".section-heading", n);
        // The sandbox gives the e-Invoice its own random number; a real one shows the number of the invoice.
        await page.evaluate(() => {
          for (const row of document.querySelectorAll(".data-field")) {
            if (row.textContent.includes("Document No.")) row.style.display = "none";
          }
        });
        await d.wait(500);
        await d.shot("e_invoice", [section("1. Transaction Details"), visible(".info-section")], {
          pad: 12,
          ring: visible(".data-field", "Category"),
        });
      });

      await still("gstr1", async () => {
        await goto("/desk/gstr-1");
        await page.waitForFunction("cur_frm?.__setup_complete && cur_frm.doc.company_gstin");
        await page.evaluate((y) => cur_frm.set_value("year", y), data.year);
        await field("month_or_quarter").locator("select").selectOption(data.month);
        await page.waitForFunction("cur_frm.doc.filing_preference === 'Monthly'");
        // Without the API, as a site in sandbox runs; Generate then reads the books alone.
        await page.evaluate(() => {
          Object.assign(gst_settings, { sandbox_mode: 1, enable_gstr_1_api: 0 });
          cur_frm.refresh();
        });
        await visible(".page-actions .primary-action").click();
        const pane = (selector, t) => visible(`.gst-return-tabs .tab-pane.active ${selector}`, t);
        await pane(".data-table").waitFor();
        await d.wait(1000);
        // Narrow the columns, as a user drags them, so the table ends on a whole column, as in gstr1_stills.mjs.
        await page.evaluate(() => {
          const widths = { description: 268, no_of_records: 104, total_taxable_value: 128, total_igst_amount: 118, total_cgst_amount: 118, total_sgst_amount: 118 };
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
        await d.wait(500);
        const cell = (label) => pane(".dt-cell", label);
        await d.shot("gstr1", [visible(".gst-return-tabs .form-tabs-list"), pane(".dt-header"), cell("Export Without Payment of Tax")], {
          pad: 8,
          // The phone still keeps each section and its taxable value.
          phone: { width: 460, css: d.reportColumns({ 1: 265, 3: 135 }) },
        });
      });

      await still("gstr3b", async () => {
        await goto(`/desk/gstr-3b-report/${data.gstr3b}`);
        const form = field("gstr3b_form");
        await form.locator("table").first().waitFor();
        await d.wait(800);
        const row = (label) => form.locator("tr", { hasText: label }).first();
        // Each heading of the form on 1 line, such as Integrated Tax.
        await page.addStyleTag({ content: '[data-fieldname="gstr3b_form"] th { white-space: nowrap }' });
        await d.shot("gstr3b", [form.locator(".gstr3b-report > div").first(), form.locator("table").first()], {
          ring: text(row("(zero rated)")),
          // The text names the taxable value of row (b), so the phone still leaves out the tax columns.
          phone: { css: '[data-fieldname="gstr3b_form"] :is(td, th):nth-child(n + 3) { display: none }' },
        });
      });
    } finally {
      // The e-Invoice is dated in a month other pages read, so cancel it and its invoice.
      await page.evaluate(async (name) => {
        const values = { reason: "Data Entry Mistake", remark: "Data Entry Mistake" };
        await frappe.xcall("india_compliance.gst_india.utils.e_invoice.cancel_e_invoice", { docname: name, values });
        await frappe.xcall("frappe.client.cancel", { doctype: "Sales Invoice", name });
      }, data.e_invoice);
    }
    if (failed.length) throw new Error(failed.join("\n"));
  },
};
