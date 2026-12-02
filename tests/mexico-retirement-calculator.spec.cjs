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
    assert.match(await page.locator('#ley73Status').innerText(), /annual increments 0 × 1.615%/);

    await page.locator('#weeks').fill('900');
    await page.locator('#mexForm button[type="submit"]').click();
    assert.match(await page.locator('#ley73').innerText(), /MXN 9,582\/mo/);
    assert.match(await page.locator('#ley73Status').innerText(), /basic amount 42.67%/);
    assert.match(await page.locator('#ley73Status').innerText(), /annual increments 8 × 1.615%/);
    assert.match(await page.locator('#ley73Status').innerText(), /minimum-wage floor applied/);

    await page.locator('#ley73AvgSbc').fill('4000');
    await page.locator('#retireMonths').selectOption('5');
    await page.locator('#mexForm button[type="submit"]').click();
    assert.match(await page.locator('#ley73').innerText(), /MXN 26,006\/mo/);
    await page.locator('#retireMonths').selectOption('6');
    await page.locator('#mexForm button[type="submit"]').click();
    assert.match(await page.locator('#ley73').innerText(), /MXN 27,740\/mo/);
    assert.match(await page.locator('#ley73Status').innerText(), /one-time 1.11 transitional factor applied/);

    await page.locator('#retireAge').selectOption('65');
    await page.locator('#retireMonths').selectOption('0');
    await page.locator('#mexForm button[type="submit"]').click();
    assert.match(await page.locator('#ley73').innerText(), /MXN 34,675\/mo/);
    assert.match(await page.locator('#ley73Status').innerText(), /10× wage ceiling applied/);

    await page.locator('#ley73AvgSbc').fill('600');
    await page.locator('#retireAge').selectOption('60');
    await page.locator('#retireMonths').selectOption('0');

    await page.locator('#firstYear').fill('1998');
    await page.locator('#mexForm button[type="submit"]').click();
    assert.equal(await page.locator('#ley73').innerText(), 'Not applicable');

    // Pensión Garantizada: transitional 2026 table uses the Fourth Transitional Article.
    await page.locator('#age').fill('56');
    await page.locator('#retireAge').selectOption('61');
    await page.locator('#years').fill('0');
    await page.locator('#weeks').fill('1000');
    await page.locator('#lifetimeAvgSbc').fill('600');
    await page.locator('#salaryInpcFactor').fill('1');
    await page.locator('#pensionUma').fill('300');
    await page.locator('#mexForm button[type="submit"]').click();
    assert.match(await page.locator('#guaranteedAmount').innerText(), /MXN 4,066\/mo/);
    assert.match(await page.locator('#guaranteedDetail').innerText(), /Fourth Transitional Article table/);

    // From 2031, Article 170 applies; its 1,000-week value is 3,457, not 3,467.
    await page.locator('#years').fill('5');
    await page.locator('#weeks').fill('740');
    await page.locator('#mexForm button[type="submit"]').click();
    assert.match(await page.locator('#guaranteedAmount').innerText(), /MXN 3,457\/mo/);
    assert.match(await page.locator('#guaranteedDetail').innerText(), /Current Article 170 table/);

    const tableAudit = await page.evaluate(() => ({
      transitionalCells: window.PENSION_GUARANTEED_TABLE.flat(2).length,
      article170Cells: window.PENSION_GUARANTEED_ARTICLE170_TABLE.flat(2).length,
      transitionalCell: window.PENSION_GUARANTEED_TABLE[1][1][0],
      article170Cell: window.PENSION_GUARANTEED_ARTICLE170_TABLE[1][1][0]
    }));
    assert.equal(tableAudit.transitionalCells, 330);
    assert.equal(tableAudit.article170Cells, 330);
    assert.equal(tableAudit.transitionalCell, 3467);
    assert.equal(tableAudit.article170Cell, 3457);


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

    // Spanish-language page: verify locale, indexability, navigation, shared statutory table, and mobile layout.
    await page.goto('http://127.0.0.1:4173/mexico-retirement-calculator/es/', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('html').getAttribute('lang'), 'es-MX');
    assert.match(await page.locator('h1').innerText(), /Calculadora de Jubilación en México/);
    assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /index, follow/);
    assert.deepEqual(await page.locator('#languageSelect option').allTextContents(), ['English', 'Español']);
    assert.equal(await page.locator('a[href="../../mexico/"]').innerText(), '← Volver a México');
    assert.equal(await page.evaluate(() => window.PENSION_GUARANTEED_TABLE.flat(2).length), 330);
    await page.locator('#firstYear').fill('1998');
    await page.locator('#age').fill('48');
    await page.locator('#retireAge').selectOption('60');
    await page.locator('#weeks').fill('900');
    await page.locator('#mexForm button[type="submit"]').click();
    assert.match(await page.locator('#regime').innerText(), /Ley 97/);
    const spanishAudit = await page.evaluate(() => ({
      duplicateIds: [...document.querySelectorAll('[id]')].map(x => x.id).filter((id, i, a) => a.indexOf(id) !== i),
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth
    }));
    assert.deepEqual(spanishAudit.duplicateIds, []);
    assert.equal(spanishAudit.noOverflow, true);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
