// Stills for "Record a GST purchase": an asset, an expense, reverse charge and ITC that is blocked, on Resilient Tech's
// bills of 1 to 9 December 2026. The video and the stills of its steps are in purchase_transaction.mjs.
export default {
  world: "resilient",
  url: "/desk",
  prepare: "purchase_transaction.december",
  async run(d, docs) {
    const { page } = d;
    d.end();
    // A page is then exactly one still wide. It is tall enough for the form of a table row, which scrolls in itself.
    await page.setViewportSize({ width: 1008, height: 2600 });
    // Leaves an unsaved form without the "Leave site?" prompt.
    page.on("dialog", (dialog) => dialog.accept());

    // The control on screen, not a hidden copy on another tab.
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const head = page.locator(".page-head:visible").first();
    const tab = (name) => page.getByRole("tab", { name, exact: true }).first();
    const gridRow = (table, idx) => field(table).locator(`.grid-body .grid-row[data-idx="${idx}"]`).first();
    // Without its vertical padding, so the ring runs along the row's borders and clears the rows next to it.
    const text = (row, inset = 6) => ({
      boundingBox: async () => {
        const b = await row.boundingBox();
        return { ...b, y: b.y + inset, height: b.height - 2 * inset };
      },
    });
    const route = async (path) => {
      await page.goto(new URL(`/desk/${path}`, page.url()).href);
      await d.ready();
      // The "Saved" toast and the name of a filter would sit over the page. The page colour behind the form of a table row, so
      // no word of the page is cut at its edge.
      await page.addStyleTag({
        content: "#alert-container,.tooltip{display:none!important} #freeze{opacity:1!important;background:var(--bg-color)!important}",
      });
      await page.evaluate(() => window.cur_frm?.sidebar?.sidebar?.parent().hide());
      await d.wait(700);
    };
    const open = async (doctype, name) => {
      await route(`${doctype}/${encodeURIComponent(name)}`);
      await page.waitForFunction((name) => window.cur_frm?.doc?.name === name, name);
    };
    const openTab = async (name) => {
      await tab(name).click();
      await d.wait(700);
    };
    // Set the width of a table's columns, as a user drags them, so no account name is cut; 0 hides a column.
    const columns = (table, widths) =>
      page.evaluate(
        ([table, widths]) => {
          const { wrapper } = cur_frm.fields_dict[table].grid;
          for (const [name, width] of Object.entries(widths)) {
            const css = width ? { width, flex: `0 0 ${width}px` } : { display: "none" };
            wrapper.find(`.grid-static-col[data-fieldname="${name}"]`).css(css);
          }
        },
        [table, widths],
      );
    // The form of one table row, as the pencil opens it.
    const row = page.locator(".form-in-grid:visible").first();
    const rowField = (name) => row.locator(`.frappe-control[data-fieldname="${name}"]`).first();
    const openRow = async (table, idx) => {
      await page.evaluate(([table, idx]) => cur_frm.fields_dict[table].grid.grid_rows[idx - 1].toggle_view(true), [table, idx]);
      await d.wait(800);
    };

    // Captures wait in a queue, so one still that fails leaves the others taken. The run fails at the end.
    const failed = [];
    const still = (name, take) => take().catch((e) => failed.push(`${name}: ${e.message}`));

    try {
      await still("asset", async () => {
        await open("item", "Laptop");
        await d.shot("asset", [head, field("item_group"), field("asset_naming_series")], {
          ring: [field("is_fixed_asset"), field("asset_naming_series")],
        });
      });

      await still("expense", async () => {
        await open("purchase-invoice", docs.rent);
        await openRow("items", 1);
        await d.shot("expense", row.locator(".form-section", { has: page.locator('[data-fieldname="expense_account"]') }).first(), {
          pad: 0,
          // Clears the heading above it.
          ring: text(rowField("expense_account"), 5),
        });
      });

      await still("supplier", async () => {
        await open("supplier", "Meera Trivedi");
        await openTab("Tax");
        await d.shot("supplier", [head, field("is_reverse_charge_applicable"), field("pan")], {
          pad: 10,
          ring: field("is_reverse_charge_applicable").locator("label").first(),
        });
      });

      await still("reverse_charge", async () => {
        await open("purchase-invoice", docs.legal);
        await columns("taxes", { charge_type: 130, account_head: 200, rate: 80, net_amount: 135, tax_amount: 115, total: 115 });
        await d.shot("reverse_charge", [field("taxes_and_charges"), field("taxes"), field("total_taxes_and_charges")], {
          pad: 8,
          ring: [text(gridRow("taxes", 3)), text(gridRow("taxes", 4))],
          phone: {
            width: 465,
            css: [
              d.only("taxes_and_charges", "taxes", "total_taxes_and_charges"),
              d.columns("taxes", { account_head: 190, tax_amount: 100, total: 110 }),
            ].join("\n"),
          },
        });
      });

      await still("accounts", async () => {
        await route("gst-settings");
        await openTab("Accounts");
        await columns("gst_accounts", { company: 0, account_type: 185 });
        const rcm = field("gst_accounts").locator(".grid-body .grid-row", { hasText: "Purchase Reverse Charge" }).first();
        // On a phone the row is too narrow for 3 account names, so the phone still shows the row opened, as a tap opens it.
        const rowForm = page.locator(".grid-row-open .form-in-grid:visible").first();
        await d.shot("accounts", [head, field("gst_accounts")], {
          ring: text(rcm),
          phone: {
            before: async () => {
              await page.evaluate(() =>
                cur_frm.fields_dict.gst_accounts.grid.grid_rows.find((r) => r.doc.account_type === "Purchase Reverse Charge").toggle_view(true),
              );
              await d.wait(900);
            },
            targets: [rowForm],
            ring: null,
            after: () => page.evaluate(() => frappe.ui.form.close_grid_form()).then(() => d.wait(600)),
          },
        });
      });

      await still("template", async () => {
        // Shown, never saved: another template would show in other pages' lists.
        await route("purchase-taxes-and-charges-template/new");
        await page.evaluate(() => {
          const row = (account, add_deduct_tax) => ({
            charge_type: "On Net Total", account_head: `Input Tax ${account} - RT`, description: account, rate: 9, add_deduct_tax,
          });
          Object.assign(cur_frm.doc, { title: "Reverse Charge", tax_category: "Reverse Charge", company: "Resilient Tech" });
          cur_frm.clear_table("taxes");
          for (const values of [row("CGST", "Add"), row("SGST", "Add"), row("CGST RCM", "Deduct"), row("SGST RCM", "Deduct")]) {
            cur_frm.add_child("taxes", values);
          }
          cur_frm.refresh_fields();
        });
        // The columns a user picks with the gear icon of the table. Not saved to the user's settings.
        await page.evaluate(() => {
          const columns = { charge_type: 170, account_head: 280, rate: 130, add_deduct_tax: 200 };
          frappe.model.user_settings[cur_frm.doctype] = {
            GridView: {
              "Purchase Taxes and Charges": Object.entries(columns).map(([fieldname, width]) => ({ fieldname, width })),
            },
          };
          cur_frm.fields_dict.taxes.grid.reset_grid();
        });
        await d.wait(1000);
        await d.shot("template", [head, field("title"), field("taxes")], {
          ring: [text(gridRow("taxes", 3)), text(gridRow("taxes", 4))],
          // The template's whole name needs a page a little wider than 400 px.
          phone: { width: 470, css: d.columns("taxes", { account_head: 220, add_deduct_tax: 120 }) },
        });
      });

      await still("blocked_item", async () => {
        await open("item", "Team Lunch");
        await openTab("Tax");
        await d.shot("blocked_item", [head, field("is_ineligible_for_itc")], {
          pad: 12,
          ring: field("is_ineligible_for_itc").locator("label").first(),
        });
      });

      await still("blocked_row", async () => {
        await open("purchase-invoice", docs.blocked);
        await openRow("items", 2);
        await page.evaluate(() => cur_frm.cur_grid.grid_form.fields_dict.description_section.collapse(false));
        await d.wait(500);
        await d.shot("blocked_row", [row.locator(".grid-form-heading").first(), rowField("is_ineligible_for_itc")], {
          pad: 14,
          ring: rowField("is_ineligible_for_itc").locator("label").first(),
        });
      });

      await still("reason", async () => {
        await open("purchase-invoice", docs.blocked);
        // Opens the More Info tab without focus; the highlight goes after 2 s.
        await page.evaluate(() => cur_frm.scroll_to_field("ineligibility_reason", false));
        await d.wait(2500);
        await d.shot("reason", [head, field("itc_classification"), field("ineligibility_reason")], {
          ring: field("ineligibility_reason"),
        });
      });

      await still("blocked_bill", async () => {
        await open("purchase-invoice", docs.blocked);
        await d.shot("blocked_bill", field("items"), {
          pad: 8,
          ring: text(gridRow("items", 2)),
          phone: { css: d.columns("items", { item_code: 200, amount: 140 }) },
        });
      });

      await still("ledger", async () => {
        await route("query-report/General Ledger");
        await page.evaluate((voucher_no) =>
          frappe.query_report.set_filter_value({
            company: "Resilient Tech", from_date: "2026-12-01", to_date: "2026-12-15", voucher_no,
          }), docs.blocked);
        // A filter's own change can refresh the report once more, and a refresh resets the columns.
        await d.ready();
        const widths = { posting_date: 130, account: 395, debit: 170, credit: 170 };
        await page.evaluate((widths) => {
          const report = frappe.query_report;
          report.columns.forEach((c) => {
            c.hidden = !(c.fieldname in widths);
            c.width = widths[c.fieldname] ?? c.width;
          });
          report.render_datatable();
          window.dispatchEvent(new Event("resize"));
          // Version 16's table does not listen for the resize.
          report.datatable.style.setBodyStyle();
        }, widths);
        await d.wait(800);
        const cell = (n, col) => page.locator(`.dt-row-${n} .dt-cell--col-${col}`).first();
        const [rows, food] = await page.evaluate(() => {
          const { data } = frappe.query_report;
          return [data.length, data.findIndex((r) => `${r.account}`.startsWith("Entertainment"))];
        });
        // Without the filters, where the number of the bill is cut, and the Closing row, which is the same as Total.
        await d.shot("ledger", [page.locator(".dt-header").first(), cell(rows - 2, 4)], {
          pad: 12,
          ring: [text(cell(food, 0), 9), text(cell(food, 4), 9)],
          // The phone still leaves out the date, so the account shows in full with its debit and credit.
          phone: { width: 540, css: d.reportColumns({ 2: 255, 3: 110, 4: 110 }), ring: [text(cell(food, 2), 9), text(cell(food, 4), 9)] },
        });
      });

      await still("forex_item", async () => {
        await open("purchase-invoice", docs.forex);
        await d.shot("forex_item", field("items"), { pad: 8, phone: { css: d.columns("items", { item_code: 215, amount: 110 }) } });
      });

      await still("forex_taxes", async () => {
        await open("purchase-invoice", docs.forex);
        // The columns a user picks with the gear icon of the table, so Deduct shows. Not saved to the user's settings.
        await page.evaluate(() => {
          const columns = { charge_type: 150, account_head: 230, tax_amount: 130, total: 130, add_deduct_tax: 140 };
          frappe.model.user_settings[cur_frm.doctype] = {
            ...frappe.model.user_settings[cur_frm.doctype],
            GridView: {
              "Purchase Taxes and Charges": Object.entries(columns).map(([fieldname, width]) => ({ fieldname, width })),
            },
          };
          cur_frm.fields_dict.taxes.grid.reset_grid();
        });
        await d.wait(1000);
        await d.shot("forex_taxes", [field("taxes_and_charges"), field("taxes")], {
          pad: 8,
          ring: text(gridRow("taxes", 3)),
          phone: { width: 460, css: d.columns("taxes", { account_head: 170, tax_amount: 100, add_deduct_tax: 125 }) },
        });
      });

      await still("forex_totals", async () => {
        await open("purchase-invoice", docs.forex);
        await d.shot("forex_totals", [field("grand_total"), field("outstanding_amount")], { ring: field("grand_total") });
      });

      await still("landed_cost", async () => {
        await open("bill-of-entry", docs.boe);
        await page.evaluate(() =>
          frappe.model.open_mapped_doc({
            method: "india_compliance.gst_india.doctype.bill_of_entry.bill_of_entry.make_landed_cost_voucher",
            frm: cur_frm,
          }),
        );
        await page.waitForFunction(() => cur_frm?.doctype === "Landed Cost Voucher" && cur_frm.doc.taxes?.length === 2);
        await d.wait(1500);
        await d.shot("landed_cost", [field("items"), field("taxes")], {
          pad: 8,
          ring: [text(gridRow("taxes", 1)), text(gridRow("taxes", 2))],
          phone: {
            css: [
              d.only("items", "taxes"),
              d.columns("items", { item_code: 160, qty: 60, amount: 120 }),
              d.columns("taxes", { expense_account: 200, amount: 140 }),
            ].join("\n"),
          },
        });
      });
    } finally {
      // Other pages read this site's year, so take the bills back.
      await page.evaluate(async (undo) => {
        for (const [doctype, name, docstatus] of undo) {
          await frappe.xcall(`frappe.client.${docstatus ? "cancel" : "delete"}`, { doctype, name });
        }
      }, docs.undo);
    }
    if (failed.length) throw new Error(failed.join("\n"));
  },
};
