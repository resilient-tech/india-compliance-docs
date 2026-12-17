// Aarav Textiles gets 1,000 m of dyed fabric back from Shreeji Dyeing Works on 20 Aug 2026 and reports it in ITC-04.
// The receipt is a draft from the page's data file; the video links it to the challan that sent the grey fabric.
const hideSandbox = ".ic-sandbox-mode, [data-fieldname] .help-box, .tooltip { display: none !important }";

export default {
  world: "aarav",
  url: "/desk/subcontracting-receipt/MAT-SCR-00001", // RECEIPT in the page's data file
  prepare: "job_work.documents",
  async run(d, data) {
    const { page, field } = d;
    const visible = (selector, text) => page.locator(`${selector}:visible`, text ? { hasText: text } : {}).first();
    const references = field("doc_references");
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    await page.addStyleTag({ content: hideSandbox });
    await page.waitForFunction(() => cur_frm?.doc?.docstatus === 0);

    await d.step("1,000 m of dyed fabric is back");
    await d.focus(field("items"), { zoom: 1.5 });
    await d.hold(1500);

    await d.step("Enter the dyer's challan number");
    await d.focus(field("supplier_delivery_note"), { zoom: 1.7 });
    await d.click(field("supplier_delivery_note").locator("input"));
    await d.type(data.jw_challan);
    await page.keyboard.press("Tab");
    await d.hold(600);

    await d.step("Fetch the challan that sent the fabric");
    await d.click(tab("Other Info"));
    await d.wait(500);
    await d.focus(field("fetch_original_doc_ref"), { zoom: 1.5 });
    await d.click(field("fetch_original_doc_ref").locator("button"));
    await page.waitForFunction(() => cur_frm.doc.doc_references?.length === 1);
    await d.focus(references, { zoom: 1.5 });
    await d.hold(1800);

    await d.step("Submit the receipt");
    await page.keyboard.press("ControlOrMeta+S");
    await page.waitForFunction("!cur_frm.is_dirty()");
    await d.wait(800);
    await d.click(visible(".page-actions .primary-action"));
    await d.click(page.getByRole("button", { name: "Yes", exact: true }));
    await page.waitForFunction("cur_frm.doc.docstatus === 1");
    await d.hold(800);

    await d.step("ITC-04 links it to the original challan");
    await page.evaluate(() => frappe.set_route("query-report", "GST Job Work Stock Movement"));
    await page.waitForFunction(() => frappe.query_report?.report_name === "GST Job Work Stock Movement");
    // The report opens on the last half-year; the documents are in April to September 2026.
    await page.evaluate(() => frappe.query_report.set_filter_value({ from_date: "2026-04-01", to_date: "2026-09-30" }));
    await d.ready();
    await page.addStyleTag({ content: hideSandbox });
    // The receipt's form stays in the page, hidden, with a Company GSTIN of its own.
    const filter = (name) => page.locator(`.page-form .frappe-control[data-fieldname="${name}"]`).first();
    await d.focus(filter("company_gstin"), { zoom: 1.6 });
    await d.click(filter("company_gstin").locator("input"));
    await d.type("24AANCA");
    // The filter's list is not a listbox, so d.pick does not find it.
    await d.click(filter("company_gstin").locator("li:visible", { hasText: "24AANCA0000J1Z8" }));
    await page.waitForFunction(() => frappe.query_report.get_filter_value("company_gstin") === "24AANCA0000J1Z8");
    await d.move(filter("category").locator("select"));
    await filter("category").locator("select").selectOption("Received back from Job Worker (Table 5A)");
    await d.ready();
    await d.wait(600);
    await d.focus(page.locator(".dt-row-0").first(), { zoom: 1.4 });
    await d.hold(2200);

    // The video stops before the click: Export JSON fails on a stock UOM that is not a GST unit code (app issue).
    await d.step("Export JSON makes the file to upload");
    const exportButton = visible('.page-actions button, .page-head button', "Export JSON");
    await d.focus(exportButton, { zoom: 1.6 });
    await d.move(exportButton);
    await d.hold(1500);
    await d.step(null);
    await d.hold(500);
    d.end();
  },
};
