// Resilient Tech (Vadodara) bills a Mysuru client for ERPNext implementation; IC picks IGST 18%.
export default {
  world: "resilient",
  url: "/desk/sales-invoice/new",
  prepare: null,
  async run(d) {
    const { field, cell, page } = d;
    const tab = (name) => page.getByRole("tab", { name, exact: true });

    await d.step("Resilient Tech bills a client in Mysuru");
    await d.hold(1100);
    await d.focus(field("customer"), { zoom: 1.7 });
    await d.click(field("customer").locator("input"));
    await d.type("Malnad");
    await d.pick("Malnad Silkweave");

    await d.step("Place of supply fills in: 29-Karnataka");
    await d.click(tab("Address & Contact"));
    await d.focus(field("place_of_supply"), { zoom: 1.6 });
    await d.move(field("place_of_supply").locator("input"));
    await d.hold(2000);
    await d.click(tab("Details"));

    await d.step("Add ₹1,00,000 of ERPNext implementation");
    await d.focus(field("items"), { zoom: 1.5 });
    await d.click(cell("items", 1, "item_code"));
    await d.type("ERPNext Imp");
    await d.pick("ERPNext Implementation");
    await page.waitForFunction("cur_frm.doc.total_taxes_and_charges > 1000");
    await d.hold(800);

    await d.step("Buyer is in Karnataka, so IGST 18% applies");
    await d.focus(field("taxes"), { zoom: 1.6 });
    await d.move(cell("taxes", 1, "rate"));
    await d.hold(3000);

    await d.step(null);
    await d.hold(700);
    d.end();

    // The ring runs along the row's borders, so it clears the text of the header.
    const gstRow = field("taxes").locator('.grid-row[data-idx="1"]').first();
    const inRow = {
      boundingBox: async () => {
        const b = await gstRow.boundingBox();
        return { ...b, y: b.y + 6, height: b.height - 12 };
      },
    };
    // The small pad leaves out the row of fields above the template.
    await d.shot(
      "taxes",
      [
        field("taxes_and_charges"),
        field("taxes"),
        field("total_taxes_and_charges"),
      ],
      { pad: 8, ring: inRow },
    );
    await tab("Address & Contact").click();
    await d.shot(
      "customer",
      [field("customer_address"), field("territory"), field("place_of_supply")],
      { ring: field("place_of_supply") },
    );
  },
};
