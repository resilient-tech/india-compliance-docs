// Still for the GSTIN page: the status under the GSTIN of a customer on the site. No video.
// Sandbox refuses the autofill of a new party, so the still shows a customer that the world made.
export default {
  world: "resilient",
  url: "/desk/customer/Malnad Silkweave Pvt Ltd",
  prepare: null,
  async run(d) {
    const { page } = d;
    d.end();
    // Sandbox hides the refresh icon; a reader's site shows it. Shown, never clicked.
    await page.waitForFunction("window.cur_frm?.doc && window.gst_settings");
    await page.evaluate(() => {
      gst_settings.sandbox_mode = 0;
      cur_frm.refresh();
    });
    // The form is then exactly one still wide, with the customer's name in the header.
    await page.setViewportSize({ width: 1008, height: 1100 });
    await page.getByRole("tab", { name: "Tax", exact: true }).click();
    const field = (name) => page.locator(`.frappe-control[data-fieldname="${name}"]:visible`).first();
    await field("gstin").locator(".refresh-gstin").waitFor();
    // The sidebar cuts the last tabs; hide them, so no word is cut.
    await page.evaluate(() => {
      const list = [...document.querySelectorAll(".form-tabs-list")].find((e) => e.offsetParent);
      const right = list.getBoundingClientRect().right;
      for (const item of list.querySelectorAll(".nav-item")) if (item.getBoundingClientRect().right > right) item.style.visibility = "hidden";
    });
    await d.wait(600);
    await d.shot("status", [page.locator(".page-head:visible").first(), field("pan")], {
      ring: field("gstin"),
      // The phone's tab bar scrolls to the Tax tab, so the tabs hidden for the wide page come back.
      phone: { before: () => page.evaluate(() => document.querySelectorAll(".form-tabs-list .nav-item").forEach((item) => (item.style.visibility = ""))) },
    });
  },
};
