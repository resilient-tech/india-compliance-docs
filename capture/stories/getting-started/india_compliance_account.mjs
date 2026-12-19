// Resilient Tech checks its balance and prices 20,000 API credits: ₹9,000 plus 18% GST is ₹10,620.
// The browser answers for the account server, so nothing signs up, logs in, orders or pays. Rates are the public ones.
const EMAIL = "accounts@example.com";
const GSTIN = "24ABGFR8461H1ZY";

const server = {
  "auth/is_eligible_for_free_trial": true,
  "auth/signup": { session: { id: "demo", email: EMAIL } },
  "account.get_subscription_details": {
    email: EMAIL,
    total_credits: 20000,
    used_credits: 18760,
    balance_credits: 1240,
    expiry_date: "2027-01-14",
    last_usage_synced_on: Date.parse("2026-12-16T10:30:00+05:30") / 1000,
  },
  "account.get_calculator_details": {
    credits_multiplier: 1000,
    min_order_qty: 1000,
    max_order_qty: 1000000,
    default_calculator_value: 1000,
    credits_validity: 12,
    tax_rate: 18,
    // Credits in the slab: price of 1 credit in paise.
    rates: { 10000: 50, 40000: 40, Infinity: 30 },
  },
  "account.create_order": { order_token: "demo" },
  "account.get_billing_details": {
    billing_gstin: GSTIN,
    business_name: "Resilient Tech",
    // Short enough for the dialog's field, so no word is cut.
    address_line1: "101, Deepam Signature",
    address_line2: "Jetalpur Road, Alkapuri",
    city: "Vadodara",
    state: "Gujarat",
    country: "India",
    pincode: "390020",
  },
  "account.get_invoice_history": [
    { name: "DEMO-0114", posting_date: "2026-01-14", credits: 20000, grand_total: 10620 },
  ],
};

