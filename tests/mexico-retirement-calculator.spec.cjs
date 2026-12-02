const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto('http://127.0.0.1:4173/mexico-retirement-calculator/', { waitUntil: 'networkidle' });
    await page.locator('#firstYear').fill('1990');
    await page.locator('#weeks').fill('499');
    await page.locator('#retireAge').selectOption('60');
    await page.locator('#mexForm button[type="submit"]').click();
    assert.equal(await page.locator('#ley73').innerText(), 'Not eligible');

    await page.locator('#weeks').fill('500');
    await page.locator('#mexForm button[type="submit"]').click();
    assert.equal(await page.locator('#ley73').innerText(), 'Not calculated');
    assert.match(await page.locator('#ley73Status').innerText(), /Eligibility screening passed/);

    await page.locator('#firstYear').fill('1998');
    await page.locator('#mexForm button[type="submit"]').click();
    assert.equal(await page.locator('#ley73').innerText(), 'Not applicable');

    await page.locator('#years').fill('0');
    await page.locator('#balance').fill('100000');
    await page.locator('#voluntary').fill('0');
    await page.locator('#return').selectOption('0');
    await page.locator('#mexForm button[type="submit"]').click();
    assert.match(await page.locator('#futureBalance').innerText(), /100,000/);
    assert.equal(await page.locator('#employerRate').innerText(), '6.026%');
    assert.equal(await page.locator('#fee').innerText(), '0.540%');

    const expected = ['3.150%','3.676%','4.851%','5.556%','6.026%','6.361%','6.613%','7.513%'];
    for (let i=0;i<expected.length;i++) {
      await page.locator('#salaryBand').selectOption(String(i));
      await page.locator('#mexForm button[type="submit"]').click();
      assert.equal(await page.locator('#employerRate').innerText(), expected[i]);
    }

    const audit = await page.evaluate(() => ({
      duplicateIds: [...document.querySelectorAll('[id]')].map(x => x.id).filter((id, i, a) => a.indexOf(id) !== i),
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth
    }));
    assert.deepEqual(audit.duplicateIds, []);
    assert.equal(audit.noOverflow, true);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
