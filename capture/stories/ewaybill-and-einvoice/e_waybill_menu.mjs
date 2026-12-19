// Stills only: what Aarav Textiles can do with an e-Waybill after it is generated. One picture per action in the menu,
// then the log of an e-Waybill that was cancelled, and the 2 print formats.
// The prints show the page's shipment with Sahyog Roadlines. Its portal reply comes from pages/e_waybill.py, not the sandbox,
// which would fill the print with NIC's test GSTINs.
export default {
  world: "aarav",
  url: "/desk/sales-invoice",
  prepare: "e_waybill.documents",
  async run(d, data) {
    d.end();
    const { field, page } = d;
    await page.setViewportSize({ width: 1008, height: 1100 });
    const visible = (selector, text) => page.locator(`${selector}:visible`, text ? { hasText: text } : {}).first();
    const head = visible(".page-head");
    const dialog = visible(".modal-dialog .modal-content");
    const menuItem = (name) => page.getByRole("menuitem", { name, exact: true }).first();
    const open = async (route) => {
      await page.goto(new URL(`/desk/${route}`, page.url()).href);
      await page.waitForFunction("window.cur_frm?.doc && !cur_frm.is_new()");
      await d.ready();
      // Notes that only a sandbox shows, and the arrows, so the header fits on one line of a still.
      await page.addStyleTag({
        content: `[data-fieldname=irn] .help-box, [data-fieldname=ewaybill] .help-box, .ic-sandbox-mode, .page-head .page-icon-group,
          [data-fieldname=is_generated_in_sandbox_mode] { display: none !important }`,
      });
      await d.wait(400);
    };
    const choose = async (item) => {
      // A still leaves the menu open, and another click would close it.
      if (!(await menuItem(item).isVisible())) {
        await page.locator('.inner-group-button[data-label="e-Waybill"]:visible button').first().click();
        await menuItem(item).waitFor();
      }
      await d.wait(400);
    };
    // Opens the dialog of one action, fills it, and takes it. Nothing is sent.
    const take = async (shot, item, values) => {
      await choose(item);
      await menuItem(item).click();
      await page.waitForFunction("window.cur_dialog?.display");
      await page.evaluate((v) => cur_dialog.set_values(v), values);
      await d.wait(1200);
      await d.shot(shot, [head, dialog]);
      await page.evaluate(() => cur_dialog.hide());
      await d.wait(700);
    };

    await open(`sales-invoice/${data.moving}`);
    await choose("Update Vehicle Info");
    // A small pad ends the still above "Withholding", the second line of the tick box beside the e-Waybill number.
    // A narrow page moves the e-Waybill button into a menu, so the phone still cuts the open menu out of this page.
    const menu = page.locator(".es-menu:visible", { has: page.getByRole("menuitem", { name: "Mark as Cancelled", exact: true }) }).first();
    const group = page.locator('.inner-group-button[data-label="e-Waybill"]:visible button').first();
    await d.shot("menu", [head, menuItem("Mark as Cancelled"), field("ewaybill")], {
      pad: 5,
      phone: { crop: true, targets: [group, menu], css: d.alone('.page-head .inner-group-button[data-label="e-Waybill"]', ".es-menu") },
    });
    await take("vehicle", "Update Vehicle Info", {
      place_of_change: "Pune", state: "Maharashtra", vehicle_no: data.new_vehicle, reason: "Due to Break Down",
    });
    await take("transporter", "Update Transporter", { transporter: data.transporter });
    await take("cancel", "Cancel", { reason: "Order Cancelled" });
    // 4 hours before it expires, when Extend is open. Changed on this page only.
    await page.evaluate(() => {
      cur_frm.doc.__onload.e_waybill_info.valid_upto = moment().add(4, "hours").format("YYYY-MM-DD HH:mm:ss");
    });
    await take("extend", "Extend Validity", {
      remaining_distance: 70, current_place: "Tumakuru", current_pincode: "572101", current_state: "Karnataka",
      reason: "Transshipment",
    });

    await open(`e-waybill-log/${data.cancelled}`);
    await d.shot("log", [head, field("cancel_remark")]);
    const comment = visible(".timeline-item", "Vehicle Info has been updated");
    // At 400 px the comment's table puts "Vehicle No" on 2 lines.
    await d.shot("log_comment", comment, { phone: { width: 460 } });

    for (const [shot, format] of [["print", "e-Waybill"], ["print_detailed", "e-Waybill Detailed"]]) {
      const query = new URLSearchParams({ doctype: "e-Waybill Log", name: data.ewaybill, format, no_letterhead: "1" });
      await page.goto(new URL(`/printview?${query}`, page.url()).href);
      await d.ready();
      await page.setViewportSize({ width: 1008, height: 1500 });
      await d.wait(500);
      await d.shot(shot, page.locator(".print-format").first(), { pad: 0, top: 20 });
    }
  },
};
