// Resilient Tech buys cloud storage from Cirrusfield Cloud Inc in San Francisco: $500, or ₹45,000 at ₹90, with IGST ₹8,100
// under reverse charge.
// The bill is a draft from e_invoice.self_invoice; the video submits it and the IRN comes back from the sandbox.
const hideSandbox = "[data-fieldname=irn] .help-box, .ic-sandbox-mode { display: none !important }";

export default {
  world: "resilient",
  url: "/desk/purchase-invoice",
  prepare: "e_invoice.self_invoice",
  async run(d, data) {
    const { page } = d;
    // The list stays in the page behind the form, with a supplier field of its own.
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    await page.addStyleTag({ content: hideSandbox });
    await page.evaluate(() => {
      const show = frappe.show_alert;
      frappe.show_alert = (m, ...rest) => (/Sandbox Mode/.test(m?.message ?? m) ? null : show(m, ...rest));
    });

    await d.step("Open the bill for cloud storage from abroad");
    await d.hold(800);
    await d.click(page.locator(`.list-row-container a[data-name="${data.draft}"]:visible`).first());
    await page.waitForFunction((name) => cur_frm?.doc?.name === name, data.draft);
    await page.addStyleTag({ content: hideSandbox });
    await d.wait(700);
    await d.focus(field("supplier"), { zoom: 1.6 });
    await d.hold(1200);

    await d.step("Is Reverse Charge is ticked");
    await d.focus(field("is_reverse_charge"), { zoom: 1.7 });
    await d.hold(1500);

    await d.step("IGST $90, or ₹8,100, under reverse charge");
    await d.focus(field("taxes"), { zoom: 1.5 });
    await d.hold(1800);

    await d.step("Submit the self-invoice");
    await d.click(page.locator(".page-actions .primary-action:visible"));
    await d.click(page.getByRole("button", { name: "Yes", exact: true }));
    await page.waitForFunction("cur_frm.doc.docstatus === 1");

    await d.step("India Compliance gets the IRN");
    // Generation runs after the submit response; reload until the IRN lands.
    await page.waitForFunction(
      () => (cur_frm.doc.irn ? true : (cur_frm.reload_doc(), false)),
      null,
      { timeout: 60000, polling: 1500 },
    );
    await field("irn").waitFor({ state: "visible" });
    // The form tabs stick under the header and would hide the IRN label, so scroll it below them first.
    await d.scrollTo(field("irn"), 200);
    await d.wait(600);
    await d.focus(field("irn"), { zoom: 1.6 });
    await d.hold(2200);
    await d.step(null);
    await d.hold(500);
    d.end();
  },
};
