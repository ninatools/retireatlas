const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto('http://127.0.0.1:4173/switzerland-retirement-calculator/', { waitUntil: 'domcontentloaded' });
    assert.match(await page.title(), /Switzerland Retirement Calculator/);
    assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'noindex, nofollow');
    assert.equal(await page.locator('#results').isVisible(), false);

    await page.getByRole('button', { name: 'Calculate my retirement estimate' }).click();
    assert.equal(await page.locator('#results').isVisible(), true);
    assert.match(await page.locator('#outP2').textContent(), /^CHF /);
    assert.match(await page.locator('#outP3').textContent(), /^CHF /);
    assert.match(await page.locator('#outCapital').textContent(), /^CHF /);
    assert.equal((await page.locator('#outAhvAnnual').textContent()).replace(/\\D/g, ''), '23400');
    assert.equal(await page.locator('#scenarioRows tr').count(), 3);\n    await page.locator('#languageSelect').selectOption('de');\n    assert.equal(await page.locator('html').getAttribute('lang'), 'de');\n    assert.match(await page.locator('h1').textContent(), /Schweizer Rentenrechner/);\n    await page.locator('#languageSelect').selectOption('fr');\n    assert.equal(await page.locator('html').getAttribute('lang'), 'fr');\n    await page.locator('#languageSelect').selectOption('it');\n    assert.equal(await page.locator('html').getAttribute('lang'), 'it');\n    await page.locator('#languageSelect').selectOption('en');\n    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    assert.match(await page.locator('#scenarioRows').innerText(), /63[\s\S]*65[\s\S]*70/);

    const before = await page.locator('#outCapital').textContent();
    await page.locator('#currentAge').fill('55');
    await page.getByRole('button', { name: 'Calculate my retirement estimate' }).click();
    const after = await page.locator('#outCapital').textContent();
    assert.notEqual(after, before, 'shorter projection horizon should change projected capital');

    await page.getByRole('button', { name: 'Reset' }).click();
    assert.equal(await page.locator('#results').isVisible(), false);
    assert.equal(await page.locator('#currentAge').inputValue(), '45');
    assert.deepEqual(errors, []);
    console.log('Switzerland calculator browser tests passed.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
