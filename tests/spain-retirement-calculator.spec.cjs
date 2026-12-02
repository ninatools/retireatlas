const { test, expect } = require('@playwright/test');

test('Spain calculator applies contribution accrual rules and 14-payment annual total', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://127.0.0.1:8000/spain-retirement-calculator/');
  await expect(page.locator('#languageSelect')).toHaveValue('en');

  await page.locator('#age').fill('66');
  await page.locator('#retireAge').fill('66');
  await page.locator('#years').fill('40');
  await page.locator('#futureYears').fill('0');
  await page.locator('#averageBase').fill('2000');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#percentage')).toHaveText('100.00%');
  const payment = Number((await page.locator('#publicPayment').innerText()).replace(/[^0-9.]/g, ''));
  const annual = Number((await page.locator('#publicAnnual').innerText()).replace(/[^0-9.]/g, ''));
  expect(annual).toBeCloseTo(payment * 14, 1);

  await page.locator('#years').fill('35');
  await page.locator('#futureYears').fill('0');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#percentage')).toHaveText('96.58%');

  await page.locator('#years').fill('36.5');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#percentage')).toHaveText('100.00%');

  await page.locator('#languageSelect').selectOption('es');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.locator('h1')).toHaveText('Calculadora de jubilación de España');
  await expect(page.locator('#publicPayment')).not.toHaveText('Not calculated');
  await expect(page.locator('#age')).toHaveValue('66');
  await expect(page.locator('#percentage')).toHaveText('100.00%');
  await page.locator('#languageSelect').selectOption('en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveText('Spain Retirement Calculator');
  expect(errors).toEqual([]);
});

test('Spain calculator applies 2027 accrual and ordinary-age threshold', async ({ page }) => {
  await page.goto('http://127.0.0.1:8000/spain-retirement-calculator/');
  await page.locator('#age').fill('30');
  await page.locator('#retireAge').fill('31');
  await page.locator('#years').fill('15');
  await page.locator('#futureYears').fill('0.0833333');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#percentage')).toHaveText('50.19%');
  await expect(page.locator('#eligibility')).toContainText('ordinary retirement age');
});

test('Spain calculator handles savings, zero return, and mobile layout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:8000/spain-retirement-calculator/');
  await page.locator('#age').fill('48');
  await page.locator('#retireAge').fill('67');
  await page.locator('#years').fill('15');
  await page.locator('#futureYears').fill('19');
  await page.locator('#savings').fill('10000');
  await page.locator('#monthly').fill('200');
  await page.locator('#return').fill('0');
  await page.locator('#inflation').fill('0');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#savingsFuture')).toContainText('55,600');
  const audit = await page.evaluate(() => ({
    duplicateIds: [...document.querySelectorAll('[id]')].map(x => x.id).filter((id, i, a) => a.indexOf(id) !== i),
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
  }));
  expect(audit.duplicateIds).toEqual([]);
  expect(audit.overflow).toBe(false);
});

test('Spain calculator supports the verified 2045 statutory rules', async ({ page }) => {
  await page.goto('http://127.0.0.1:8000/spain-retirement-calculator/');
  await page.locator('#age').fill('48');
  await page.locator('#retireAge').fill('67');
  await page.locator('#years').fill('15');
  await page.locator('#futureYears').fill('19');
  await page.locator('#averageBase').fill('2000');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#percentage')).toHaveText('93.32%');
  await expect(page.locator('#regBase')).toContainText('1,714.29');
  await expect(page.locator('#publicPayment')).toHaveText('€1,599.77');
  await expect(page.locator('#publicAnnual')).toHaveText('€22,396.80');
  await expect(page.locator('#eligibility')).toContainText('thresholds used in this estimate are met');
});

test('Spain calculator does not display zero for unsupported early retirement', async ({ page }) => {
  await page.goto('http://127.0.0.1:8000/spain-retirement-calculator/');
  await page.locator('#age').fill('48');
  await page.locator('#retireAge').fill('66');
  await page.locator('#years').fill('15');
  await page.locator('#futureYears').fill('18');
  await page.locator('#averageBase').fill('2000');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#percentage')).toHaveText('91.04%');
  await expect(page.locator('#publicPayment')).toHaveText('Not calculated');
  await expect(page.locator('#publicAnnual')).toHaveText('Not calculated');
  await expect(page.locator('#monthlyEquivalent')).toHaveText('Not calculated');
  await expect(page.locator('#gap')).toHaveText('Not calculated');
  await expect(page.locator('#eligibility')).toContainText('Early retirement is not calculated');
});

test('Spain calculator withholds public-pension estimate beyond 2045', async ({ page }) => {
  await page.goto('http://127.0.0.1:8000/spain-retirement-calculator/');
  await page.locator('#age').fill('48');
  await page.locator('#retireAge').fill('68');
  await page.locator('#years').fill('15');
  await page.locator('#futureYears').fill('20');
  await page.locator('#savings').fill('10000');
  await page.locator('#monthly').fill('200');
  await page.locator('#return').fill('0');
  await page.locator('#inflation').fill('0');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#percentage')).toHaveText('—');
  await expect(page.locator('#regBase')).toHaveText('—');
  await expect(page.locator('#publicPayment')).toHaveText('Not calculated');
  await expect(page.locator('#publicAnnual')).toHaveText('Not calculated');
  await expect(page.locator('#eligibility')).toContainText('outside the verified legal-rule period');
  await page.locator('#languageSelect').selectOption('es');
  await expect(page.locator('#publicPayment')).toHaveText('No calculada');
  await expect(page.locator('#publicAnnual')).toHaveText('No calculada');
  await expect(page.locator('#eligibility')).toContainText('fuera del período de reglas legales verificadas');
  await expect(page.locator('#savingsFuture')).toContainText('58.000');
});

test('Spain calculator desktop layout has no horizontal overflow and calculates correctly', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:8000/spain-retirement-calculator/');
  await expect(page.locator('h1')).toHaveText('Spain Retirement Calculator');
  await expect(page.locator('#age')).toBeVisible();
  await expect(page.locator('#retireAge')).toBeVisible();
  await page.locator('#age').fill('48');
  await page.locator('#retireAge').fill('67');
  await page.locator('#years').fill('15');
  await page.locator('#futureYears').fill('19');
  await page.locator('#averageBase').fill('2000');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#publicPayment')).toHaveText('€1,599.77');
  const audit = await page.evaluate(() => ({
    duplicateIds: [...document.querySelectorAll('[id]')].map(x => x.id).filter((id, i, a) => a.indexOf(id) !== i),
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
  }));
  expect(audit.duplicateIds).toEqual([]);
  expect(audit.overflow).toBe(false);
});
