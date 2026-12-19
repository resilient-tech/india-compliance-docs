// Resilient Tech gives Malnad Silkweave a ₹20,000 discount on the invoice of 16 Dec 2026: a credit note, then its IRN
// from the sandbox. Stills: the Create menu, the discount and its GST, and the IRN. Stills of the other cases are in
// credit_and_debit_notes_stills.mjs.
const hideSandbox = "[data-fieldname=irn] .help-box, .ic-sandbox-mode { display: none !important }";

export default {
  world: "resilient",
  // Only the submitted invoices of 16 Dec 2026: earlier runs leave cancelled ones in the list.
  url: "/desk/sales-invoice?posting_date=2026-12-16&docstatus=1",
  prepare: "credit_and_debit_notes.e_invoice_sale",
  async run(d, { invoice, credited_on }) {
    const { page } = d;
    // The list stays in the page behind the form, with a customer field of its own.
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const cell = (table, idx, name) =>
      field(table).locator(`.grid-body .grid-row[data-idx="${idx}"] [data-fieldname="${name}"]`).first();
    const create = page.locator('.inner-group-button[data-label="Create"]:visible button').first();
    const menuItem = (name) => page.getByRole("menuitem", { name, exact: true }).first();
    const undo = [];
    await page.addStyleTag({ content: hideSandbox });
    await page.evaluate(() => {
      const show = frappe.show_alert;
      frappe.show_alert = (m, ...rest) => (/Sandbox Mode/.test(m?.message ?? m) ? null : show(m, ...rest));
    });

    try {
      await d.step("Open the invoice to Malnad Silkweave");
      await d.hold(500);
      await d.click(page.locator(`.list-row-container a[data-name="${invoice}"]:visible`).first());
      await page.waitForFunction((name) => cur_frm?.doc?.name === name && cur_frm.doc.irn, invoice);
      await page.addStyleTag({ content: hideSandbox });
      await d.wait(700);

      await d.step("Create a credit note from the invoice");
      await d.click(create);
      await menuItem("Return / Credit Note").waitFor();
      await d.wait(250);
      await d.click(menuItem("Return / Credit Note"));
      await page.waitForFunction(() => cur_frm?.is_new() && cur_frm.doc.is_return === 1 && cur_frm.doc.items?.length);
      await d.wait(300);
      // The day of the video is the date of the credit note; on another day, the story sets it.
      await page.evaluate((date) => {
        if (frappe.datetime.get_today() !== date) cur_frm.set_value({ set_posting_time: 1, posting_date: date });
      }, credited_on);

      await d.focus(field("return_against"), { zoom: 1.6 });
      await d.move(field("return_against"));
      await d.hold(700);

      await d.step("₹20,000 off, so IGST of ₹3,600 comes off");
      await d.focus(field("items"), { zoom: 1.5 });
      await d.click(cell("items", 1, "rate"));
      await page.keyboard.press("ControlOrMeta+A");
      await d.type("20000", 40);
      // Tab in the last cell would add an empty row.
      await page.evaluate(() => document.activeElement.blur());
      await page.waitForFunction(() => cur_frm.doc.total_taxes_and_charges === -3600);
      await d.wait(300);
      await d.focus(field("taxes"), { zoom: 1.5 });
      await d.move(cell("taxes", 1, "tax_amount"));
      await d.hold(800);

      // On save and on submit, ERPNext notes that the credit note keeps its own outstanding amount; the reader closes it.
      const message = page.locator(".modal-dialog:visible", { hasText: "Update Outstanding for Self" }).first();
      const closeMessage = async () => {
        if (!(await message.waitFor({ timeout: 6000 }).then(() => true, () => false))) return;
        await d.wait(500);
        await d.click(message.locator(".btn-modal-close").first());
        await message.waitFor({ state: "hidden" });
      };
      await d.step("Save, then submit the credit note");
      await page.evaluate(() => frappe.ui.form.editable_row?.toggle_editable_row(false));
      await page.keyboard.press("ControlOrMeta+S");
      await page.waitForFunction(() => !cur_frm.is_new() && !cur_frm.is_dirty());
      undo.unshift(await page.evaluate(() => cur_frm.docname));
      await closeMessage();
      const submit = page.locator(".page-actions .primary-action:visible", { hasText: "Submit" }).first();
      await d.click(submit);
      await d.click(page.getByRole("button", { name: "Yes", exact: true }).first());
      await page.waitForFunction(() => cur_frm.doc.docstatus === 1);
      await closeMessage();

      await d.step("India Compliance gets the IRN");
      // Generation runs after the submit response; reload until the IRN lands.
      await page.waitForFunction(() => (cur_frm.doc.irn ? true : (cur_frm.reload_doc(), false)), null, {
        timeout: 60000,
        polling: 1500,
      });
      await field("irn").waitFor({ state: "visible" });
      await d.wait(600);
      await d.focus(field("irn"), { zoom: 1.6 });
      await d.hold(1300);

      await d.step(null);
      await d.hold(500);
      d.end();

      // --- Stills: the form is then exactly one still wide, and tall enough never to scroll. ---
      await page.setViewportSize({ width: 1008, height: 1100 });
      const settle = async () => {
        // Without the arrows and the doctype before the name, the header holds the customer's whole name.
        await page.addStyleTag({
          content: `${hideSandbox} #alert-container, .page-head .page-icon-group, .page-head .es-breadcrumbs li:not(:last-child),
            .page-head .es-breadcrumbs li::before { display: none !important }`,
        });
        await page.evaluate(() => cur_frm.sidebar.sidebar.parent().hide());
        await page.evaluate(() => {
          (document.querySelector(".main-section") || document.scrollingElement).scrollTop = 0;
        });
        await d.wait(800);
      };
      const head = page.locator(".page-head:visible").first();
      // A table row without its vertical padding, so the ring runs along its borders and clears the rows next to it.
      const text = (row, inset = 6) => ({
        boundingBox: async () => {
          const b = await row.boundingBox();
          return { ...b, y: b.y + inset, height: b.height - 2 * inset };
        },
      });
      const top = page.locator(".form-section:visible", { has: page.locator('[data-fieldname="return_against"]') }).first();

      await settle();
      await d.shot("irn", [head, top], { ring: field("irn"), phone: { css: d.only("customer", "irn", "is_return", "return_against") } });

      // Wide enough for the whole account name, as a user drags the column.
      await page.evaluate(() =>
        cur_frm.fields_dict.taxes.grid.wrapper
          .find('.grid-static-col[data-fieldname="account_head"]')
          .css({ width: 210, flex: "0 0 210px" }),
      );
      const itemRow = field("items").locator('.grid-body .grid-row[data-idx="1"]').first();
      await d.shot("discount", [field("items"), field("taxes")], {
        pad: 8,
        ring: text(itemRow),
        phone: {
          width: 460,
          css: [
            d.only("items", "taxes"),
            d.columns("items", { item_code: 195, qty: 80, rate: 115 }),
            d.columns("taxes", { account_head: 170, tax_amount: 120 }),
          ].join("\n"),
        },
      });

      await page.goto(new URL(`/desk/sales-invoice/${encodeURIComponent(invoice)}`, page.url()).href);
      await page.waitForFunction((name) => window.cur_frm?.doc?.name === name, invoice);
      await d.ready();
      await settle();
      await create.click();
      await menuItem("Return / Credit Note").waitFor();
      await d.wait(500);
      // The menu item without its padding, so the ring clears the items next to it.
      const item = await menuItem("Return / Credit Note").boundingBox();
      const ring = { boundingBox: async () => ({ ...item, y: item.y + 5, height: item.height - 10 }) };
      // The whole first section, so the menu sits on the form and no word under it is cut.
      // A narrow page moves Create into a menu, so the phone still cuts the menu out of this page.
      const menu = page.locator(".es-menu:visible", { has: page.getByRole("menuitem", { name: "Return / Credit Note", exact: true }) }).first();
      await d.shot("create", [head, top], {
        ring,
        phone: { crop: true, targets: [create, menu], css: d.alone('.page-head .inner-group-button[data-label="Create"]', ".es-menu") },
      });
    } finally {
      // The GSTR-9 page reads this site's year, so take the credit note and the invoice back.
      await page.keyboard.press("Escape");
      await page.evaluate(async (names) => {
        for (const name of names) {
          const docstatus = await frappe.db.get_value("Sales Invoice", name, "docstatus").then((r) => r.message.docstatus);
          if (docstatus === 1) await frappe.xcall("frappe.client.cancel", { doctype: "Sales Invoice", name });
        }
      }, [...undo, invoice]);
    }
  },
};
