// Stills only: Resilient Tech's API and e-Invoice settings, for the setup page.
export default {
  world: "resilient",
  url: "/desk/gst-settings",
  prepare: null,
  async run(d) {
    const { field, page } = d;

    await page.getByRole("tab", { name: "General", exact: true }).click();
    await d.wait(800);
    d.end();

    await page.addStyleTag({ content: ".scroll-to-top { display: none !important }" });
    // Sandbox is the demo site's plumbing; a reader's site has it off. Shown off, never saved.
    // The e-Invoice page's prepare turns on auto cancel; the setup page shows the defaults. Shown, never saved.
    await page.evaluate(() => {
      Object.assign(cur_frm.doc, { sandbox_mode: 0, auto_cancel_e_invoice: 0, reason_for_e_invoice_cancellation: "Data Entry Mistake" });
      cur_frm.refresh_fields();
    });

    // The tabs stick under the header, so the Credentials tab shows beside Enable API Features.
    await d.shot("api", [field("enable_api"), page.locator(".form-tabs-list"), field("use_fallback_for_nic")], {
      ring: field("enable_api"),
      pad: 12,
    });
    // The whole e-Invoice section: both columns end cleanly here.
    const section = [
      field("enable_e_invoice"),
      field("fetch_e_invoice_details_from_gst_portal"),
      field("e_invoice_reporting_time_limit_days"),
      field("e_invoice_from_pi_applicable_from"),
    ];
    // The section is long once its columns stack, so the phone still keeps the 2 fields the step names.
    await d.shot("e_invoice", section, {
      ring: field("e_invoice_applicable_from"),
      phone: { css: d.only("enable_e_invoice", "e_invoice_applicable_from"), targets: [field("enable_e_invoice"), field("e_invoice_applicable_from")] },
    });
  },
};
