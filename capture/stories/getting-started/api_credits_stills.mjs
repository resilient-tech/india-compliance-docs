// Still only: the 2 GST Settings that decide whether an e-Waybill takes 1 credit or 2.
export default {
  world: "resilient",
  url: "/desk/gst-settings",
  prepare: null,
  async run(d) {
    d.end();
    const { field, page } = d;
    await page.getByRole("tab", { name: "General", exact: true }).click();
    await d.wait(800);
    await page.addStyleTag({ content: ".scroll-to-top { display: none !important }" });

    // Shown unticked, never saved.
    await page.evaluate(() => cur_frm.set_value({ attach_e_waybill_print: 0, fetch_e_waybill_data: 0 }));
    await d.wait(500);
    const settings = [field("attach_e_waybill_print"), field("fetch_e_waybill_data")];
    await d.shot("e_waybill", [field("enable_e_waybill"), ...settings], { ring: settings });
  },
};
