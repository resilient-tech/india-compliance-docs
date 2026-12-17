// Resilient Tech owes ₹9,000 of reverse charge for March 2026: GSTR-3B shows it in 3.1(d), then a Journal Entry records
// the cash it paid. The other stills of the page, Table 4 included, are in reverse_charge_stills.mjs.
export default {
  world: "resilient",
  url: "/desk/gstr-3b-report/GSTR3B-March-2026-24ABGFR8461H1ZY",
  prepare: "reverse_charge.march",
  async run(d, docs) {
    const { field, cell, page } = d;
    const form = field("gstr3b_form");
    const row = (text) => form.locator("tr", { hasText: text }).first();
    const primary = () => page.locator(".page-actions .primary-action:visible");
    await form.locator("table").first().waitFor();
    await d.wait(800);

    await d.step("March: ₹9,000 of reverse charge to pay");
    await d.focus(row("Inward Supplies(liable to reverse charge)"), { zoom: 1.6 });
    await d.hold(2000);

    await d.step("Pay in cash, then debit each RCM account");
    await page.goto(new URL("/desk/journal-entry/new", page.url()).href);
    await page.waitForFunction(() => window.cur_frm?.doctype === "Journal Entry" && cur_frm.is_new());
    // The date of the return, and 4 empty rows, as a user adds them before any amount, so ERPNext fills none in.
    await page.evaluate((remark) => {
      cur_frm.set_value({ posting_date: "2026-03-31", user_remark: remark });
      cur_frm.clear_table("accounts");
      for (let i = 0; i < 4; i++) cur_frm.add_child("accounts");
      cur_frm.refresh_field("accounts");
    }, docs.remark);
    await d.wait(800);

    // By keyboard, as an accountant fills a table, so 4 rows fit in the video: Enter picks the only match, Tab moves on.
    const fill = async (idx, account, amount) => {
      await d.click(cell("accounts", idx, "account"));
      await page.keyboard.type(account, { delay: 20 });
      await page.locator("ul[role=listbox]:visible [role=option]", { hasText: account }).first().waitFor();
      await d.wait(150);
      await page.keyboard.press("Enter");
      await page.waitForFunction(([idx, account]) => cur_frm.doc.accounts[idx - 1].account?.startsWith(account), [idx, account]);
      await d.wait(250);
      if (!amount) return;
      for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
      const on = await page.evaluate(() => document.activeElement?.closest("[data-fieldname]")?.dataset.fieldname);
      if (on !== "debit_in_account_currency") await d.click(cell("accounts", idx, "debit_in_account_currency"));
      await page.keyboard.press("ControlOrMeta+A");
      await page.keyboard.type(amount, { delay: 30 });
      await d.wait(200);
    };
    await d.focus(field("accounts"), { zoom: 1.4 });
    await fill(1, "Input Tax IGST RCM", "7200");
    await fill(2, "Input Tax CGST RCM", "900");
    await fill(3, "Input Tax SGST RCM", "900");

    await d.step("Credit the bank that paid ₹9,000");
    // On the last row, ERPNext fills in the amount that balances the entry.
    await fill(4, "Current Account");
    await page.waitForFunction(() => cur_frm.doc.accounts[3].credit_in_account_currency === 9000);
    await page.evaluate(() => document.activeElement.blur());
    await d.hold(900);

    await d.step("Save and submit");
    await d.click(primary());
    await page.waitForFunction(() => !cur_frm.is_new() && !cur_frm.is_dirty());
    await d.wait(300);
    await d.click(primary());
    await d.click(page.locator(".modal-dialog:visible .btn-modal-primary, .modal-dialog:visible .btn-primary").first());
    await page.waitForFunction(() => cur_frm.doc.docstatus === 1);
    await d.wait(300);

    await d.step("Submitted: the ₹9,000 you owed is paid");
    await d.focus(field("accounts"), { zoom: 1.4 });
    await d.hold(1500);

    await d.step(null);
    await d.hold(400);
    d.end();

    // The form is then exactly one still wide, so no still cuts a word at its edge.
    await page.setViewportSize({ width: 1008, height: 1100 });
    await page.addStyleTag({ content: "#alert-container{display:none!important}" });
    await page.evaluate(() => cur_frm.sidebar?.sidebar?.parent().hide());
    // Wide enough for each account name in full, as a user drags the column.
    await page.evaluate(() =>
      cur_frm.fields_dict.accounts.grid.wrapper
        .find('.grid-static-col[data-fieldname="account"]')
        .css({ width: 300, flex: "0 0 300px" }),
    );
    await d.wait(800);
    await d.shot("journal", [field("accounts"), field("total_debit"), field("total_credit")], { pad: 8 });
  },
};
