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

    await d.shot("documents", [column("enable_e_waybill"), field("auto_generate_e_waybill")], {
      ring: column("enable_e_waybill"),
    });
    await d.shot(
      "threshold",
      [field("e_waybill_threshold"), field("e_waybill_threshold_for_intrastate")],
      { ring: field("e_waybill_threshold") },
    );
  },
};
