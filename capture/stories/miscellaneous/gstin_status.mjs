// Resilient Tech enters a bill from Sarthak Printers, dated today. Their GSTIN was cancelled on 30 Sep 2026, so India Compliance stops it.
// Still: the status under Supplier GSTIN. The video shows the message.
const hide = ".ic-sandbox-mode, .tooltip { display: none !important }";

export default {
  world: "resilient",
  url: "/desk/purchase-invoice/new",
  prepare: "gstin_status.documents",
  async run(d, data) {
    const { page, field } = d;
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const dialog = page.locator(".modal-dialog:visible .modal-content").first();
    await page.addStyleTag({ content: hide });
    await page.waitForFunction(() => cur_frm?.doctype === "Purchase Invoice" && window.gst_settings);
    // The setting is on by default on a reader's site; the demo site has it off. On in this page only, never saved.
    await page.evaluate(() => (gst_settings.validate_gstin_status = 1));

    await d.step("Enter a bill from Sarthak Printers");
    await d.focus(field("supplier"), { zoom: 1.7 });
    await d.click(field("supplier").locator("input"));
    await d.type("Sarthak");
    await d.pick(data.supplier);

    await d.step("Their GSTIN was cancelled on 30 Sep 2026");
    await dialog.waitFor({ state: "visible", timeout: 20000 });
    await d.wait(500);
    await d.focus(dialog, { zoom: 1.4 });
    await d.hold(2800);
    await page.evaluate(() => cur_dialog?.hide() || $(".modal:visible").modal("hide"));
    await d.wait(600);

    await d.step("The status shows under Supplier GSTIN");
    await d.click(tab("Address & Contact"));
    await d.wait(600);
    await d.focus(field("supplier_gstin"), { zoom: 1.7 });
    await d.hold(2200);
    await d.step(null);
    await d.hold(500);
    d.end();

    // --- Stills ---
    // A new form has no sidebar, so the page is then exactly one still wide.
    await page.setViewportSize({ width: 1008, height: 1100 });
    await d.wait(600);
    const section = page.locator(".form-section:visible", { has: page.locator('[data-fieldname="supplier_address"]') }).first();
    await d.shot("status", [page.locator(".form-tabs-list:visible").first(), section], {
      pad: 0, top: 96, ring: field("supplier_gstin"),
    });

  },
};
