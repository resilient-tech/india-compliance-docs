// Stills only: Resilient Tech's API, e-Invoice and retry settings, for the setup page.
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
    await page.evaluate(() => {
      cur_frm.doc.sandbox_mode = 0;
      cur_frm.refresh_field("sandbox_mode");
    });

    // The tabs stick under the header, so the Credentials tab shows beside Enable API Features.
    await d.shot("api", [field("enable_api"), page.locator(".form-tabs-list"), field("use_fallback_for_nic")], {
      ring: field("enable_api"),
      pad: 12,
    });
    await d.shot("retry", [field("enable_api"), field("sandbox_mode"), field("enable_retry_einv_ewb_generation")], {
      ring: field("enable_retry_einv_ewb_generation"),
    });
    // The whole e-Invoice section: both columns end cleanly here.
    const section = [
      field("enable_e_invoice"),
      field("fetch_e_invoice_details_from_gst_portal"),
      field("e_invoice_reporting_time_limit_days"),
      field("e_invoice_from_pi_applicable_from"),
    ];
    await d.shot("e_invoice", section, { ring: field("e_invoice_applicable_from") });
    const automation = [
      "generate_e_waybill_with_e_invoice",
      "auto_generate_e_invoice",
      "auto_cancel_e_invoice",
      "restrict_cancel_if_e_invoice_final",
    ].map(field);
    await d.shot("e_invoice_automation", section, { ring: automation });

    // Shown, never saved: the world has one company, so its row is the example.
    await page.evaluate(() => {
      cur_frm.set_value("apply_e_invoice_only_for_selected_companies", 1);
      cur_frm.add_child("e_invoice_applicable_companies", {
        company: "Resilient Tech LLP",
        applicable_from: cur_frm.doc.e_invoice_applicable_from,
      });
      cur_frm.refresh_field("e_invoice_applicable_companies");
    });
    await d.wait(500);
    await d.shot(
      "companies",
      [
        field("auto_cancel_e_invoice"),
        field("apply_e_invoice_only_for_selected_companies"),
        field("e_invoice_applicable_companies"),
        ...section.slice(2),
      ],
      { ring: field("e_invoice_applicable_companies"), pad: 8 },
    );
  },
};
