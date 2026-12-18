// Stills for "Make a GST sales invoice": the GST Tax Invoice that Resilient Tech prints for Malnad Silkweave Pvt Ltd.
// The video and the stills of its steps are in gst_on_service_invoice.mjs.
export default {
  world: "resilient",
  url: "/desk",
  prepare: "sales_transaction.print_invoice",
  async run(d, { invoice, undo }) {
    const { page } = d;
    d.end();
    // Tall enough for a whole A4 sheet, so the still never scrolls.
    await page.setViewportSize({ width: 1008, height: 1600 });

    try {
      // The full-page print view, with the default letter head, as the reader prints it. It changes no saved setting.
      const params = new URLSearchParams({
        doctype: "Sales Invoice",
        name: invoice,
        format: "GST Tax Invoice",
        no_letterhead: "0",
        _lang: "en",
      });
      await page.goto(new URL(`/printview?${params}`, page.url()).href);
      await d.ready();
      // With no company logo, the format still prints an image whose source is "None", which shows as a broken icon.
      await page.addStyleTag({ content: '.print-format img[src="None"]{display:none!important}' });
      const sheet = page.locator(".print-format").first();
      // From the top of the sheet to the end of what it prints, so the empty half of the page stays out.
      const printed = {
        elementHandle: () => sheet.elementHandle(),
        boundingBox: async () => {
          const b = await sheet.boundingBox();
          const end = await sheet.evaluate((el) =>
            Math.max(...[...el.querySelectorAll("*")].map((c) => c.getBoundingClientRect().bottom)),
          );
          return { ...b, height: Math.min(b.height, end - b.y + 40) };
        },
      };
      // A printed invoice keeps its A4 layout on a phone, so it gets no phone still; a tap opens the full one.
      await d.shot("print", printed, { pad: 0, phone: false });
    } finally {
      // Other pages read this site's year, so take the invoice back.
      await page.goto(new URL("/desk", page.url()).href);
      await d.ready();
      await page.evaluate(async (undo) => {
        for (const [doctype, name] of undo) await frappe.xcall("frappe.client.cancel", { doctype, name });
      }, undo);
    }
  },
};
