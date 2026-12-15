// Stills only: Aarav Textiles' e-Waybill settings, the documents that carry one, the automation and the value that makes it due.
export default {
  world: "aarav",
  url: "/desk/gst-settings",
  prepare: null,
  async run(d) {
    const { field, page } = d;
    const column = (name) => field(name).locator("xpath=ancestor::div[contains(@class,'form-column')][1]");

    await page.getByRole("tab", { name: "General", exact: true }).click();
    await d.wait(800);
    d.end();

    const documents = [
      "enable_e_waybill_from_dn",
      "enable_e_waybill_from_pi",
      "enable_e_waybill_from_pr",
      "enable_e_waybill_for_sc",
      "enable_e_waybill_from_asset_movement",
    ].map(field);
    await d.shot("documents", [column("enable_e_waybill"), field("auto_generate_e_waybill")], { ring: documents });
    const automation = [field("auto_generate_e_waybill"), field("auto_cancel_e_waybill")];
    await d.shot("automation", [field("enable_e_waybill"), ...automation], { ring: automation });
    await d.shot(
      "threshold",
      [field("e_waybill_threshold"), field("e_waybill_threshold_for_intrastate")],
      { ring: field("e_waybill_threshold") },
    );
  },
};
