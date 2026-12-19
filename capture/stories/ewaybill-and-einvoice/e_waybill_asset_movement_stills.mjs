// Stills for the Asset Movement part of the e-Waybill page: the addresses, the value and the Generate dialog.
const hide = ".ic-sandbox-mode, [data-fieldname] .help-box, .tooltip, .page-head .page-icon-group { display: none !important }";

export default {
  world: "aarav",
  url: "/desk",
  prepare: "asset_movement.documents",
  async run(d, data) {
    const { page, field } = d;
    d.end();
    // The sidebar on the right takes 277 px, so the form itself is then exactly one still wide.
    await page.setViewportSize({ width: 1285, height: 1100 });
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const tabs = page.locator(".form-tabs-list:visible").first();
    const section = (name) => page.locator(".form-section:visible", { has: page.locator(`[data-fieldname="${name}"]`) }).first();
    await page.goto(new URL(`/desk/asset-movement/${data.movement}`, page.url()).href);
    await d.ready();
    await page.addStyleTag({ content: hide });
    await page.waitForFunction(() => cur_frm?.doc?.docstatus === 1);

    // As a user drags the columns, the asset and the locations show in full; the employee columns are empty, so they go.
    await page.evaluate(() => {
      const { wrapper } = cur_frm.fields_dict.assets.grid;
      const widths = { asset: 200, source_location: 170, target_location: 210, from_employee: 0, to_employee: 0 };
      for (const [name, width] of Object.entries(widths)) {
        const css = width ? { width, flex: `0 0 ${width}px` } : { display: "none" };
        wrapper.find(`.grid-static-col[data-fieldname="${name}"]`).css(css);
      }
    });
    // A submitted form hides the empty Taxes section, so the totals sit right under the assets.
    await d.scrollTo(section("assets"), 120);
    await d.wait(400);
    await d.shot("value", [section("assets"), section("total_taxes")], {
      pad: 0,
      ring: field("base_grand_total"),
      phone: { css: d.columns("assets", { source_location: 165, target_location: 165 }) },
    });

    await tab("E-Waybill Info").click();
    await d.wait(500);
    await d.shot("addresses", [tabs, section("bill_from_address")], {
      pad: 0,
      top: 96,
      ring: [field("bill_to_address"), field("bill_to_gstin")],
      phone: { css: d.only("bill_from_address", "bill_from_address_display", "bill_from_gstin", "bill_to_address", "bill_to_address_display", "bill_to_gstin") },
    });

    await page.setViewportSize({ width: 1008, height: 1100 });
    // A still is wider than the dialog: a backdrop in the page colour keeps the cut words of the form out of it.
    await page.addStyleTag({ content: ".modal-backdrop.show { opacity: 1 !important; background: var(--bg-color) !important; }" });
    await page.locator('.inner-group-button[data-label="e-Waybill"]:visible button').first().click();
    await page.getByRole("menuitem", { name: "Generate", exact: true }).first().click();
    await page.waitForFunction(() => window.cur_dialog?.display);
    await page.evaluate((vehicle) => cur_dialog.set_values({ distance: 6, vehicle_no: vehicle }), data.vehicle);
    await d.wait(800);
    const dialog = page.locator(".modal-dialog:visible .modal-content").first();
    const subSupply = dialog.locator('.frappe-control[data-fieldname="sub_supply_type"]').first();
    // On a phone the whole dialog is a long column, so the phone still ends at the sub supply type.
    await d.shot("dialog", [dialog], { pad: 0, ring: subSupply, phone: { targets: [dialog.locator(".modal-header"), subSupply], pad: 16 } });
    await page.evaluate(() => cur_dialog.hide());
  },
};
