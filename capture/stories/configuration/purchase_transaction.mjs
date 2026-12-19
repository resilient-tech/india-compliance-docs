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
      await d.hold(200);
      await d.focus(field("supplier"), { zoom: 1.6 });
      await d.click(field("supplier").locator("input"));
      await d.type("Frappe", 40);
      await d.pick("Frappe Technologies");

      await d.step("Enter the number and date of the bill");
      await d.focus(field("bill_no"), { zoom: 1.6 });
      await d.click(field("bill_no").locator("input"));
      await d.type(bill_no, 30);
      await d.click(field("bill_date").locator("input"));
      await d.type("01-12-2026", 30);
      await page.keyboard.press("Tab");
      await page.waitForFunction(() => cur_frm.doc.bill_date === "2026-12-01");
      await d.hold(300);

      await d.step("1 month of hosting costs ₹25,000");
      await d.focus(field("items"), { zoom: 1.5 });
      await d.click(cell("items", 1, "item_code"));
      await d.type("Frappe Cl", 40);
      await d.pick("Frappe Cloud Hosting");
      await d.click(cell("items", 1, "rate"));
      await page.keyboard.press("ControlOrMeta+A");
      await d.type("25000", 40);
      // Tab in the last cell would add an empty row.
      await page.evaluate(() => document.activeElement.blur());
      await page.waitForFunction(() => cur_frm.doc.total_taxes_and_charges === 4500);

      // The video stays under 30 s, so the GSTINs are only in a still.
      await d.step("Frappe is in Maharashtra, so IGST applies");
      await d.focus(field("taxes"), { zoom: 1.6 });
      await d.move(cell("taxes", 1, "rate"));
      await d.hold(1200);
      // The bill date set the due date to 1 December, which would show the bill as overdue. Off screen here.
      await page.evaluate(() => cur_frm.set_value("due_date", "2026-12-31"));

      await d.step("Save the invoice, then submit it");
      await d.click(primary());
      await page.waitForFunction(() => !cur_frm.is_new() && !cur_frm.is_dirty());
      await d.wait(300);
      await d.click(primary());
      await d.click(page.locator(".modal-dialog:visible .btn-modal-primary, .modal-dialog:visible .btn-primary").first());
      await page.waitForFunction(() => cur_frm.doc.docstatus === 1);
      await d.wait(200);

      await d.step("₹29,500 in total, with ₹4,500 of ITC");
      await d.focus(field("grand_total"), { zoom: 1.5 });
      await d.hold(1300);

      await d.step(null);
      await d.hold(400);
      d.end();

      // The form is then exactly one still wide, so no still cuts a word at its edge, and tall enough never to scroll.
      await page.setViewportSize({ width: 1008, height: 1100 });
      await page.addStyleTag({ content: "#alert-container{display:none!important}" });
      await page.evaluate(() => cur_frm.sidebar.sidebar.parent().hide());
      await d.wait(800);
      const head = page.locator(".page-head:visible").first();

      // The video ends low on the form, and the head stays on top as the page scrolls, so start from the top.
      await page.evaluate(() => {
        (document.querySelector(".main-section") || document.scrollingElement).scrollTop = 0;
      });
      await d.wait(300);
      await d.shot("bill", [head, field("supplier"), field("bill_no"), field("bill_date")], { ring: [field("bill_no"), field("bill_date")] });
      // The ring runs along the row's borders, so it clears the text of the header.
      const gstRow = field("taxes").locator('.grid-row[data-idx="1"]').first();
      const inRow = {
        boundingBox: async () => {
          const b = await gstRow.boundingBox();
          return { ...b, y: b.y + 6, height: b.height - 12 };
        },
      };
      // Wide enough for the whole account name, as a user drags the column.
      await page.evaluate(() =>
        cur_frm.fields_dict.taxes.grid.wrapper
          .find('.grid-static-col[data-fieldname="account_head"]')
          .css({ width: 210, flex: "0 0 210px" }),
      );
      await d.shot("taxes", [field("taxes_and_charges"), field("taxes"), field("total_taxes_and_charges")], {
        pad: 8,
        ring: inRow,
        phone: {
          css: [
            d.only("taxes_and_charges", "taxes", "total_taxes_and_charges"),
            d.columns("taxes", { account_head: 168, rate: 70, tax_amount: 100 }),
          ].join("\n"),
        },
      });
      await tab("Address & Contact").click();
      await d.wait(600);
      // The Supplier GSTIN is at the top of this long tab, so the still shows its bottom, which the reader would miss.
      const billing = page.locator(".form-section:visible", { has: page.locator('[data-fieldname="billing_address"]') }).first();
      await d.shot("gstins", billing, { pad: 8, ring: [field("company_gstin"), field("place_of_supply")] });
    } finally {
      // Other pages read this site's year, so take the bill back.
      await page.evaluate(() => cur_frm.doc.docstatus === 1 && frappe.xcall("frappe.client.cancel", { doctype: cur_frm.doctype, name: cur_frm.docname }));
    }
  },
};
