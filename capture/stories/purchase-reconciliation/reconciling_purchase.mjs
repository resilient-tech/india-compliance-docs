// Resilient Tech reconciles September 2026 with GSTR-2B: accept Frappe's matching bill, hold the rent mismatch as Pending.
export default {
  world: "resilient",
  url: "/desk/purchase-reconciliation-tool",
  prepare: "reconcile_september",
  async run(d) {
    const { field, page } = d;
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const row = (table, text) => page.locator(`[data-fieldname="${table}"] .dt-scrollable .dt-row`, { hasText: text }).first();
    const dialog = page.locator(".modal.show .modal-content").last();
    const button = (scope, name) => scope.locator("button:visible", { hasText: new RegExp(`^\\s*${name}\\s*$`) }).first();
    const menuItem = (name) => page.getByRole("menuitem", { name, exact: true }).first();

    await d.step("Pick September, then click Generate");
    await d.focus(field("period").locator("xpath=ancestor::div[contains(@class,'form-column')][1]"), { zoom: 1.5 });
    await page.evaluate(() => cur_frm.set_value("period", "Custom"));
    await d.wait(400);
    // The banner counts the whole fiscal year's missing 2B downloads; September's 2B is in.
    await page.evaluate(() => {
      cur_frm.doc.__onload.has_missing_2b_documents = false;
      document.querySelector(".gstr2b-alert")?.remove();
      return cur_frm.set_value({ from_date: "2026-09-01", to_date: "2026-09-30" });
    });
    await d.hold(500);
    await d.click(page.locator(".page-actions .primary-action:visible"));
    await page.waitForFunction(() => cur_frm.doc.data_state === "available");
    await d.wait(600);

    await d.step("1 bill matches, 3 need a look");
    await d.focus(field("summary_data"), { zoom: 1.5 });
    await d.hold(1600);

    await d.step("Accept the exact match: Frappe's bill");
    await d.click(row("summary_data", "Exact Match").locator("input[type=checkbox]"));
    await d.click(button(page, "Actions"));
    await d.click(menuItem("Accept"));
    await d.focus(row("summary_data", "Exact Match"), { zoom: 1.6 });
    await d.hold(1300);

    await d.step("Rent: ₹60,000 in books, ₹50,000 in 2B");
    await d.click(tab("Document View"));
    await d.wait(500);
    await d.click(row("invoice_data", "Atulya").locator(".btn.eye"));
    await dialog.locator("tr[data-compare]").first().waitFor();
    await d.wait(300);
    // The taxable value row sits under the dialog's footer: scroll the dialog, not the page.
    await page.evaluate(() =>
      document.querySelector('.modal.show tr[data-compare="taxable_value"]').scrollIntoView({ block: "center", behavior: "smooth" }),
    );
    await d.wait(700);
    await d.focus(dialog.locator('tr[data-compare="taxable_value"]'), { zoom: 1.7 });
    await d.hold(2000);

    // The dialog's buttons sit under the caption, so mark it Pending from the summary.
    await d.step("Pending until the landlord corrects it");
    await page.keyboard.press("Escape");
    await d.click(tab("Match Summary"));
    await d.click(row("summary_data", "Mismatch").locator("input[type=checkbox]"));
    await d.click(button(page, "Actions"));
    await d.click(menuItem("Pending"));
    await d.focus(row("summary_data", "Mismatch"), { zoom: 1.6 });
    await d.hold(1300);

    await d.step(null);
    await d.hold(500);
    d.end();

    // Still: a 2B row with no bill in the books, and what you can do with it. Let the Pending toast go first.
    await page.waitForFunction(() => !document.body.innerText.includes("Action applied successfully"), null, { timeout: 20000 });
    await tab("Document View").click();
    await d.wait(600);
    await row("invoice_data", "Ishaara").locator(".btn.eye").click();
    await dialog.locator("tr[data-compare]").first().waitFor();
    await dialog.locator(".section-head", { hasText: "Link Filters" }).click();
    await d.wait(800);
    await d.shot("only_in_2b", dialog, { ring: button(dialog, "Create").locator("xpath=.."), pad: 10 });
  },
};
