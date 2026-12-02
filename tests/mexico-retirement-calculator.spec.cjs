const { test, expect } = require('@playwright/test');

test('Mexico calculator screens Ley 73 and Ley 97 registration dates', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:8000/mexico-retirement-calculator/');
  await page.locator('#firstYear').fill('1990');
  await page.locator('#weeks').fill('499');
  await page.locator('#retireAge').selectOption('60');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#ley73')).toHaveText('Not eligible');
  await page.locator('#weeks').fill('500');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#ley73')).toHaveText('Not calculated');
  await expect(page.locator('#ley73Status')).toContainText('Eligibility screening passed');
  await page.locator('#firstYear').fill('1998');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#ley73')).toHaveText('Not applicable');
  expect(errors).toEqual([]);
});

test('Mexico calculator projects AFORE balance with zero years and validates 2026 rates', async ({ page }) => {
  await page.goto('http://127.0.0.1:8000/mexico-retirement-calculator/');
  await page.locator('#years').fill('0');
  await page.locator('#balance').fill('100000');
  await page.locator('#voluntary').fill('0');
  await page.locator('#return').selectOption('0');
  await page.getByRole('button', { name: 'Calculate my estimate' }).click();
  await expect(page.locator('#futureBalance')).toContainText('100,000');
  await expect(page.locator('#employerRate')).toHaveText('6.026%');
  await expect(page.locator('#fee')).toHaveText('0.540%');
  await expect(page.locator('#futureWeeks')).toHaveText('900');
});

test('Mexico calculator applies selected employer CEAV bands', async ({ page }) => {
  await page.goto('http://127.0.0.1:8000/mexico-retirement-calculator/');
  const expected = ['3.150%','3.676%','4.851%','5.556%','6.026%','6.361%','6.613%','7.513%'];
  for (let i=0;i<expected.length;i++) {
    await page.locator('#salaryBand').selectOption(String(i));
    await page.getByRole('button', { name: 'Calculate my estimate' }).click();
    await expect(page.locator('#employerRate')).toHaveText(expected[i]);
  }
});

test('Mexico calculator has unique IDs and no mobile horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:8000/mexico-retirement-calculator/');
  const audit = await page.evaluate(() => ({
    duplicateIds: [...document.querySelectorAll('[id]')].map(x => x.id).filter((id, i, a) => a.indexOf(id) !== i),
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
  }));
  expect(audit.duplicateIds).toEqual([]);
  expect(audit.overflow).toBe(false);
});
