// Resilient Tech submitted a consulting bill from Vistaar Consulting against the supplier's Mumbai office. It came from Bengaluru.
// Both offices are outside Gujarat, so the IGST stays, and the address changes on the submitted bill.
const hide = ".ic-sandbox-mode, [data-fieldname] .help-box, .tooltip { display: none !important }";

export default {
  world: "resilient",
  url: "/desk/purchase-invoice/PINV-26-01201", // BILL in the page's data file
  prepare: "change_submitted_invoice.documents",
  async run(d, data) {
    const { page, field } = d;
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    await page.addStyleTag({ content: hide });
    await page.waitForFunction(() => cur_frm?.doc?.docstatus === 1);

    await d.step("The bill is submitted with IGST");
    await d.focus(field("taxes"), { zoom: 1.4 });
    await d.hold(1500);

    await d.step("Select the office that sent the bill");
    await d.click(tab("Address & Contact"));
    await d.wait(500);
    await d.focus(field("supplier_address"), { zoom: 1.6 });
    await d.click(field("supplier_address").locator("input"));
    await page.keyboard.press("ControlOrMeta+A");
    await d.type("Office");
    await d.pick(data.bengaluru);
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => cur_frm.doc.supplier_gstin?.startsWith("29"));
    await d.wait(500);

    await d.step("The supplier GSTIN changes with it");
    await d.focus(field("supplier_gstin"), { zoom: 1.6 });
    await d.hold(1800);

    await d.step("Click Update");
    await d.click(page.locator(".page-actions .primary-action:visible").first());
    await page.waitForFunction(() => !cur_frm.is_dirty() && cur_frm.doc.supplier_gstin?.startsWith("29"));
    await d.wait(800);
    await d.focus(field("supplier_gstin"), { zoom: 1.4 });
    await d.hold(1800);
    await d.step(null);
    await d.hold(500);
    d.end();

    // --- Stills ---
    // The sidebar on the right takes 277 px, so the form itself is then exactly one still wide.
    await page.setViewportSize({ width: 1285, height: 1100 });
    await page.reload();
    await d.ready();
    await page.addStyleTag({ content: `${hide} .page-head .page-icon-group { display: none !important }` });
    await tab("Address & Contact").click();
    await d.wait(600);
    const section = page.locator(".form-section:visible", { has: page.locator('[data-fieldname="supplier_address"]') }).first();
    await d.shot("address", [page.locator(".form-tabs-list:visible").first(), section], {
      pad: 0, top: 96, ring: [field("supplier_address"), field("supplier_gstin")],
    });
  },
};
