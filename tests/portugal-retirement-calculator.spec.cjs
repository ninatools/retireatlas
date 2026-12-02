const { test, expect } = require('@playwright/test');

test('Portugal calculator estimates a 21-year P2 pension using the 2026 IAS bands', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:8000/portugal-retirement-calculator/');
  await expect(page.locator('#languageSelect')).toHaveValue('en');
  await page.locator('#age').fill('48');
  await page.locator('#retireAge').fill('67');
  await page.locator('#years').fill('21');
  await page.locator('#pre2002').fill('0');
  await page.locator('#salary').fill('1500');
  await page.locator('#futureYears').fill('0');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#basePension')).toContainText('710.48');
  const before = await page.locator('#basePension').innerText();
  await page.locator('#languageSelect').selectOption('pt');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT');
  await expect(page.locator('h1')).toHaveText('Calculadora de Reforma de Portugal');
  await expect(page.locator('#languageSelect')).toHaveValue('pt');
  await expect(page.locator('#basePension')).not.toBeEmpty();
  await expect(page.locator('#age')).toHaveValue('48');
  await page.locator('#languageSelect').selectOption('en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveText('Portugal Retirement Calculator');
  expect(await page.locator('#basePension').innerText()).toBe(before);
  expect(errors).toEqual([]);
});

test('Portugal calculator has unique IDs and no mobile horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:8000/portugal-retirement-calculator/');
  const audit = await page.evaluate(() => ({
    duplicateIds: [...document.querySelectorAll('[id]')].map(x => x.id).filter((id, i, a) => a.indexOf(id) !== i),
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
  }));
  expect(audit.duplicateIds).toEqual([]);
  expect(audit.overflow).toBe(false);
});
