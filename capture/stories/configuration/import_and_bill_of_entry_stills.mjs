// Stills for "Import goods with a Bill of Entry": Resilient Tech's imports from Lumenport Devices in January 2026.
// The video and its steps up to the submit are in import_and_bill_of_entry.mjs.
export default {
  world: "resilient",
  url: "/desk",
  prepare: "import_and_bill_of_entry.january",
  async run(d, docs) {
    const { page } = d;
    d.end();
    // A page is then exactly one still wide, and tall enough that a long form never scrolls.
    await page.setViewportSize({ width: 1008, height: 2200 });

    // The control on screen, not a hidden copy on another tab.
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const head = page.locator(".page-head:visible").first();
    const gridRow = (table, idx) => field(table).locator(`.grid-body .grid-row[data-idx="${idx}"]`).first();
    // Without its vertical padding, so the ring runs along the row's borders and clears the rows next to it.
    const text = (row, inset = 6) => ({
      boundingBox: async () => {
        const b = await row.boundingBox();
        return { ...b, y: b.y + inset, height: b.height - 2 * inset };
      },
    });
    const open = async (doctype, name) => {
      await page.goto(new URL(`/desk/${doctype}/${encodeURIComponent(name)}`, page.url()).href);
      await d.ready();
      await page.waitForFunction((name) => window.cur_frm?.doc?.name === name, name);
      // The "Saved" toast would sit over the page.
      await page.addStyleTag({ content: "#alert-container,.tooltip{display:none!important}" });
      // A saved form has a sidebar on the right; without it, as after Menu > Toggle Sidebar, the form takes the full width.
      await page.evaluate(() => cur_frm.sidebar?.sidebar?.parent().hide());
      await d.wait(700);
    };
    // The columns a user picks with the gear icon of a table. Not saved to the user's settings.
    const columns = (child, widths) =>
      page.evaluate(
        ([child, widths]) => {
          const doctype = cur_frm.doctype;
          frappe.model.user_settings[doctype] = {
            ...frappe.model.user_settings[doctype],
            GridView: {
              ...frappe.model.user_settings[doctype]?.GridView,
              [child]: Object.entries(widths).map(([fieldname, width]) => ({ fieldname, width })),
            },
          };
          for (const f of Object.values(cur_frm.fields_dict)) {
            if (f.df.fieldtype === "Table" && f.df.options === child) f.grid.reset_grid();
          }
        },
        [child, widths],
      ).then(() => d.wait(800));

    // Captures wait in a queue, so one still that fails leaves the others taken. The run fails at the end.
    const failed = [];
    const still = (name, take) => take().catch((e) => failed.push(`${name}: ${e.message}`));

    await still("bill", async () => {
      await open("purchase-invoice", docs.bill);
      const top = page.locator(".form-section:visible", { has: page.locator('[data-fieldname="is_boe_applicable"]') }).first();
      await d.shot("bill", [head, top], { pad: 8, ring: field("is_boe_applicable").locator("label").first() });
    });

    await still("header", async () => {
      await open("bill-of-entry", docs.boe);
      await d.shot("header", [head, field("company"), field("bill_of_entry_date")], {
        ring: [field("bill_of_entry_no"), field("bill_of_entry_date")],
      });
    });

    await still("duty", async () => {
      await open("bill-of-entry", docs.boe);
      await columns("Bill of Entry Item", { item_code: 160, assessable_value: 160, customs_duty: 250, taxable_value: 160 });
      await columns("India Compliance Taxes and Charges", { charge_type: 140, account_head: 210, rate: 90, tax_amount: 150, base_total: 150 });
      await d.shot("duty", [field("items"), field("total_taxable_value"), field("taxes")], {
        pad: 8,
        ring: text(gridRow("items", 1)),
        // Wider, so each value and the shorter headings fit on 1 line; the long Customs heading takes 2.
        phone: {
          width: 495,
          css: [
            d.only("items", "total_taxable_value", "taxes"),
            d.columns("items", { assessable_value: 150, customs_duty: 155, taxable_value: 125 }),
            d.columns("taxes", { account_head: 160, rate: 60, tax_amount: 120 }),
          ].join("\n"),
        },
      });
    });

    await still("totals", async () => {
      await open("bill-of-entry", docs.boe);
      const totals = page.locator(".form-section:visible", { has: page.locator('[data-fieldname="total_amount_payable"]') }).first();
      await d.shot("totals", totals, {
        pad: 0,
        ring: field("total_amount_payable"),
      });
    });

    await still("payment", async () => {
      await open("journal-entry", docs.payment);
      // Party Type and Party stay empty for a payment from the bank.
      await columns("Journal Entry Account", { account: 300, debit_in_account_currency: 180, credit_in_account_currency: 180 });
      await d.shot("payment", [field("accounts"), field("cheque_no")], {
        ring: text(gridRow("accounts", 2)),
        // A little wider, so the account name and both amounts show in full.
        phone: { width: 440, css: d.columns("accounts", { account: 190, debit_in_account_currency: 95, credit_in_account_currency: 95 }) },
      });
    });

    await still("gstr3b", async () => {
      await open("gstr-3b-report", docs.gstr3b);
      const form = field("gstr3b_form");
      await form.locator("table").first().waitFor();
      const row = (label) => form.locator("tr", { hasText: label }).first();
      // Each heading of the form on 1 line, such as Integrated Tax.
      await page.addStyleTag({ content: '[data-fieldname="gstr3b_form"] th { white-space: nowrap }' });
      await d.shot("gstr3b", [form.locator("h5", { hasText: "Eligible ITC" }).first(), row("Net ITC Available")], {
        pad: 12,
        ring: text(row("Import of goods")),
        // Import of goods carries IGST alone, so the phone still leaves out the other tax columns.
        phone: { css: '[data-fieldname="gstr3b_form"] :is(td, th):nth-child(n + 3) { display: none }' },
      });
    });

    await still("landed_cost", async () => {
      await open("landed-cost-voucher", docs.landed_cost);
      await columns("Landed Cost Item", { item_code: 200, qty: 90, amount: 170, applicable_charges: 200 });
      await columns("Landed Cost Taxes and Charges", { expense_account: 260, description: 200, amount: 170 });
      await d.shot("landed_cost", [field("items"), field("taxes")], {
        ring: text(gridRow("taxes", 1)),
        phone: {
          css: [
            d.only("items", "taxes"),
            d.columns("items", { item_code: 160, qty: 60, amount: 120 }),
            d.columns("taxes", { expense_account: 200, amount: 140 }),
          ].join("\n"),
        },
      });
    });

    if (failed.length) throw new Error(failed.join("\n"));
  },
};
