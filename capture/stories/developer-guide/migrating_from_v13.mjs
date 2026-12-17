// Stills for "Migrate from ERPNext version 13": the new GST Settings, and 1 row for each account type. No video.
export default {
  world: "resilient",
  url: "/desk/gst-settings",
  prepare: null,
  async run(d) {
    const { page } = d;
    d.end();
    await page.setViewportSize({ width: 1285, height: 1100 });
    await page.addStyleTag({ content: ".scroll-to-top { display: none !important }" });
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const tabs = page.locator(".form-tabs-list:visible").first();
    // Set the width of a table's columns, as a user drags them, so no name or heading is cut; 0 hides a column.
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

    await tab("General").click();
    await d.wait(800);
    // Sandbox is the demo site's plumbing; a reader's site has it off. Shown off, never saved.
    await page.evaluate(() => {
      cur_frm.doc.sandbox_mode = 0;
      cur_frm.refresh_field("sandbox_mode");
    });
    await d.shot("settings", [tabs, page.locator(".form-section:visible", { has: field("enable_api") }).first()], { pad: 0 });

    await tab("Accounts").click();
    await d.wait(600);
    // Every row is Resilient Tech's, and without that column each account name shows in full.
    await columns("gst_accounts", { company: 0, account_type: 185 });
    await d.shot("accounts", field("gst_accounts"));
  },
};
