// Still only: the 2 GST Settings that decide whether an e-Waybill takes 1 credit or 2.
export default {
  world: "resilient",
  url: "/desk/gst-settings",
  prepare: null,
  async run(d) {
    d.end();
    const { field, page } = d;
    // The form is then exactly one still wide, so no still cuts a word at its edge, and tall enough to show the whole section.
    await page.setViewportSize({ width: 1285, height: 1100 });
    await page.getByRole("tab", { name: "General", exact: true }).click();
    await d.wait(800);
    await page.addStyleTag({ content: ".scroll-to-top { display: none !important }" });

    // Shown unticked, never saved.
    await page.evaluate(() => cur_frm.set_value({ attach_e_waybill_print: 0, fetch_e_waybill_data: 0 }));
    await d.wait(500);
    const settings = [field("attach_e_waybill_print"), field("fetch_e_waybill_data")];
    const section = page.locator(".form-section:visible", { has: field("fetch_e_waybill_data") }).first();
    // Version 16 leaves less room above a section, so a pad of 16 takes in the last line of the one before.
    await d.shot("e_waybill", section, { pad: 10, ring: settings });
  },
};
