// Stills for "Credit notes and debit notes": a debit note to Tanvi Agro Foods, and a return to Navrang Computers, on
// Resilient Tech's December 2025. Each is a draft as the reader fills it, never saved. The video is credit_and_debit_notes.mjs.
export default {
  world: "resilient",
  url: "/desk",
  prepare: "credit_and_debit_notes.december",
  async run(d, docs) {
    const { page } = d;
    d.end();
    // A form is then exactly one still wide, and tall enough never to scroll.
    await page.setViewportSize({ width: 1008, height: 1400 });
    // Leaves an unsaved form without the "Leave site?" prompt.
    page.on("dialog", (dialog) => dialog.accept());

    // The control on screen, not a hidden copy on another tab.
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const head = page.locator(".page-head:visible").first();
    const route = async (path) => {
      await page.goto(new URL(`/desk/${path}`, page.url()).href);
      await d.ready();
      await page.addStyleTag({ content: "#alert-container,.tooltip{display:none!important}" });
      await page.evaluate(() => window.cur_frm?.sidebar?.sidebar?.parent().hide());
      await d.wait(700);
    };
    // Waits for the form, and names what it holds if it never gets there.
    const until = (check) =>
      page.waitForFunction(check, null, { timeout: 20000 }).catch(async () => {
        const doc = await page.evaluate(() => {
          const { customer, supplier, is_debit_note, return_against, total_taxes_and_charges, items, taxes } = cur_frm.doc;
          return JSON.stringify({ customer, supplier, is_debit_note, return_against, total_taxes_and_charges,
            items: items?.map((r) => [r.item_code, r.qty, r.rate]), taxes: taxes?.map((r) => [r.account_head, r.tax_amount]) });
        });
        throw new Error(`${check} never held: ${doc}`);
      });
    const settle = async () => {
      // Out of the cell, so the rows look the same, and back to the top of the form.
      await page.evaluate(() => {
        document.activeElement?.blur();
        frappe.ui.form.editable_row?.toggle_editable_row(false);
        (document.querySelector(".main-section") || document.scrollingElement).scrollTop = 0;
      });
      await d.wait(800);
    };

    // Captures wait in a queue, so one still that fails leaves the others taken. The run fails at the end.
    const failed = [];
    const still = (name, take) => take().catch((e) => failed.push(`${name}: ${e.message}`));

    await still("debit_note", async () => {
      await route("sales-invoice/new");
      await page.waitForFunction(() => cur_frm?.is_new() && cur_frm.doctype === "Sales Invoice");
      // In the order a reader fills it, so the label of Return Against is the one the reader sees.
      const label = async (when) =>
        console.log(`debit_note ${when}: ${await page.evaluate(() => $(".frappe-control[data-fieldname=return_against] .control-label:visible").text())}`);
      await page.evaluate(() => cur_frm.set_value({ set_posting_time: 1, posting_date: "2025-12-22" }));
      await page.evaluate(() => cur_frm.set_value("customer", "Tanvi Agro Foods LLP"));
      await until(() => cur_frm.doc.customer_address && cur_frm.doc.taxes?.length === 2);
      await d.wait(2000);
      await field("is_debit_note").locator("input[data-fieldname]").click();
      await d.wait(1000);
      await label("after the tick");
      await page.evaluate((invoice) => cur_frm.set_value({ return_against: invoice, due_date: "2025-12-22" }), docs.tanvi);
      await d.wait(1000);
      await label("after Return Against");
      await page.evaluate(() => {
        const row = cur_frm.doc.items[0] || cur_frm.add_child("items");
        return frappe.model.set_value(row.doctype, row.name, "item_code", "Annual Support");
      });
      // With an invoice in Return Against, ERPNext fetches no rate: the reader enters the difference.
      await until(() => cur_frm.doc.items[0].item_name && cur_frm.doc.taxes?.length === 2);
      await d.wait(1000);
      await page.evaluate(() => {
        const row = cur_frm.doc.items[0];
        return frappe.model.set_value(row.doctype, row.name, "rate", 10000);
      });
      await until(() => cur_frm.doc.total_taxes_and_charges === 1800);
      await label("after the rate");
      await settle();
      const top = page.locator(".form-section:visible", { has: page.locator('[data-fieldname="is_debit_note"]') }).first();
      await d.shot("debit_note", [head, top], { ring: [field("return_against"), field("is_debit_note")] });
    });

    await still("purchase_return", async () => {
      await route(`purchase-invoice/${encodeURIComponent(docs.navrang)}`);
      await page.waitForFunction((name) => cur_frm?.doc?.name === name, docs.navrang);
      await page.locator('.inner-group-button[data-label="Create"]:visible button').first().click();
      await page.getByRole("menuitem", { name: "Return / Debit Note", exact: true }).first().click();
      await page.waitForFunction(() => cur_frm?.is_new() && cur_frm.doc.is_return === 1 && cur_frm.doc.items?.length);
      await d.wait(800);
      await page.evaluate(async () => {
        await cur_frm.set_value({ set_posting_time: 1, posting_date: "2025-12-10" });
        await cur_frm.set_value({ bill_no: "NCM/CN/2526/031", bill_date: "2025-12-10" });
        const row = cur_frm.doc.items[0];
        await frappe.model.set_value(row.doctype, row.name, "qty", -2);
      });
      await page.waitForFunction(() => cur_frm.doc.total_taxes_and_charges === -540);
      await page.evaluate(() => cur_frm.refresh_fields());
      await settle();
      await d.shot("purchase_return", [head, field("bill_date")], {
        ring: field("bill_no"),
        phone: { css: d.only("supplier", "is_return", "return_against", "bill_no", "bill_date") },
      });
    });

    if (failed.length) throw new Error(failed.join("\n"));
  },
};
