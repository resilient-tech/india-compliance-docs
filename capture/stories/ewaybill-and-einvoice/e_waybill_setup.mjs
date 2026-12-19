// Stills only: Aarav Textiles' e-Waybill settings, the documents that carry one and the value that makes it due.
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

    // The job work and asset movement pages turn these on; the setup page shows them off. Shown, never saved.
    await page.evaluate(() => {
      Object.assign(cur_frm.doc, { enable_e_waybill_for_sc: 0, enable_e_waybill_from_asset_movement: 0 });
      cur_frm.refresh_fields();
    });

    const documents = [
      "enable_e_waybill_from_dn",
      "enable_e_waybill_from_pi",
      "enable_e_waybill_from_pr",
      "enable_e_waybill_for_sc",
      "enable_e_waybill_from_asset_movement",
    ].map(field);
    await d.shot("documents", [column("enable_e_waybill"), field("auto_generate_e_waybill")], { ring: documents });
    // The table's 3 headings need a phone page a little wider than 400 px to show in full.
    await d.shot("threshold", [field("e_waybill_threshold"), field("e_waybill_threshold_for_intrastate")], {
      phone: {
        width: 490,
        css: d.columns("e_waybill_threshold_for_intrastate", { state: 75, intrastate_applicable: 175, intrastate_threshold: 175 }),
      },
    });
  },
};
