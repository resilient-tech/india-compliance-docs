// Resilient Tech creates the Bill of Entry for 20 headsets from Lumenport's bill of USD 600 (₹54,000): duty ₹10,800, then IGST ₹11,664 at 18%.
export default {
  world: "resilient",
  url: "/desk/purchase-invoice/PINV-26-00601", // HEADSETS_BILL in the page's data file
  prepare: "import_and_bill_of_entry.video",
  async run(d, { boe_no, boe_date, duty }) {
    const { page } = d;
    // The control on screen: the bill stays in the page behind the Bill of Entry, with its own Posting Date and Items.
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const cell = (table, row, name) => field(table).locator(`.grid-row[data-idx="${row}"] [data-fieldname="${name}"]`).first();
    const visible = (selector, text) => page.locator(`${selector}:visible`, text ? { hasText: text } : {}).first();
    const primary = (label) => visible(".page-actions .primary-action", label);
    const confirm = (label) => visible(".modal-dialog .btn-modal-primary, .modal-dialog .btn-primary", label);
    const section = (name) => page.locator(".form-section:visible", { has: page.locator(`[data-fieldname="${name}"]`) }).first();
    const span = (a, b) => ({
      boundingBox: async () => {
        const [p, q] = [await a.boundingBox(), await b.boundingBox()];
        const x = Math.min(p.x, q.x), y = Math.min(p.y, q.y);
        return { x, y, width: Math.max(p.x + p.width, q.x + q.width) - x, height: Math.max(p.y + p.height, q.y + q.height) - y };
      },
    });
    const date = boe_date.split("-").reverse().join("-");
    const typeDate = async (name) => {
      await d.click(field(name).locator("input"));
      await page.keyboard.press("ControlOrMeta+A");
      await d.type(date, 20);
      await page.keyboard.press("Escape");
      await page.waitForFunction(([name, value]) => cur_frm.doc[name] === value, [name, boe_date]);
    };

    await d.step("No GST on the bill, so Is BOE Applicable");
    await d.focus(section("is_boe_applicable"), { zoom: 1.5 });
    await d.move(field("is_boe_applicable").locator("label"));
    await d.hold(1300);

    await d.step("Create the Bill of Entry from the bill");
    await d.click(visible('.inner-group-button[data-label="Create"] button'));
    await d.click(page.getByRole("menuitem", { name: "Bill of Entry" }));
    await page.waitForFunction(() => cur_frm?.doctype === "Bill of Entry" && cur_frm.doc.items?.length === 1);
    // The columns a user picks with the gear icon, so the duty and the taxable value show. Not saved to the user's settings.
    await page.evaluate(() => {
      const columns = { item_code: 150, qty: 90, assessable_value: 150, customs_duty: 240, taxable_value: 150 };
      frappe.model.user_settings["Bill of Entry"] = {
        ...frappe.model.user_settings["Bill of Entry"],
        GridView: { "Bill of Entry Item": Object.entries(columns).map(([fieldname, width]) => ({ fieldname, width })) },
      };
      cur_frm.fields_dict.items.grid.reset_grid();
    });
    await d.wait(800);

    await d.step("Enter the number and date from customs");
    // From the number to the Posting Date at the right, so both stay in the frame.
    await d.focus(span(field("bill_of_entry_no"), field("posting_date")), { zoom: 1.5 });
    await d.click(field("bill_of_entry_no").locator("input"));
    await d.type(boe_no, 30);
    await typeDate("bill_of_entry_date");
    await typeDate("posting_date");
    await d.hold(300);

    await d.step("Customs charged ₹10,800 of duty");
    await d.focus(field("items"), { zoom: 1.4 });
    await d.click(cell("items", 1, "customs_duty"));
    await page.keyboard.press("ControlOrMeta+A");
    await d.type(String(duty), 60);
    // Tab in the last cell would add an empty row.
    await page.evaluate(() => document.activeElement.blur());
    await page.waitForFunction(() => cur_frm.doc.total_taxes === 11664);
    await page.evaluate(() => frappe.ui.form.editable_row?.toggle_editable_row(false));
    await d.move(cell("items", 1, "taxable_value"));
    await d.hold(900);

    await d.step("IGST at 18% of ₹64,800 is ₹11,664");
    await d.focus(field("taxes"), { zoom: 1.5 });
    await d.move(cell("taxes", 1, "tax_amount"));
    await d.hold(1100);

    await d.step("Submit: ₹22,464 to pay customs");
    await d.click(primary("Save"));
    await page.waitForFunction(() => !cur_frm.is_new() && !cur_frm.is_dirty());
    await primary("Submit").waitFor();
    await d.wait(300);
    await d.click(primary("Submit"));
    await confirm("Yes").waitFor();
    await d.wait(200);
    await d.click(confirm("Yes"));
    await page.waitForFunction(() => cur_frm.doc.docstatus === 1);
    await d.wait(500);
    await d.focus(field("total_amount_payable"), { zoom: 1.6 });
    await d.hold(1300);

    // Ends on the total: a pull back would show the alerts and the activity of the form.
    d.caption(null);
    await d.hold(400);
    d.end();
  },
};
