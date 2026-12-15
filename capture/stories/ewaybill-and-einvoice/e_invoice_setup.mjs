// Resilient Tech submits a ₹1,18,000 invoice to a Mysuru client; with e-invoicing on, the IRN arrives in sandbox.
export default {
  world: "resilient",
  url: "/desk/sales-invoice/new",
  prepare: null,
  async run(d) {
    const { field, cell, page } = d;
    const tab = (name) => page.getByRole("tab", { name, exact: true });

    await d.step("Bill a client in Mysuru ₹1,00,000");
    await d.hold(600);
    await d.focus(field("customer"), { zoom: 1.7 });
    await d.click(field("customer").locator("input"));
    await d.type("Malnad");
    await d.pick("Malnad Silkweave");
    await d.focus(field("items"), { zoom: 1.5 });
    await d.click(cell("items", 1, "item_code"));
    await d.type("ERPNext Imp");
    await d.pick("ERPNext Implementation");
    await page.waitForFunction("cur_frm.doc.total_taxes_and_charges > 1000");

    await d.step("IGST ₹18,000: a total of ₹1,18,000");
    await d.focus(field("taxes"), { zoom: 1.5 });
    await d.move(cell("taxes", 1, "total"));
    await d.hold(1500);

    await d.step("Submit the invoice");
    await page.keyboard.press("ControlOrMeta+S");
    await page.waitForFunction("!cur_frm.is_dirty() && !cur_frm.is_new()");
    await d.wait(800);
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
    await d.wait(600);
    await d.focus(field("irn"), { zoom: 1.6 });
    await d.hold(2200);

    await d.step(null);
    await d.hold(500);
    d.end();

    await d.shot("irn", [field("customer"), field("irn")], { ring: field("irn") });

    await page.goto(page.url().replace(/\/desk\/.*/, "/desk/gst-settings"));
    await d.ready();
    await tab("Credentials").click();
    await d.wait(800);
    await d.shot("credentials", field("credentials"), { ring: cell("credentials", 1, "service") });

    await tab("General").click();
    await d.wait(800);
    await d.shot(
      "settings",
      [field("enable_e_invoice"), field("auto_generate_e_invoice"), field("nil_exempt_e_invoice_treatment")],
      { ring: field("enable_e_invoice"), pad: 10 },
    );
  },
};
