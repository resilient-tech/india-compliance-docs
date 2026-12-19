// Stills for the blog post "How to report e-commerce transactions in GSTR-1": the switch in GST Settings, the
// E-commerce Supply Type on a sale through a marketplace, and June 2026 in GSTR-1, all on Aarav Textiles.
export default {
  world: "aarav",
  url: "/desk",
  prepare: "blog_ecommerce.june",
  async run(d, data) {
    const { page } = d;
    d.end();
    // A page is then exactly one still wide, and tall enough never to scroll.
    await page.setViewportSize({ width: 1008, height: 1400 });

    // The control on screen, not a hidden copy on another tab.
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const visible = (selector, text) => page.locator(`${selector}:visible`, text ? { hasText: text } : {}).first();
    const head = visible(".page-head");
    const tab = (name) => page.getByRole("tab", { name, exact: true }).first();
    const section = (name) => page.locator(".form-section:visible", { has: page.locator(`[data-fieldname="${name}"]`) }).first();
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
      await page.addStyleTag({ content: "#alert-container,.es-toast-container,.tooltip,.ic-sandbox-mode{display:none!important}" });
      await page.evaluate(() => window.cur_frm?.sidebar?.sidebar?.parent().hide());
      await d.wait(700);
    };

    // A narrow page cuts the tabs after the open one at the edge.
    const oneTab = ".form-tabs-list .nav-item:not(:has(.active)) { display: none !important }";

    // Captures wait in a queue, so one still that fails leaves the others taken. The run fails at the end.
    const failed = [];
    const still = (name, take) => take().catch((e) => failed.push(`${name}: ${e.message}`));

    try {
      await still("settings", async () => {
        await route("gst-settings");
        const tick = field("enable_sales_through_ecommerce_operators");
        await d.shot("settings", [head, section("enable_sales_through_ecommerce_operators")], {
          ring: tick,
          phone: { css: [d.only("enable_sales_through_ecommerce_operators"), oneTab].join("\n") },
        });
      });

      await still("supply_type", async () => {
        await route(`sales-invoice/${encodeURIComponent(data.invoice)}`);
        await page.waitForFunction((name) => cur_frm?.doc?.name === name, data.invoice);
        const where = await page.evaluate(() => $(".frappe-control[data-fieldname=ecommerce_gstin]").closest(".tab-pane").attr("id"));
        await page.locator(`.form-tabs-list [aria-controls="${where}"]`).first().click();
        await d.wait(700);
        // GST Details starts folded.
        const gst = section("ecommerce_gstin");
        if (await gst.evaluate((el) => el.querySelector(".section-body")?.offsetParent === null)) await gst.locator(".section-head").click();
        await d.wait(700);
        await d.shot("supply_type", [visible(".form-tabs-list"), section("ecommerce_gstin")], {
          pad: 0,
          top: 96,
          ring: field("ecommerce_supply_type"),
          phone: { css: [d.only("ecommerce_gstin", "ecommerce_supply_type"), oneTab].join("\n") },
        });
      });

      await still("gstr1", async () => {
        await route("gstr-1");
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
        // Set the columns, as a user drags them, so the table ends on a whole column and the e-commerce section shows its
        // whole name.
        await page.evaluate(() => {
          const widths = { description: 370, no_of_records: 94, total_taxable_value: 112, total_igst_amount: 90, total_cgst_amount: 90, total_sgst_amount: 90 };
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
        // A narrow column's heading wraps, so it shows its whole name.
        await page.addStyleTag({
          content: `.dt-cell--header .dt-cell__content { white-space: normal !important; overflow: visible !important; text-overflow: clip !important; height: auto !important; }
            .dt-row-header, .dt-row-header .dt-cell--header { height: auto !important; }`,
        });
        await d.wait(500);
        const row = pane(".dt-row", "E-commerce");
        const cell = (col) => row.locator(`.dt-cell--col-${col}`).first();
        await d.shot("gstr1", [visible(".gst-return-tabs .form-tabs-list"), pane(".dt-header"), pane(".data-table")], {
          pad: 8,
          ring: [text(cell(0), 2), text(cell(6), 2)],
          // On a phone the section's name and its taxable value.
          phone: { width: 580, css: d.reportColumns({ 1: 365, 3: 125 }), ring: [text(cell(1), 2), text(cell(3), 2)] },
        });
      });
    } finally {
      // Other pages show the forms without the E-commerce GSTIN field.
      await page.evaluate(() =>
        frappe.xcall("frappe.client.set_value", {
          doctype: "GST Settings", name: "GST Settings", fieldname: "enable_sales_through_ecommerce_operators", value: 0,
        }),
      );
    }
    if (failed.length) throw new Error(failed.join("\n"));
  },
};
