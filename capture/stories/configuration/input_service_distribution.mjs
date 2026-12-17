// Aarav Textiles' ISD office gets a ₹1,00,000 advertising bill and shares its GST with the 3 branches that used it.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

// The other stories of world aarav show 1 GSTIN for Aarav Textiles, so every run of this page ends with isd.disable.
export function disable() {
  const local = JSON.parse(fs.readFileSync(new URL("../../local.json", import.meta.url), "utf8"));
  const site = local.sites?.aarav ?? "docs-aarav.localhost";
  const r = spawnSync("bench", ["--site", site, "execute", "__import__('pages.isd', fromlist=['isd']).disable"], {
    cwd: local.bench,
    env: { ...process.env, PYTHONPATH: fileURLToPath(new URL("../../site", import.meta.url)) },
    stdio: ["ignore", "inherit", "inherit"],
  });
  if (r.status !== 0) throw new Error(`isd.disable failed on ${site}: the ISD addresses are still enabled`);
}

export default {
  world: "aarav",
  url: "/desk/purchase-invoice/PINV-26-00041",
  prepare: "isd.draft_bill",
  async run(d) {
    try {
      await story(d);
    } finally {
      disable();
    }
  },
};

async function story(d) {
  const { field, page } = d;
  const visible = (selector, text) => page.locator(`${selector}:visible`, text ? { hasText: text } : {}).first();
  const primary = (label) => visible(".page-actions .primary-action", label);
  const tab = (name) => page.getByRole("tab", { name, exact: true }).first();
  const dialog = visible(".modal-dialog .modal-content");
  const confirm = (label) => visible(".modal-dialog .btn-modal-primary, .modal-dialog .btn-primary", label);
  // By state: every row holds the company's name in a hidden column.
  const row = (state) => visible(".modal-dialog .grid-body .grid-row", state);

  await d.step("Branches in 3 states used this service");
  await d.focus(field("items"), { zoom: 1.4 });
  await d.hold(600);

  await d.step("Put your ISD address on the bill");
  await d.click(tab("Address & Contact"));
  await d.focus(field("billing_address"), { zoom: 1.7 });
  await d.click(field("billing_address").locator("input"));
  await d.replace("ISD");
  await d.pick("ISD Office");
  await page.waitForFunction(() => cur_frm.doc.company_gstin === "24AANCA0000J2Z7");
  await d.hold(400);

  await d.step("Submit: India Compliance marks it for ISD");
  await d.click(primary("Save"));
  await primary("Submit").waitFor();
  await d.click(primary("Submit"));
  await confirm("Yes").waitFor();
  await d.wait(200);
  await d.click(confirm("Yes"));
  await page.waitForFunction(() => cur_frm.doc.docstatus === 1);
  // The alerts would cover the list of branches.
  await page.evaluate(() => $(".es-toast__close").click());
  await d.click(tab("Details"));
  await d.focus(field("is_isd_applicable"), { zoom: 1.7 });
  await d.move(field("is_isd_applicable"));
  await d.hold(600);

  await d.step("Open the list of branches");
  await d.click(visible('.inner-group-button[data-label="Create"] button'));
  await d.click(page.getByRole("menuitem", { name: "ISD Distribution Invoices" }));
  await row("Haryana").waitFor();
  await d.wait(700);

  await d.step("Panipat did not use it, so delete its row");
  const table = field("distribution_table");
  await d.zoom(table, 1.35);
  await d.click(row("Haryana").locator(".grid-row-check"));
  await d.click(visible(".modal-dialog .grid-remove-rows"));
  await row("Haryana").waitFor({ state: "detached" });
  await d.wait(500);

  await d.step("Enter last year's turnover of each branch");
  for (const [state, turnover] of [["Maharashtra", "30000000"], ["Tamil Nadu", "20000000"], ["Gujarat", "50000000"]]) {
    await d.click(row(state).locator('[data-fieldname="turnover_amount"]').first());
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.type(turnover, { delay: 35 });
    // Tab in the last row would add an empty one.
    await page.evaluate(() => document.activeElement.blur());
    await d.wait(300);
  }
  await page.waitForFunction(() => cur_dialog.get_value("total_turnover") === 100000000);
  // Out of the cell, so the 3 rows look the same.
  await page.evaluate(() => frappe.ui.form.editable_row?.toggle_editable_row(false));

  await d.step("They get 30%, 20% and 50% of the ITC");
  await d.move(row("Maharashtra").locator('[data-fieldname="distribution_ratio"]').first());
  await d.hold(1200);

  await d.step("Create 1 draft for each branch");
  await d.click(confirm("Create ISD Distribution Invoices"));
  await confirm("View Invoices").waitFor();
  await d.wait(400);
  await d.click(confirm("View Invoices"));
  await page.waitForFunction(() => cur_list?.doctype === "ISD Distribution Invoice" && cur_list.data.length === 3);
  await d.wait(600);

  const draft = await page.evaluate(() =>
    frappe.db
      .get_value("ISD Distribution Invoice", { party_address: "Bhiwandi Branch-Billing", docstatus: 0 }, "name")
      .then((r) => r.message.name),
  );
  await d.click(visible(".frappe-list .list-row a", draft));
  await page.waitForFunction((name) => cur_frm?.doc?.name === name && !!cur_frm.doc.source_items?.length, draft);
  await d.wait(700);

  await d.step("Bhiwandi gets 30%: ₹5,400 of IGST");
  // The ratio and the row it gives, in 1 frame.
  await d.zoom({
    boundingBox: async () => {
      const top = await field("branch_turnover").boundingBox();
      const row = await field("source_items").boundingBox();
      return { ...row, y: top.y, height: row.y + row.height - top.y };
    },
  }, 1.5);
  await d.move(d.cell("source_items", 1, "distributed_igst"));
  await d.hold(1600);

  await d.step(null);
  await d.hold(200);
  // The page's stills come from input_service_distribution_stills.mjs.
  d.end();
}
