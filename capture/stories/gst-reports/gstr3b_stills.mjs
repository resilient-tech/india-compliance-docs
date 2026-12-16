// Stills for the GSTR-3B page from Resilient Tech's November 2026; gstr3b.mjs holds the video.
export default {
  world: "resilient",
  url: "/desk/gstr-3b-report/new",
  prepare: "gstr3b_november",
  async run(d, bills) {
    const { field, page } = d;
    // render.py needs at least 1 s of video, even for a stills-only story.
    await d.wait(1000);
    d.end();

    const open = async (path) => {
      await page.goto(page.url().replace(/\/desk\/.*/, path));
      await d.ready();
    };
    const top = () => page.evaluate(() => (document.querySelector(".main-section") || document.scrollingElement).scrollTo(0, 0));
    const title = page.locator(".page-head .title-area").first();
    const button = (label) => page.locator(`.page-actions button:visible`, { hasText: label }).first();

    // The new form defaults to last month; the world's bills are in November 2026.
    await page.evaluate(() => cur_frm.set_value({ year: "2026", month_or_quarter: "November" }));
    await d.shot("new", [field("company"), field("month_or_quarter"), field("filter_by")], {
      ring: [field("company_gstin"), field("year"), field("month_or_quarter")],
    });

    await page.locator(".page-actions .primary-action:visible").click();
    await page.waitForFunction(() => !cur_frm.is_new() && cur_frm.doc.json_output);
    const form = field("gstr3b_form");
    await form.locator("table").first().waitFor();
    await d.wait(1000);
    // The "Saved" toast would sit over the tables.
    await page.addStyleTag({ content: "#alert-container{display:none!important}" });

    const head = form.locator(".gstr3b-report > div").first();
    const table = (n) => form.locator("table").nth(n);
    const heading = (text) => form.locator("h5", { hasText: text }).first();
    const row = (text) => form.locator("tr", { hasText: text }).first();

    await d.shot("generated", [head, table(0)], { ring: head });

    await top();
    await button("Download").click();
    const menu = page.locator("[role=menu]:visible", { hasText: "Excel" }).first();
    await menu.waitFor();
    await d.shot("download", [button("Download"), menu], { ring: menu });
    await button("Download").click();
    await menu.waitFor({ state: "hidden" });

    const regenerate = page.locator(".page-actions .primary-action:visible").first();
    await top();
    await d.shot("regenerate", [regenerate, field("enqueue_report")], { ring: regenerate });
    await top();
    await d.shot("regenerate_2b", [button("Regenerate 2B"), field("enqueue_report")], { ring: button("Regenerate 2B") });

    // A tighter pad keeps the rows above and below out of the crop.
    const pad = 12;
    await d.shot("advance", [heading("3.1"), table(0)], { pad, ring: row("(a) Outward taxable supplies") });
    await d.shot("nil_sale", [heading("3.1"), table(0)], { pad, ring: row("Other outward supplies") });
    await d.shot("unregistered", [heading("3.2"), table(2)], { pad, ring: table(2).locator("tbody") });
    await d.shot("import", [heading("Eligible ITC"), row("Net ITC Available")], { pad, ring: row("Import of services") });
    const pos = row("ITC restricted due to PoS rules");
    await d.shot("pos", [row("Net ITC Available"), pos], { pad, ring: pos });
    await d.shot("nil_purchase", [heading("Values of exempt"), table(4)], { pad, ring: table(4).locator("tbody") });

    await open("/desk/item/Team Lunch");
    await page.evaluate(() => cur_frm.scroll_to_field("is_ineligible_for_itc"));
    await d.wait(800);
    await d.shot("ineligible", [title, field("is_ineligible_for_itc")], { ring: field("is_ineligible_for_itc") });

    await open("/desk/journal-entry/new");
    await page.evaluate(() => {
      cur_frm.set_value("voucher_type", "Reclaim of ITC Reversal");
      cur_frm.set_value("posting_date", "2026-11-30");
    });
    await d.wait(1000);
    await d.shot("reclaim", [field("company"), field("posting_date"), field("voucher_type")], { ring: field("voucher_type") });

    const bill = async (shot, name, period) => {
      await open(`/desk/purchase-invoice/${name}`);
      // Shown, never saved: the Update button stays unclicked.
      if (period) await page.evaluate((p) => cur_frm.set_value("itc_claim_period", p), period);
      await page.evaluate(() => cur_frm.scroll_to_field("itc_claim_period"));
      await d.wait(800);
      await d.shot(shot, [field("itc_classification"), title, field("itc_claim_period")], {
        ring: field("itc_claim_period"),
      });
    };
    await bill("claim_period", bills.frappe);
    await bill("deferred", bills.deferred);
    await bill("rcm", bills.import, "122026");
  },
};
