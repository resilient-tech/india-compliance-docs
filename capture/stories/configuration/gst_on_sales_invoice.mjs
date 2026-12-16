// Aarav Textiles (Surat) bills a Bengaluru buyer, then an Ahmedabad buyer; IC picks IGST, then CGST + SGST.
export default {
  world: "aarav",
  url: "/desk/sales-invoice/new",
  prepare: null,
  async run(d) {
    const { field, cell } = d;

    await d.step("Aarav Textiles bills a buyer in Bengaluru");
    await d.hold(1100);
    await d.focus(field("customer"), { zoom: 1.7 });
    await d.click(field("customer").locator("input"));
    await d.type("Rangoli");
    await d.pick("Rangoli Apparels");

    await d.step("Add the fabric and the metres sold");
    await d.focus(field("items"), { zoom: 1.5 });
    await d.click(cell("items", 1, "item_code"));
    await d.type("Cotton Poplin");
    await d.pick("Cotton Poplin 60s");
    await d.click(cell("items", 1, "qty"));
    await d.replace("250");
    await d.page.keyboard.press("Tab");
    await d.page.waitForFunction("cur_frm.doc.total_taxes_and_charges > 1000");
    await d.hold(800);

    await d.step("Buyer is in Karnataka, so IGST 5% applies");
    await d.focus(field("taxes"), { zoom: 1.6 });
    await d.move(cell("taxes", 1, "rate"));
    await d.hold();

    await d.step("Switch to a buyer in Ahmedabad");
    await d.focus(field("customer"), { zoom: 1.7 });
    await d.click(field("customer").locator("input"));
    await d.replace("Rathi");
    await d.pick("Rathi Fashions");

    await d.step("Same state as Surat: CGST 2.5% + SGST 2.5%");
    await d.focus(field("taxes"), { zoom: 1.6 });
    await d.move(cell("taxes", 2, "rate"));
    await d.hold(3000);

    await d.step(null);
    await d.hold(700);
    d.end();

    await d.shot(
      "taxes",
      [field("taxes_and_charges"), field("taxes"), field("total_taxes_and_charges")],
      { ring: field("taxes") },
    );
    await d.shot("customer", [field("posting_date"), field("customer")], {
      ring: field("customer"),
    });
  },
};
