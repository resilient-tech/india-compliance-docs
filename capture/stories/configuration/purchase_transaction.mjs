// Resilient Tech (Gujarat) books Frappe's hosting bill for December, from a new invoice to submit; IC picks IGST 18%.
export default {
  world: "resilient",
  url: "/desk/purchase-invoice/new",
  prepare: "purchase_transaction.hosting_bill",
  async run(d, { bill_no }) {
    const { field, cell, page } = d;
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const primary = () => page.locator(".page-actions .primary-action:visible");

    try {
      await page.evaluate(() =>
        cur_frm.set_value({ set_posting_time: 1, posting_date: "2026-12-03", due_date: "2026-12-31" }),
      );
      await d.step("Frappe bills Resilient Tech for hosting");
      await d.hold(700);
      await d.focus(field("supplier"), { zoom: 1.6 });
      await d.click(field("supplier").locator("input"));
      await d.type("Frappe");
      await d.pick("Frappe Technologies");

      await d.step("Enter the number and date of the bill");
      await d.focus(field("bill_no"), { zoom: 1.6 });
      await d.click(field("bill_no").locator("input"));
      await d.type(bill_no, 50);
      await d.click(field("bill_date").locator("input"));
      await d.type("01-12-2026", 50);
      await page.keyboard.press("Tab");
      await page.waitForFunction(() => cur_frm.doc.bill_date === "2026-12-01");
      await d.hold(600);

      await d.step("1 month of hosting costs ₹25,000");
      await d.focus(field("items"), { zoom: 1.5 });
      await d.click(cell("items", 1, "item_code"));
      await d.type("Frappe Cl");
      await d.pick("Frappe Cloud Hosting");
      await d.click(cell("items", 1, "rate"));
      await d.replace("25000");
      // Tab in the last cell would add an empty row.
      await page.evaluate(() => document.activeElement.blur());
      await page.waitForFunction(() => cur_frm.doc.total_taxes_and_charges === 4500);
      await d.hold(500);

      await d.step("Frappe is in Maharashtra, so IGST applies");
      await d.focus(field("taxes"), { zoom: 1.6 });
      await d.move(cell("taxes", 1, "rate"));
      await d.hold(2300);

      await d.step("Check the GSTINs and the place of supply");
      await d.click(tab("Address & Contact"));
      await d.focus(field("supplier_gstin"), { zoom: 1.5 });
      await d.move(field("supplier_gstin"));
      await d.hold(1200);
      await d.focus(field("place_of_supply"), { zoom: 1.5 });
      await d.move(field("place_of_supply"));
      await d.hold(1200);

      await d.step("Save the invoice, then submit it");
      await d.click(tab("Details"));
      await d.click(primary());
      await page.waitForFunction(() => !cur_frm.is_new() && !cur_frm.is_dirty());
      await d.wait(700);
      await d.click(primary());
      await d.click(page.locator(".modal-dialog:visible .btn-modal-primary, .modal-dialog:visible .btn-primary").first());
      await page.waitForFunction(() => cur_frm.doc.docstatus === 1);
      await d.wait(900);

      await d.step("₹29,500 in total, with ₹4,500 of ITC");
      await d.focus(field("grand_total"), { zoom: 1.5 });
      await d.hold(2400);

      await d.step(null);
      await d.hold(500);
      d.end();

      // The form is then exactly one still wide, so no still cuts a word at its edge, and tall enough never to scroll.
      await page.setViewportSize({ width: 1008, height: 1100 });
      await page.addStyleTag({ content: "#alert-container{display:none!important}" });
      await page.evaluate(() => cur_frm.sidebar.sidebar.parent().hide());
      await d.wait(800);
      const head = page.locator(".page-head:visible").first();

      await d.shot("bill", [head, field("supplier"), field("bill_date")], { ring: [field("bill_no"), field("bill_date")] });
      // The ring runs along the row's borders, so it clears the text of the header.
      const gstRow = field("taxes").locator('.grid-row[data-idx="1"]').first();
      const inRow = {
        boundingBox: async () => {
          const b = await gstRow.boundingBox();
          return { ...b, y: b.y + 6, height: b.height - 12 };
        },
      };
      await d.shot("taxes", [field("taxes_and_charges"), field("taxes"), field("total_taxes_and_charges")], { pad: 8, ring: inRow });
      await tab("Address & Contact").click();
      await d.wait(600);
      await d.shot("gstins", [head, field("supplier_gstin"), field("company_gstin"), field("place_of_supply")]);
    } finally {
      // Other pages read this site's year, so take the bill back.
      await page.evaluate(() => cur_frm.doc.docstatus === 1 && frappe.xcall("frappe.client.cancel", { doctype: cur_frm.doctype, name: cur_frm.docname }));
    }
  },
};
