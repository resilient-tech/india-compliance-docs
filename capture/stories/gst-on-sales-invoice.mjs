// Story: Aarav Textiles (Surat) bills a Bengaluru buyer, then an Ahmedabad buyer; IC picks IGST, then CGST + SGST.
import { record } from '../kit.mjs';

const company = encodeURIComponent('Aarav Textiles Pvt Ltd');

await record('gst-on-sales-invoice', `/desk/sales-invoice/new?company=${company}`, async d => {
  const { page, field } = d;
  const customer = field('customer').locator('input');
  const taxes = page.locator('.form-section:has([data-fieldname="taxes"])').first();

  d.caption('Aarav Textiles bills a buyer in Bengaluru');
  await d.wait(1600);
  await d.zoom(field('customer'), 1.7);
  await d.wait(500);
  await d.click(customer);
  await d.type('Rangoli');
  await d.pick('Rangoli Apparels');

  d.caption('Add the fabric and the metres sold');
  d.zoomOut();
  await d.wait(500);
  await d.scrollTo(field('items'), 90);
  await d.zoom(field('items'), 1.5);
  await d.wait(400);
  await d.click(page.locator('.grid-row[data-idx="1"] [data-fieldname="item_code"]').first());
  await d.type('Cotton Poplin');
  await d.pick('Cotton Poplin 60s');
  await d.click(page.locator('.grid-row[data-idx="1"] [data-fieldname="qty"]').first());
  await page.keyboard.press('Meta+A');
  await d.type('250');
  await page.keyboard.press('Tab');
  await page.waitForFunction(() => cur_frm.doc.total_taxes_and_charges > 1000);
  await d.wait(800);

  d.caption('Buyer is in Karnataka, so IGST 5% applies');
  d.zoomOut();
  await d.wait(500);
  await d.scrollTo(field('taxes'), 170);
  await d.zoom(field('taxes'), 1.6);
  await d.move(field('taxes').locator('.grid-row[data-idx="1"] [data-fieldname="rate"]').first());
  await d.wait(2600);

  d.caption('Switch to a buyer in Ahmedabad');
  d.zoomOut();
  await d.wait(500);
  await d.scrollTo(field('customer'), 160);
  await d.zoom(field('customer'), 1.7);
  await d.wait(400);
  await d.click(customer);
  await page.keyboard.press('Meta+A');
  await d.type('Rathi');
  await d.pick('Rathi Fashions');

  d.caption('Same state as Surat: CGST 2.5% + SGST 2.5%');
  d.zoomOut();
  await d.wait(500);
  await d.scrollTo(field('taxes'), 170);
  await d.zoom(field('taxes'), 1.6);
  await d.move(field('taxes').locator('.grid-row[data-idx="2"] [data-fieldname="rate"]').first());
  await d.wait(3000);
  d.caption(null);
  d.zoomOut();
  await d.wait(1200);
  d.end();

  // Stills for the docs page, from the same state.
  await d.scrollTo(field('taxes_and_charges'), 150, 1);
  await d.shot('gst-on-sales-invoice/taxes.png', [field('taxes_and_charges'), field('taxes'), field('total_taxes_and_charges')], { ring: field('taxes') });
  await d.scrollTo(field('posting_date'), 150, 1);
  await d.shot('gst-on-sales-invoice/customer.png', [field('posting_date'), field('customer')], { ring: field('customer') });
});
