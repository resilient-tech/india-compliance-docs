// Still for "Test in the sandbox": the 2 check boxes that turn it on. The demo site is in sandbox mode. No video.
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
    await page.getByRole("tab", { name: "General", exact: true }).click();
    await d.wait(800);
    await d.shot("on", page.locator(".form-section:visible", { has: field("enable_api") }).first(), {
      pad: 0,
      ring: field("sandbox_mode"),
    });
  },
};
