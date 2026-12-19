// Stills for the blog post "GST refund accounting": the Output Refund accounts, an export to London with its IGST sent to
// the refund receivable, the refund reaching the bank, and a refund of credit filed on the GST Portal.
export default {
  world: "resilient",
  url: "/desk",
  prepare: "blog_gst_refund.documents",
  async run(d, docs) {
    const { page } = d;
    d.end();
    // A page is then exactly one still wide, and tall enough never to scroll.
    await page.setViewportSize({ width: 1008, height: 1400 });

    // The control on screen, not a hidden copy on another tab.
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const head = page.locator(".page-head:visible").first();
    const tab = (name) => page.getByRole("tab", { name, exact: true }).first();
    const section = (name) => page.locator(".form-section:visible", { has: page.locator(`[data-fieldname="${name}"]`) }).first();
    const rows = (table) => field(table).locator(".grid-body .grid-row");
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
      await page.addStyleTag({ content: "#alert-container,.tooltip{display:none!important}" });
      await page.evaluate(() => window.cur_frm?.sidebar?.sidebar?.parent().hide());
      await d.wait(700);
    };
    const open = async (doctype, name) => {
      await route(`${doctype}/${encodeURIComponent(name)}`);
      await page.waitForFunction((name) => window.cur_frm?.doc?.name === name, name);
      await d.wait(500);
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

    // Captures wait in a queue, so one still that fails leaves the others taken. The run fails at the end.
    const failed = [];
    const still = (name, take) => take().catch((e) => failed.push(`${name}: ${e.message}`));

    try {
      await still("settings", async () => {
        await route("gst-settings");
        await tab("Accounts").click();
        await d.wait(700);
        await columns("gst_accounts", { company: 0, account_type: 160, cgst_account: 210, sgst_account: 210, igst_account: 210 });
        const refund = field("gst_accounts").locator(".grid-body .grid-row", { hasText: "Output Refund" }).first();
        await d.shot("settings", [head, field("gst_accounts")], {
          ring: text(refund),
          phone: { width: 440, css: d.columns("gst_accounts", { account_type: 150, igst_account: 230 }) },
        });
      });

      await still("invoice", async () => {
        await open("sales-invoice", docs.invoice);
        await columns("taxes", { account_head: 230 });
        // The taxes and the total in pounds: the customer pays the net amount.
        await d.shot("invoice", [field("taxes"), section("grand_total")], {
          pad: 16,
          ring: [text(rows("taxes").nth(0)), text(rows("taxes").nth(1))],
          phone: { css: [d.columns("taxes", { account_head: 180, rate: 50, tax_amount: 100 }), d.only("taxes", "grand_total")].join("\n") },
        });
      });

      const journal = (shot, name) =>
        still(shot, async () => {
          await open("journal-entry", name);
          // The Bank Transaction link above the form is not part of the entry.
          await page.addStyleTag({ content: ".form-dashboard{display:none!important}" });
          await columns("accounts", { account: 260, party_type: 0, party: 0 });
          // Two rows and the entry type are the whole entry, so nothing is ringed.
          await d.shot(shot, [head, field("accounts")], {
            phone: { css: [d.columns("accounts", { account: 170, debit_in_account_currency: 85, credit_in_account_currency: 85 }), d.only("voucher_type", "posting_date", "accounts")].join("\n") },
          });
        });
      await journal("received", docs.received);
      await journal("claimed", docs.claimed);
    } finally {
      // Other pages show GST Settings with the 4 rows a new company has.
      await page.evaluate(async () => {
        const doc = await frappe.xcall("frappe.client.get", { doctype: "GST Settings", name: "GST Settings" });
        doc.gst_accounts = doc.gst_accounts.filter((row) => row.account_type !== "Output Refund");
        await frappe.xcall("frappe.client.save", { doc });
      });
    }
    if (failed.length) throw new Error(failed.join("\n"));
  },
};
