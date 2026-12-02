const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/thailand-retirement-calculator/', { waitUntil: 'networkidle' });

  assert.equal(await page.locator('#languageSelect').inputValue(), 'en');
  await page.locator('#calcForm button[type="submit"]').click();
  assert.equal(await page.locator('#benefitValue').innerText(), '฿4,025/mo');

  await page.locator('#languageSelect').selectOption('th');
  assert.equal(await page.locator('html').getAttribute('lang'), 'th');
  assert.equal(await page.locator('h1').innerText(), 'เครื่องคำนวณวางแผนเกษียณประเทศไทย');
  assert.match(await page.locator('#benefitLabel').innerText(), /ประมาณการบำนาญประกันสังคมต่อเดือน/);
  assert.match(await page.locator('#status').innerText(), /รายได้ต่อเดือนโดยประมาณ/);
  assert.match(await page.locator('#breakdown').innerText(), /มาตรา 33/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, 'Thai mobile layout should not overflow horizontally');

  await page.locator('#scheme').selectOption('39');
  assert.equal(await page.locator('#avgWage').inputValue(), '4800');
  assert.equal(await page.locator('#avgWage').isDisabled(), true);
  assert.match(await page.locator('#monthsLabel').innerText(), /มาตรา 33\/39/);
  await page.locator('#calcForm button[type="submit"]').click();
  assert.equal(await page.locator('#benefitValue').innerText(), '฿1,104/mo');

  await page.locator('#scheme').selectOption('40');
  assert.match(await page.locator('#benefitLabel').innerText(), /มาตรา 40/);
  await page.locator('#calcForm button[type="submit"]').click();
  assert.match(await page.locator('#benefitValue').innerText(), /฿0/);
  assert.match(await page.locator('#breakdown').innerText(), /ไม่มีสิทธิชราภาพมาตรา 40/);

  await page.locator('#s40option').selectOption('2');
  assert.equal(await page.locator('#s40ExtraField').isVisible(), true);
  await page.locator('#s40Extra').fill('100');
  await page.locator('#s40Ceased').selectOption('no');
  await page.locator('#calcForm button[type="submit"]').click();
  assert.match(await page.locator('#benefitValue').innerText(), /฿0/);
  assert.match(await page.locator('#breakdown').innerText(), /ยังไม่เข้าเงื่อนไขการขอรับ/);

  await page.locator('#s40Ceased').selectOption('yes');
  await page.locator('#calcForm button[type="submit"]').click();
  assert.match(await page.locator('#benefitValue').innerText(), /฿31,950/);
  assert.match(await page.locator('#breakdown').innerText(), /ไม่รวมผลตอบแทนรายปี/);
  assert.match(await page.locator('#status').innerText(), /ไม่รวมในรายได้รายเดือน/);

  await page.locator('#s40option').selectOption('3');
  await page.locator('#calcForm button[type="submit"]').click();
  assert.match(await page.locator('#benefitValue').innerText(), /฿63,250/);
  assert.match(await page.locator('#breakdown').innerText(), /10,000 บาท/);

  await page.locator('#futureMonths').fill('0');
  await page.locator('#calcForm button[type="submit"]').click();
  assert.match(await page.locator('#benefitValue').innerText(), /฿44,250/);
  assert.match(await page.locator('#breakdown').innerText(), /น้อยกว่า 180 เดือน/);
  await page.locator('#futureMonths').fill('36');

  await page.locator('#s40Extra').fill('1001');
  await page.locator('#calcForm button[type="submit"]').click();
  assert.match(await page.locator('#error').innerText(), /1,000 บาท/);
  await page.locator('#s40Extra').fill('100');

  await page.locator('#s40option').selectOption('1');
  await page.locator('#calcForm button[type="submit"]').click();
  assert.match(await page.locator('#benefitValue').innerText(), /฿0/);

  await page.locator('#age').fill('17');
  await page.locator('#calcForm button[type="submit"]').click();
  assert.match(await page.locator('#error').innerText(), /อายุ ต้องอยู่ระหว่าง 18 และ 100/);
  await page.locator('#age').fill('48');

  await page.locator('#languageSelect').selectOption('en');
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  assert.equal(await page.locator('h1').innerText(), 'Thailand Retirement Calculator');
  await page.locator('#resetBtn').click();
  await page.waitForTimeout(50);
  assert.equal(await page.locator('#benefitValue').innerText(), '—');
  assert.equal(errors.length, 0, errors.join('\n'));

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await desktop.goto('http://127.0.0.1:4173/thailand-retirement-calculator/', { waitUntil: 'networkidle' });
  assert.equal(await desktop.locator('#languageSelect').isVisible(), true);
  console.log('PASS: English/Thai toggle, SSO calculation, Section 39 behavior, Section 40 caveat, reset, and mobile/desktop page load.');
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
