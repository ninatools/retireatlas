const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const checkpoints = [];
const mark = name => { checkpoints.push(name); console.log('CHECKPOINT:', name); };

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    mark('page loaded');
    await page.goto('http://127.0.0.1:4173/switzerland-retirement-calculator/', { waitUntil: 'domcontentloaded' });
    assert.match(await page.title(), /Switzerland Retirement Calculator/);
    assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'index, follow');
    mark('initial hidden');
    assert.equal(await page.locator('#results').isVisible(), false);

    const invalidBeforeSubmit = await page.locator('#calcForm :invalid').evaluateAll(elements => elements.map(el => ({ id: el.id, value: el.value, message: el.validationMessage })));
    console.log('INVALID BEFORE SUBMIT:', JSON.stringify(invalidBeforeSubmit));
    await page.getByRole('button', { name: 'Calculate my retirement estimate' }).click();
    assert.equal(await page.locator('#results').isVisible(), true);
    assert.match(await page.locator('#outP2').textContent(), /^CHF /);
    assert.match(await page.locator('#outP3').textContent(), /^CHF /);
    assert.match(await page.locator('#outCapital').textContent(), /^CHF /);
    assert.equal((await page.locator('#outAhvAnnual').textContent()).replace(/\D/g, ''), '23400');
    mark('calculation output');
    assert.equal(await page.locator('#scenarioRows tr').count(), 3);
    mark('selected German');
    await page.locator('#languageSelect').selectOption('de');
    assert.equal(await page.locator('html').getAttribute('lang'), 'de');
    mark('German heading');
    assert.match(await page.locator('h1').textContent(), /Schweizer Rentenrechner/);
    mark('selected French');
    await page.locator('#languageSelect').selectOption('fr');
    assert.equal(await page.locator('html').getAttribute('lang'), 'fr');
    assert.match(await page.locator('h1').textContent(), /Calculateur de retraite suisse/);
    mark('selected Italian');
    await page.locator('#languageSelect').selectOption('it');
    assert.equal(await page.locator('html').getAttribute('lang'), 'it');
    assert.match(await page.locator('h1').textContent(), /Calcolatore pensionistico svizzero/);
    mark('returned English');
    await page.locator('#languageSelect').selectOption('en');
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    assert.match(await page.locator('#scenarioRows').innerText(), /63[\s\S]*65[\s\S]*70/);

    const before = await page.locator('#outCapital').textContent();
    await page.locator('#currentAge').fill('55');
    await page.getByRole('button', { name: 'Calculate my retirement estimate' }).click();
    const after = await page.locator('#outCapital').textContent();
    mark('projection changed');
    assert.notEqual(after, before, 'shorter projection horizon should change projected capital');

    await page.getByRole('button', { name: 'Reset' }).click();
    assert.equal(await page.locator('#results').isVisible(), false);
    assert.equal(await page.locator('#currentAge').inputValue(), '45');
    mark('no page errors');
    assert.deepEqual(errors, []);
    console.log('Switzerland calculator browser tests passed.');
  } finally {
    await browser.close();
  }
})().catch(error => { fs.writeFileSync('switzerland-test-failure.txt', JSON.stringify({message:error.message,stack:error.stack,checkpoints},null,2)); console.error(error); process.exit(1); });
