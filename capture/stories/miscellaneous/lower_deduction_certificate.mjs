// Stills for lower_deduction_certificate.md: Chirag's certificate, then the bill inside its limit and the one that uses it up.
export default {
  world: "resilient",
  url: "/desk/lower-deduction-certificate",
  prepare: "tds.with_certificate",
  async run(d, [, , insideLimit, overLimit]) {
    d.end();
    const { field, page } = d;
    // It spans the form's full width, and names the document on every scroll position.
    const head = page.locator(".page-head:visible").first();
    // Table rows without their vertical padding, so the ring runs along their borders and clears the header above.
    const text = (target) => ({
      boundingBox: async () => {
        const b = await target.boundingBox();
        return { ...b, y: b.y + 6, height: b.height - 12 };
      },
    });
    // Without its right sidebar, the form at 1008 px is exactly one still wide, so no still cuts a word at its edge.
    const open = async (doctype, name, height = 720) => {
      await page.setViewportSize({ width: 1008, height });
      await page.goto(new URL(`/desk/${doctype}/${encodeURIComponent(name)}`, page.url()).href);
      await page.waitForFunction((name) => window.cur_frm?.doc?.name === name, name);
      await page.addStyleTag({ content: ".layout-side-section{display:none!important}" });
      await d.ready();
      await d.wait(600);
    };

    await open("lower-deduction-certificate", "LDC-2627-0081");
    await d.shot("record", [field("tax_withholding_category"), field("certificate_limit"), head], {
      ring: [field("rate"), field("certificate_limit")],
      // A little wider, so the whole name of the category fits in its field.
      phone: { width: 450, css: d.only("supplier", "tax_withholding_category", "valid_from", "valid_upto", "rate", "certificate_limit") },
    });

    await open("purchase-invoice", insideLimit, 1000);
    await d.shot("inside_limit", [field("items"), field("taxes"), head], {
      ring: text(field("taxes").locator(".grid-body .grid-row").first()),
      phone: {
        css: [
          d.only("items", "taxes"),
          d.columns("items", { item_code: 200, amount: 140 }),
          d.columns("taxes", { account_head: 135, tax_amount: 100, total: 100 }),
        ].join("\n"),
      },
    });

    await open("purchase-invoice", overLimit);
    await page.evaluate(() => cur_frm.fields_dict.section_tax_withholding_entry.collapse(false));
    await d.wait(600);
    const entries = field("tax_withholding_entries").locator(".grid-body .grid-row");
    // As a user drags the columns, the category and the amounts' headings show in full; the empty group and the bill go.
    await page.evaluate(() => {
      const { wrapper } = cur_frm.fields_dict.tax_withholding_entries.grid;
      const widths = { tax_withholding_category: 350, taxable_amount: 160, tax_rate: 80, withholding_amount: 140, tax_withholding_group: 0, taxable_name: 0 };
      for (const [name, width] of Object.entries(widths)) {
        const css = width ? { width, flex: `0 0 ${width}px` } : { display: "none" };
        wrapper.find(`.grid-static-col[data-fieldname="${name}"]`).css(css);
      }
    });
    await d.shot("split", [field("tax_withholding_entries"), head], {
      ring: [text(entries.nth(0)), text(entries.nth(1))],
      phone: {
        width: 420,
        css: [
          d.only("tax_withholding_entries"),
          d.columns("tax_withholding_entries", { taxable_amount: 150, tax_rate: 75, withholding_amount: 130 }),
        ].join("\n"),
      },
    });
  },
};
