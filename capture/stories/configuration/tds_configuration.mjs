// Resilient Tech books Chirag's 2nd wiring bill: with the ₹25,000 one before it he crosses ₹1,00,000, so TDS covers both.
export default {
  world: "resilient",
  url: "/desk/purchase-invoice/new",
  prepare: "tds.before_threshold",
  async run(d) {
    const { field, cell, page } = d;

    await page.evaluate(() =>
      cur_frm.set_value({
        set_posting_time: 1,
        posting_date: "2026-08-17",
        due_date: "2027-03-31",
        bill_no: "CC-02",
        bill_date: "2026-08-17",
      }),
    );
    await d.step("Chirag's 2nd wiring bill of the year");
    await d.hold(500);
    await d.focus(field("supplier"), { zoom: 1.6 });
    await d.click(field("supplier").locator("input"));
    await d.type("Chirag");
    await d.pick("Chirag Chauhan");
    await page.waitForFunction(() => cur_frm.doc.apply_tds === 1);

    await d.step("His TDS category ticks the box for you");
    await d.focus(field("apply_tds"), { zoom: 1.6 });
    await d.move(field("apply_tds"));
    await d.hold(900);

    await d.step("This bill is for ₹95,000");
    await d.focus(field("items"), { zoom: 1.5 });
    await d.click(cell("items", 1, "item_code"));
    await d.type("Office W");
    await d.pick("Office Wiring");
    await d.click(cell("items", 1, "rate"));
    await d.replace("95000");
    // Tab in the last cell would add an empty row.
    await page.evaluate(() => document.activeElement.blur());
    await page.waitForFunction(() => cur_frm.doc.net_total === 95000);
    await d.hold(500);

    await d.step("Save, and TDS is worked out");
    await d.click(page.locator(".page-actions .primary-action:visible"));
    await page.waitForFunction(() => !cur_frm.is_new() && cur_frm.doc.taxes.length === 1);
    await d.wait(500);

    await d.step("₹1,200 of TDS, so Chirag gets ₹93,800");
    await d.focus(field("taxes"), { zoom: 1.5 });
    await d.move(cell("taxes", 1, "tax_amount"));
    await d.hold(2200);

    await d.step("1% of both bills: ₹950 + ₹250");
    await d.focus(field("tax_withholding_entries"), { zoom: 1.5 });
    await d.hold(2600);

    await d.step(null);
    await d.hold(500);
    // The page's stills come from tds_configuration_stills.mjs.
    d.end();
  },
};
