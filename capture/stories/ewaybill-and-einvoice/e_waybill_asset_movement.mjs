// Aarav Textiles moves a rapier loom worth ₹6,50,000 from its Pandesara mill to its weaving unit in Sachin, both in Surat.
// Both units have the company GSTIN, so the e-Waybill is a delivery challan "For Own Use". The movement is submitted by the data file.
const hide = ".ic-sandbox-mode, [data-fieldname] .help-box, .tooltip { display: none !important }";
// Pandesara to Sachin is about 8 km. The portal refuses a distance more than 10% over its own, so the story stays under it.
const DISTANCE = 6;

export default {
  world: "aarav",
  url: "/desk/asset-movement/ASM-26-00001", // MOVEMENT in the page's data file
  prepare: "asset_movement.documents",
  async run(d, data) {
    const { page, field } = d;
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const dialog = page.locator(".modal-dialog:visible").first();
    const control = (name) => dialog.locator(`.frappe-control[data-fieldname="${name}"]`).first();
    await page.addStyleTag({ content: hide });
    await page.waitForFunction(() => cur_frm?.doc?.docstatus === 1);

    await d.step("The loom moves to the weaving unit");
    await d.focus(field("assets"), { zoom: 1.5 });
    await d.hold(1500);

    await d.step("Both units have the same GSTIN");
    await d.click(tab("E-Waybill Info"));
    await d.wait(500);
    await d.focus(page.locator('.form-section:visible', { has: page.locator('[data-fieldname="bill_from_address"]') }).first(), { zoom: 1.3 });
    await d.hold(2200);

    // The demo site runs in sandbox mode; its toast is not what a reader sees.
    await page.evaluate(() => {
      const show = frappe.show_alert;
      frappe.show_alert = (message, ...rest) =>
        String(message?.message ?? message).includes("Sandbox") ? null : show(message, ...rest);
    });

    await d.step("Generate the e-Waybill");
    await d.click(page.locator('.inner-group-button[data-label="e-Waybill"]:visible button').first());
    await d.click(page.getByRole("menuitem", { name: "Generate", exact: true }).first());
    await page.waitForFunction(() => window.cur_dialog?.display);
    await d.wait(600);
    await d.focus(control("sub_supply_type"), { zoom: 1.5 });
    await d.hold(1200);

    await d.step("Enter the vehicle and the distance");
    await d.focus(control("distance"), { zoom: 1.5 });
    await d.click(control("distance").locator("input"));
    await d.replace(String(DISTANCE));
    await d.click(control("vehicle_no").locator("input"));
    await d.type(data.vehicle);
    await page.keyboard.press("Tab");
    await d.hold(600);
    await d.click(dialog.locator(".btn-modal-primary"));

    await d.step("India Compliance gets the e-Waybill");
    await page.waitForFunction(
      () => (cur_frm.doc.ewaybill ? true : (cur_frm.reload_doc(), false)),
      null,
      { timeout: 90000, polling: 2000 },
    );
    await d.click(tab("Details"));
    await field("ewaybill").waitFor({ state: "visible" });
    await d.wait(600);
    await d.focus(field("ewaybill"), { zoom: 1.6 });
    await d.hold(2200);
    await d.step(null);
    await d.hold(500);
    d.end();
  },
};