export default {
  world: "resilient",
  // Any desk page does: the account page opens once the routes below are in place.
  url: "/desk/gst-settings",
  prepare: "india_compliance_account.november_usage",
  async run(d) {
    const { page } = d;
    const site = { get_api_secret: "demo", get_auth_session: null };

    await page.route("https://asp.resilient.tech/**", (route) => {
      const call = new URL(route.request().url()).pathname.replace("/v1/", "");
      if (!(call in server)) return route.abort();
      return route.fulfill({ json: { message: server[call] }, headers: { "access-control-allow-origin": "*" } });
    });
    // The account's key and session stay in the browser, never on the shared site.
    await page.route(/india_compliance_account\.(get|set)_\w+/, (route) => {
      const call = route.request().url().match(/(get|set)_\w+/)[0];
      return route.fulfill({ json: { message: site[call] ?? null } });
    });
    // The payment form stays empty: the page needs its script to load before it shows the order.
    await page.route("https://sdk.cashfree.com/**", (route) =>
      route.fulfill({
        contentType: "text/javascript",
        body: "window.Cashfree = class { initialiseDropin(el) { el.innerHTML = '<iframe frameborder=0></iframe>'; } };",
      }),
    );

    const account = page.locator(".india-compliance-account");
    const text = (t) => account.getByText(t, { exact: true }).first();
    const card = (n) => account.locator(".card").nth(n);
    const dialog = page.locator(".modal.show .modal-content").last();
    // The page behind a dialog is wider than a still; hide it, so no word is cut. The next goto brings it back.
    const hidePage = () => page.addStyleTag({ content: ".india-compliance-account { visibility: hidden }" });
    // A table row without its vertical padding, so the ring runs along the borders and clears the rows next to it.
    const inside = (row) => ({
      boundingBox: async () => {
        const b = await row.boundingBox();
        return { ...b, y: b.y + 6, height: b.height - 12 };
      },
    });

    await d.step("Open India Compliance Account");
    await page.evaluate(() => frappe.set_route("india-compliance-account"));
    await text("Available Credits").waitFor();
    await d.wait(700);

    await d.step("1,240 credits left, valid to 14 Jan 2027");
    await d.focus(card(0), { zoom: 1.4 });
    await d.hold(1800);

    await d.step("Buy more before they expire");
    await d.click(text("Purchase Credits"));
    const credits = account.locator("input[type=number]");
    await credits.waitFor();
    await d.wait(700);

    await d.step("Enter 20,000, then click Calculate");
    await d.focus(card(0), { zoom: 1.4 });
    await d.click(credits);
    await d.replace("20000");
    await d.click(text("Calculate"));
    await d.hold(600);

    await d.step("First 10,000 at ₹0.50, the rest at ₹0.40");
    await d.focus(card(1), { zoom: 1.4 });
    await d.hold(2000);

    await d.step("₹9,000 plus 18% GST: ₹10,620");
    await d.focus(account.locator(".calculator-result"), { zoom: 1.7 });
    await d.hold(2600);

    await d.step(null);
    await d.hold(500);
    d.end();

    // Both cards together are wider than a still, so the stills use a narrower window.
    // A frame in capture can restore the old size; a new height each time makes Playwright set it again.
    for (let height = 820; (await page.evaluate(() => innerWidth)) !== 1000; height++) {
      await page.setViewportSize({ width: 1000, height });
      await d.wait(300);
    }
    await page.mouse.move(5, 400);
    await d.wait(800);
    await d.shot("price", [card(0), card(1)], { ring: account.locator(".calculator-result") });

    await text("Proceed to Payment").click();
    await text("Order Summary").waitFor();
    await d.wait(800);
    await account.locator(".billing-details a", { hasText: "Edit" }).click();
    await dialog.waitFor();
    await hidePage();
    await d.wait(800);
    await d.shot("billing", dialog, { ring: dialog.locator('[data-fieldname="billing_gstin"]').first() });
    await page.keyboard.press("Escape");

    await page.goto(new URL("/desk/india-compliance-account", page.url()).href);
    await text("Available Credits").waitFor();
    await d.ready();
    await d.shot("balance", [card(0), card(1)], { ring: card(0).locator(".last-updated-text") });

    await text("Invoice History").click();
    await dialog.waitFor();
    await dialog.locator("button", { hasText: "Get Invoice History" }).click();
    await dialog.locator(".get-invoice").waitFor();
    await hidePage();
    await d.wait(800);
    // At 400 px the history table wraps every cell, so the phone still leaves out the invoice number and is a little wider.
    await d.shot("invoices", dialog, {
      ring: dialog.locator(".get-invoice"),
      phone: {
        width: 500,
        css: `.modal-dialog table :is(th, td):first-child { display: none } .modal-dialog table :is(th, td) { white-space: nowrap }`,
      },
    });

    site.get_api_secret = null;
    await page.goto(new URL("/desk/india-compliance-account", page.url()).href);
    await account.locator("input[name=email]").waitFor();
    await d.ready();
    await account.locator("input[name=email]").fill(EMAIL);
    await account.locator("input[name=gstin]").fill(GSTIN);
    const trial = text("Start Free Trial");
    await trial.waitFor();
    await page.evaluate(() => document.activeElement.blur());
    await d.shot("signup", [account.locator(".marketing-info"), account.locator(".auth-form")]);
    await trial.click();
    await text("Refresh").waitFor();
    await d.wait(1000);
    await d.shot("verify", [account.locator(".mail-box-img"), text("Refresh")]);

    const report = "/desk/query-report/India Compliance API Usage";
    await page.goto(new URL(`${report}?from_date=2026-11-01&to_date=2026-12-01&report_by=Endpoint`, page.url()).href);
    const filter = (name) => page.locator(`.page-form [data-fieldname="${name}"]:visible`).first();
    const row = (text) => page.locator(".dt-scrollable .dt-row", { hasText: text }).first();
    await row("/auth").waitFor();
    await d.wait(1000);
    await d.shot("usage", [filter("from_date"), filter("report_by"), row("/commonapi"), row("/cancel")], {
      ring: inside(row("/auth")),
      // Both columns, each heading and endpoint in full, need a page a little wider than 400 px.
      phone: { width: 490, css: d.reportColumns({ 0: 30, 1: 245, 2: 175 }) },
    });
  },
};
