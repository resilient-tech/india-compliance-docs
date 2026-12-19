// Stills for the blog post "Subcontracting workflow": Subcontract Return on a receipt, the original challan on the
// return of unused fabric, and the original documents on the receipt of the re-dyed fabric, on Aarav's October 2026.
export default {
  world: "aarav",
  url: "/desk",
  prepare: "blog_subcontracting.october",
  async run(d, docs) {
    const { page } = d;
    d.end();
    // The sidebar on the right takes 277 px, so the form itself is then exactly one still wide.
    await page.setViewportSize({ width: 1285, height: 1400 });

    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const head = page.locator(".page-head:visible").first();
    const tabs = page.locator(".form-tabs-list:visible").first();
    const section = (name) => page.locator(".form-section:visible", { has: page.locator(`[data-fieldname="${name}"]`) }).first();
    // A row of a table without the cells' vertical padding, so the ring runs along its borders.
    const slim = (target, inset = 2) => ({
      boundingBox: async () => {
        const b = await target.boundingBox();
        return { ...b, y: b.y + inset, height: b.height - 2 * inset };
      },
    });
    // A section with room under it, so the ring around its last row is not cut at the still's edge.
    const roomy = (target, room = 14) => ({
      boundingBox: async () => {
        const b = await target.boundingBox();
        return { ...b, height: b.height + room };
      },
    });
    const references = (n) => field("doc_references").locator(".grid-body .grid-row").nth(n);
    const open = async (route, name) => {
      await page.goto(new URL(`/desk/${route}/${name}`, page.url()).href);
      await d.ready();
      await page.addStyleTag({ content: "#alert-container,.tooltip,.ic-sandbox-mode,[data-fieldname] .help-box,.page-head .page-icon-group{display:none!important}" });
      await page.waitForFunction((name) => cur_frm?.doc?.name === name && cur_frm.doc.docstatus === 1, name);
      await d.wait(500);
    };
    const tab = async (label) => {
      await page.getByRole("tab", { name: label, exact: true }).first().click();
      await d.wait(500);
    };
    // The narrow page cuts the tabs after the open one at the edge.
    const oneTab = ".form-tabs-list .nav-item:not(:has(.active)) { display: none !important }";

    const failed = [];
    const still = (name, take) => take().catch((e) => failed.push(`${name}: ${e.message}`));

    await still("subcontract_return", async () => {
      // The page head spans the page, so this still is a page without the sidebar, exactly one still wide.
      await page.setViewportSize({ width: 1008, height: 1400 });
      await open("subcontracting-receipt", docs.receipt);
      await page.evaluate(() => cur_frm.sidebar?.sidebar?.parent().hide());
      const button = page.locator('.inner-group-button[data-label="Create"]:visible button').first();
      await button.click();
      // Held, not found again: the phone still hides the page around the button, which a :visible selector then misses.
      const handle = await button.elementHandle();
      const create = { elementHandle: async () => handle, boundingBox: () => handle.boundingBox() };
      const item = page.getByRole("menuitem", { name: "Subcontract Return", exact: true }).first();
      await item.waitFor();
      await d.wait(400);
      const menu = page.locator("[role=menu]:visible", { has: item }).first();
      await d.shot("subcontract_return", [head, menu, section("supplier")], {
        pad: 12,
        top: 60,
        ring: item,
        // A narrow page moves the Create button into the menu of the page, so the phone still is a crop of the page:
        // the button and its menu alone, so no word of the page is cut at the crop's edge.
        phone: {
          crop: true,
          targets: [create, menu],
          pad: 16,
          css: d.alone('.inner-group-button[data-label="Create"] > button', "[role=menu]"),
        },
      });
      await page.keyboard.press("Escape");
      await page.setViewportSize({ width: 1285, height: 1400 });
    });

    await still("stock_entry_references", async () => {
      await open("stock-entry", docs.unused);
      // Version 16 puts the references on the Additional Costs tab.
      await page.locator('.form-tabs-list [aria-controls="stock-entry-additional_costs_section"]').first().click();
      await d.wait(500);
      await d.shot("stock_entry_references", [tabs, roomy(section("doc_references"))], {
        pad: 0,
        top: 96,
        ring: slim(references(0)),
        phone: { pad: 0, css: [d.columns("doc_references", { link_doctype: 170, link_name: 160 }), oneTab].join("\n") },
      });
    });

    await still("receipt_references", async () => {
      await open("subcontracting-receipt", docs.redyed);
      await tab("Other Info");
      await d.shot("receipt_references", [tabs, roomy(section("doc_references"))], {
        pad: 0,
        top: 96,
        ring: [slim(references(0)), slim(references(1))],
        phone: { pad: 0, css: [d.columns("doc_references", { link_doctype: 170, link_name: 160 }), oneTab].join("\n") },
      });
    });

    if (failed.length) throw new Error(failed.join("\n"));
  },
};
