// Aarav Textiles sells 300 m of cotton to Bengaluru for ₹58,275: the vehicle goes on the invoice, the e-Waybill comes back.
// The distance is typed: with 0, the sandbox finds no distance between its test PIN codes and sends no e-Waybill.
// Stills: an invoice with no e-Waybill, the number of one made on the portal, and the bulk actions.
const hideSandbox = "[data-fieldname=irn] .help-box, [data-fieldname=ewaybill] .help-box, .ic-sandbox-mode { display: none !important }";

export default {
  world: "aarav",
  url: "/desk/sales-invoice/new",
  prepare: "e_waybill.documents",
  async run(d, data) {
    const { field, cell, page } = d;
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const transport = page.locator('.form-section[data-fieldname="transporter_info"]:visible').first();
    await page.addStyleTag({ content: hideSandbox });

    await d.step("Sell 300 m of cotton to Bengaluru");
    await d.hold(300);
    await d.focus(field("customer"), { zoom: 1.7 });
    await d.click(field("customer").locator("input"));
    await d.type("Rangoli");
    await d.pick("Rangoli Apparels");
    await d.focus(field("items"), { zoom: 1.5 });
    await d.click(cell("items", 1, "item_code"));
    await d.type("Cotton");
    await d.pick("Cotton Poplin 60s");
    await d.click(cell("items", 1, "qty"));
    await d.replace("300");
    await page.keyboard.press("Tab");
    await page.waitForFunction("cur_frm.doc.grand_total === 58275");
    await d.hold(300);

    await d.step("Enter the vehicle and the distance");
    await d.click(tab("More Info"));
    await d.wait(500);
    if (!(await field("vehicle_no").isVisible())) await d.click(transport.locator(".section-head"));
    await d.wait(400);
    await d.focus(field("vehicle_no"), { zoom: 1.6 });
    await d.click(field("vehicle_no").locator("input"));
    await d.type(data.vehicle);
    await page.keyboard.press("Tab");
    await d.click(field("distance").locator("input"));
    await d.replace(String(data.distance));
    await page.keyboard.press("Tab");
    await d.hold(300);

    await d.step("Submit the invoice");
    await page.keyboard.press("ControlOrMeta+S");
    await page.waitForFunction("!cur_frm.is_dirty() && !cur_frm.is_new()");
    await d.wait(800);
    await d.click(page.locator(".page-actions .primary-action:visible"));
    await d.click(page.getByRole("button", { name: "Yes", exact: true }));
    await page.waitForFunction("cur_frm.doc.docstatus === 1");

    await d.step("India Compliance gets the e-Waybill");
    await d.click(tab("Details"));
    // Generation runs after the submit response; reload until the number lands.
    await page.waitForFunction(
      () => (cur_frm.doc.ewaybill ? true : (cur_frm.reload_doc(), false)),
      null,
      { timeout: 90000, polling: 2000 },
    );
    await field("ewaybill").waitFor({ state: "visible" });
    await d.wait(600);
    await d.focus(field("ewaybill"), { zoom: 1.6 });
    await d.hold(2200);
    await d.step(null);
    await d.hold(500);
    d.end();

    // --- Stills ---
    const head = page.locator(".page-head:visible").first();
    const dialog = page.locator(".modal-dialog:visible .modal-content").first();
    const button = (name) => page.locator(`.inner-group-button[data-label="${name}"]:visible button`).first();
    const menuItem = (name) => page.getByRole("menuitem", { name, exact: true }).first();
    const open = async (route) => {
      await page.goto(new URL(`/desk/${route}`, page.url()).href);
      await d.ready();
      // The header then holds its title and its buttons on one line of a still.
      await page.addStyleTag({ content: `${hideSandbox} .page-head .page-icon-group { display: none !important }` });
      await d.wait(400);
    };
    const choose = async (item) => {
      await button("e-Waybill").click();
      await menuItem(item).waitFor();
      await d.wait(400);
    };
    const fill = async (values) => {
      await page.waitForFunction("window.cur_dialog?.display");
      await page.evaluate((v) => cur_dialog.set_values(v), values);
    };
    const close = async () => {
      await page.evaluate(() => cur_dialog.hide());
      await d.wait(700);
    };
    // A menu item without its padding, so the ring clears the item next to it.
    const row = (item) => ({
      boundingBox: async () => {
        const b = await item.boundingBox();
        return { ...b, y: b.y + 5, height: b.height - 10 };
      },
    });

    // The sidebar on the right takes 277 px, so the form itself is then one still wide.
    await page.setViewportSize({ width: 1285, height: 1100 });
    await open(`sales-invoice/${data.pending[0]}`);
    await page.waitForFunction("cur_frm?.doc?.docstatus === 1");
    await tab("More Info").click();
    await d.wait(400);
    if (!(await field("vehicle_no").isVisible())) await transport.locator(".section-head").click();
    await page.evaluate(({ vehicle, distance }) => cur_frm.set_value({ vehicle_no: vehicle, distance }), data);
    await d.wait(500);
    // The phone page puts the tabs far above the section, so this still has no phone copy; its crop made by hand stays.
    await d.shot("transport", [transport, page.locator(".form-tabs-list:visible").first()], {
      pad: 0,
      top: 96,
      ring: [field("vehicle_no"), field("distance")],
      phone: false,
    });

    await page.setViewportSize({ width: 1008, height: 1100 });

    await open(`sales-invoice/${data.pending[0]}`);
    await page.waitForFunction("cur_frm?.doc?.docstatus === 1");
    await choose("Generate");
    // A narrow page moves the e-Waybill button into a menu, so the phone still cuts the open menu out of this page.
    const menu = page.locator(".es-menu:visible", { has: page.getByRole("menuitem", { name: "Fetch if Generated", exact: true }) }).first();
    await d.shot("menu", [head, menuItem("Fetch if Generated"), field("customer")], {
      ring: row(menuItem("Generate")),
      phone: { crop: true, targets: [button("e-Waybill"), menu], css: d.alone('.page-head .inner-group-button[data-label="e-Waybill"]', ".es-menu") },
    });
    await menuItem("Generate").click();
    await fill({ transporter: data.transporter, vehicle_no: data.vehicle });
    await d.wait(1200);
    await d.shot("dialog", [head, dialog]);
    await close();

    await choose("Mark as Generated");
    await menuItem("Mark as Generated").click();
    await fill({ ewaybill: "661612000300", e_waybill_date: `${data.today} 10:15:00`, valid_upto: `${data.valid_upto} 23:59:00` });
    await d.wait(600);
    await d.shot("mark_generated", [head, dialog]);
    await close();

    await open(`sales-invoice?name=${encodeURIComponent(JSON.stringify(["in", data.pending]))}`);
    // As a user drags the column wider, each customer's name shows in full; each filter is as wide as its text.
    await page.addStyleTag({
      content: `.list-row-col.list-subject { flex: 0 0 230px !important; max-width: none !important }
        .standard-filter-section .frappe-control { flex: none !important; width: auto !important; max-width: none !important }
        .standard-filter-section input { field-sizing: content; width: auto !important; min-width: 0 }`,
    });
    for (const name of data.pending) await page.locator(`.list-row-checkbox[data-name="${name}"]`).first().check();
    const actions = page.locator(".page-head:visible .actions-btn-group button").first();
    await actions.click();
    await menuItem("Generate e-Waybill JSON").waitFor();
    await d.wait(400);
    // Held from now: the phone still hides the rest of the page, and a hidden button cannot be found again.
    const held = await actions.elementHandle();
    const actionsButton = { elementHandle: async () => held, boundingBox: () => held.boundingBox() };
    await d.shot("bulk", [head, menuItem("Copy to Clipboard")], {
      pad: 4,
      phone: {
        crop: true,
        css: d.alone(".page-head .actions-btn-group", ".es-menu"),
        targets: [actionsButton, page.locator(".es-menu:visible", { has: page.getByRole("menuitem", { name: "Copy to Clipboard", exact: true }) }).first()],
      },
      ring: ["Generate e-Waybill JSON", "Bulk Update Transporter Detail", "Enqueue Bulk e-Waybill Generation"].map((name) => row(menuItem(name))),
    });
  },
};
