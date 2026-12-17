// Resilient Tech books the ₹10,000 bill of Meera Trivedi, a lawyer, under reverse charge: IC ticks Is Reverse Charge, adds
// CGST and SGST, then deducts them again in the RCM accounts. The stills of the page are in reverse_charge_stills.mjs.
export default {
  world: "resilient",
  url: "/desk/purchase-invoice/new",
  prepare: "reverse_charge.march",
  async run(d, { bill_no, automatic }) {
    const { field, cell, page } = d;
    const primary = () => page.locator(".page-actions .primary-action:visible");

    // Toasts would cover the form, and the sandbox badge is the demo site's, not the reader's.
    // The RCM accounts differ from the input accounts only at the end of the name, so the column shows it in full.
    await page.addStyleTag({
      content: `.es-toast-container, .ic-sandbox-mode { display: none !important }
        [data-fieldname="taxes"] .grid-static-col[data-fieldname="account_head"] { flex: 0 0 210px !important; width: 210px !important }`,
    });

    try {
      await page.evaluate(() => cur_frm.set_value({ set_posting_time: 1, posting_date: "2026-03-05" }));
      await d.step("Meera Trivedi bills legal fees in March");
      await d.hold(200);
      await d.focus(field("supplier"), { zoom: 1.6 });
      await d.click(field("supplier").locator("input"));
      await d.type("Meera", 40);
      await d.pick("Meera Trivedi");
      await page.waitForFunction(() => cur_frm.doc.is_reverse_charge && cur_frm.doc.taxes_and_charges);

      await d.step("India Compliance ticks Is Reverse Charge");
      await d.focus(field("is_reverse_charge"), { zoom: 1.7 });
      await d.hold(1400);

      await d.step("Her fee is ₹10,000");
      await d.focus(field("items"), { zoom: 1.5 });
      // Off screen: the number and date of her bill. The purchase page shows how to enter them.
      await page.evaluate((bill_no) => cur_frm.set_value({ bill_no, bill_date: "2026-03-05" }), bill_no);
      await d.click(cell("items", 1, "item_code"));
      await d.type("Legal", 40);
      await d.pick("Legal Fees");
      await d.click(cell("items", 1, "rate"));
      await page.keyboard.press("ControlOrMeta+A");
      await d.type("10000", 40);
      // Tab in the last cell would add an empty row.
      await page.evaluate(() => document.activeElement.blur());
      await page.waitForFunction(() => cur_frm.doc.taxes_and_charges_added === 1800 && cur_frm.doc.grand_total === 10000);

      await d.step("GST added, then deducted in RCM accounts");
      await d.focus(field("taxes"), { zoom: 1.5 });
      await d.hold(2600);

      await d.step("Save the bill, then submit it");
      await d.click(primary());
      await page.waitForFunction(() => !cur_frm.is_new() && !cur_frm.is_dirty());
      // Mid-screen, so the last zoom leaves out the header, where a March bill shows as Overdue in December.
      await d.scrollTo(field("grand_total"), 320, 600);
      await d.click(primary());
      await d.click(page.locator(".modal-dialog:visible .btn-modal-primary, .modal-dialog:visible .btn-primary").first());
      await page.waitForFunction(() => cur_frm.doc.docstatus === 1);
      await d.wait(200);

      await d.step("Submitted: the total stays ₹10,000");
      await d.focus(field("grand_total"), { zoom: 1.5 });
      await d.hold(1800);
      // The camera stays on the result to the last frame.
      d.caption(null);
      await d.hold(500);
      d.end();
    } finally {
      // The prepare turned off e-Invoice on submit, which other pages use.
      if (automatic) {
        await page.evaluate(
          (value) =>
            frappe.xcall("frappe.client.set_value", {
              doctype: "GST Settings",
              name: "GST Settings",
              fieldname: { auto_generate_e_invoice: value },
            }),
          automatic,
        );
      }
    }
  },
};
