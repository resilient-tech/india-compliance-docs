// Stills for input_service_distribution.md: 1 for each step, then an invoice for 1 branch and 1 from an ISD outside ERPNext.
import { disable } from "./input_service_distribution.mjs";

export default {
  world: "aarav",
  url: "/desk/purchase-invoice/PINV-26-00041",
  prepare: "isd.submitted_bills",
  async run(d) {
    try {
      await stills(d);
    } finally {
      disable();
    }
  },
};

async function stills(d) {
  d.end();
  const { page } = d;
  // The form is then exactly one still wide, so no still cuts a word at its edge, and tall enough never to scroll.
  await page.setViewportSize({ width: 1008, height: 1800 });
  // Without the sidebar of a form, and with a dialog and an open row as wide as a still. The open row is sized in % and vh,
  // which change while a still is captured beyond the viewport, so it gets fixed pixels.
  await page.addStyleTag({
    content: `.layout-side-section:has(.form-sidebar){display:none!important}
      .modal-dialog.modal-xl{max-width:960px}
      .grid-row-open .form-in-grid{top:24px!important;left:24px!important;transform:none!important;width:960px!important;max-width:960px!important}
      .grid-row-open .form-in-grid .grid-form-body{max-height:none!important}`,
  });
  const visible = (selector, text) => page.locator(`${selector}:visible`, text ? { hasText: text } : {}).first();
  // The forms opened before stay in the page, so the first match can be a hidden one.
  const field = (name) => visible(`.frappe-control[data-fieldname="${name}"]`);
  const section = (name) => page.locator(".form-section:visible", { has: page.locator(`[data-fieldname="${name}"]`) }).first();
  // A section of the open row; the form's own section around the table holds the same fields.
  const rowSection = (name) => page.locator(".grid-row-open .form-in-grid .form-section:visible", { has: page.locator(`[data-fieldname="${name}"]`) }).first();
  const tab = (name) => page.locator("[role=tab]:visible").getByText(name, { exact: true }).first();
  const action = (label) => visible(".page-actions .primary-action", label);
  const button = (label) => visible(".modal-dialog button", label);
  const row = (state) => visible(".modal-dialog .grid-body .grid-row", state);
  const head = visible(".page-head");
  const table = field("distribution_table");
  // Without its padding, so the ring runs along the borders of the row and clears the rows next to it.
  const inner = (row) => ({
    boundingBox: async () => {
      const b = await row.boundingBox();
      return { ...b, y: b.y + 8, height: b.height - 16 };
    },
  });
  // A row keeps its input boxes after an edit.
  const closeRow = () => page.evaluate(() => frappe.ui.form.editable_row?.toggle_editable_row(false));
  const enter = async (target, text) => {
    await target.click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.type(text);
    // Tab in the last row of a table would add an empty one.
    await page.evaluate(() => document.activeElement.blur());
    await d.wait(700);
  };
  const pick = async (name, text) => {
    await field(name).locator("input").click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.type(text);
    await visible("ul[role=listbox] [role=option]", text).click();
    await d.wait(900);
  };
  // The page tells the reader to save and submit, so the run fails when the form does not submit.
  const submit = async () => {
    await page.evaluate(() => cur_frm.save("Submit"));
    await page.waitForFunction(() => cur_frm.doc.docstatus === 1 || $(".modal.show .msgprint").length, null, { timeout: 20000 });
    const error = await page.evaluate(() => cur_frm.doc.docstatus !== 1 && $(".modal.show .msgprint").text());
    if (error) throw new Error(`${await page.evaluate(() => cur_frm.doctype)} did not submit: ${error}`);
  };
  const open = async (doctype) => {
    await page.evaluate((doctype) => frappe.new_doc(doctype), doctype);
    await page.waitForFunction(
      (doctype) => cur_frm?.doctype === doctype && cur_frm.is_new() && cur_frm.doc.company_address && cur_frm.doc.party_address,
      doctype,
    );
    await d.ready();
  };

  await page.waitForFunction("cur_frm?.doc?.docstatus === 1");
  await tab("Address & Contact").click();
  await d.wait(800);
  await d.shot("address", section("billing_address"), { pad: 0 });
  await tab("Details").click();
  await d.wait(800);
  await d.shot("applicable", [head, section("is_isd_applicable")], { pad: 0, ring: field("is_isd_applicable") });

  await visible('.inner-group-button[data-label="Create"] button').click();
  await page.getByRole("menuitem", { name: "ISD Distribution Invoices" }).click();
  await row("Haryana").waitFor();
  await d.wait(1000);
  // On a phone the dialog shows each branch by its address and state, each on 1 line.
  const branches = d.columns("distribution_table", { address: 255, gst_state: 120 });
  // The bill's 4 pairs of label and value sit 2 to a line, as wide as a phone allows.
  const pairs = `.modal.show table.table-condensed tr { display: grid; grid-template-columns: 200px 1fr }
    .modal.show table.table-condensed :is(th, td) { white-space: nowrap }`;
  await d.shot("branches", visible(".modal-dialog .modal-content"), { pad: 0, phone: { width: 490, css: [branches, pairs].join("\n") } });

  await row("Haryana").locator(".grid-row-check").click();
  await d.wait(400);
  await d.shot("delete", table, { pad: 12, ring: inner(row("Haryana")), phone: { width: 440, css: branches } });
  await visible(".modal-dialog .grid-remove-rows").click();
  await row("Haryana").waitFor({ state: "detached" });
  for (const [state, turnover] of [["Tamil Nadu", "20000000"], ["Maharashtra", "30000000"], ["Gujarat", "50000000"]]) {
    await enter(row(state).locator('[data-fieldname="turnover_amount"]').first(), turnover);
  }
  await page.waitForFunction(() => cur_dialog.get_value("total_turnover") === 100000000);
  await closeRow();
  // Off the rows: a hovered one is grey.
  await page.mouse.move(500, 900);
  await d.wait(500);
  await d.shot("turnover", [table, visible('.modal-dialog [data-fieldname="total_turnover"]')], {
    pad: 10,
    // Wider, so each address and amount fits on 1 line; the long headings take 2.
    phone: { width: 550, css: d.columns("distribution_table", { address: 255, turnover_amount: 140, distribution_ratio: 90 }) },
  });

  await button("Create ISD Distribution Invoices").click();
  await button("View Invoices").waitFor();
  await d.wait(700);
  await button("View Invoices").click();
  await page.waitForFunction(() => cur_list?.doctype === "ISD Distribution Invoice" && cur_list.data.length === 3);
  // Off the rows: a hovered one is grey.
  await page.mouse.move(500, 900);
  await d.wait(1200);
  // A small pad on a phone, so the page sizes under the list stay out.
  await d.shot("drafts", [head, visible(".frappe-list .list-row-container:last-child")], { phone: { pad: 6 } });

  await page.evaluate(async () => {
    const filters = { party_address: "Bhiwandi Branch-Billing", docstatus: 0 };
    const { message } = await frappe.db.get_value("ISD Distribution Invoice", filters, "name");
    frappe.set_route("Form", "ISD Distribution Invoice", message.name);
  });
  await page.waitForFunction(() => cur_frm?.doc?.party_address === "Bhiwandi Branch-Billing");
  await d.ready();
  // The phone stills of the invoices keep the turnover, the items and the taxes.
  const invoice = (...fields) => ({
    css: [
      d.only(...fields, "branch_turnover", "total_turnover", "distribution_ratio", "source_items", "taxes"),
      d.columns("source_items", { item_code: 180, distributed_igst: 160 }),
      d.columns("taxes", { account_head: 200, tax_amount: 140 }),
    ].join("\n"),
  });
  await d.shot("draft", [section("party_address"), section("purchase_invoice"), section("grand_total")], {
    pad: 0,
    phone: { ...invoice("party_address", "purchase_invoice"), targets: [section("party_address"), section("taxes")] },
  });

  await action("Submit").click();
  await button("Yes").waitFor();
  await d.wait(500);
  await button("Yes").click();
  await page.waitForFunction(() => cur_frm.doc.docstatus === 1);
  await d.ready();
  await tab("Connections").click();
  const links = visible(".form-documents");
  await links.waitFor();
  await d.wait(800);
  await d.shot("connections", [head, links], { ring: links.locator('.document-link[data-doctype="ISD Recipient Invoice"]') });

  await open("ISD Distribution Invoice");
  await pick("party_address", "Bhiwandi Branch");
  await pick("purchase_invoice", "PINV-26-00042");
  await page.waitForFunction(() => cur_frm.doc.source_items?.length === 1);
  await enter(field("branch_turnover").locator("input"), "30000000");
  await enter(field("total_turnover").locator("input"), "50000000");
  await closeRow();
  await d.wait(500);
  await d.shot("direct", [section("party_address"), section("taxes")], { pad: 0, phone: invoice("party_address", "purchase_invoice") });
  await submit();

  await open("ISD Recipient Invoice");
  await pick("company_address", "Tiruppur Branch");
  await field("is_against_party").locator("input").first().click();
  await page.waitForFunction(() => cur_frm.doc.party_address === "Aarav Textiles ISD Office-Billing");
  await d.ready();
  await enter(field("external_isd_invoice_number").locator("input"), "ISD/26-27/0041");
  await field("source_items").locator(".btn-open-row").first().click();
  await d.wait(800);
  await pick("item_code", "Advertising Campaign");
  await enter(field("distributed_expense").locator("input"), "10000");
  await enter(field("distributed_igst").locator("input"), "1800");
  await d.shot("external_row", [rowSection("item_code"), field("distributed_igst")], {
    pad: 10,
    ring: [field("distributed_expense"), field("distributed_igst")],
  });
  await page.keyboard.press("Escape");
  await d.wait(800);
  await closeRow();
  await d.wait(500);
  await d.shot("external", [section("company_address"), section("taxes")], {
    pad: 0,
    ring: field("external_isd_invoice_number"),
    phone: invoice("company_address", "party", "external_isd_invoice_number"),
  });
  await submit();
}
