const { test, expect } = require('@playwright/test');
const cases = [
  { path: '/germany-retirement-calculator/', lang: 'de', option: 'de', inputHeading: 'Ihre Altersvorsorgeplanung' },
  { path: '/france-retirement-calculator/', lang: 'fr', option: 'fr', inputHeading: 'Votre projet de retraite' },
  { path: '/canada-retirement-calculator/', lang: 'fr', option: 'fr', inputHeading: 'Votre projet de retraite' }
];
for (const item of cases) {
  test(`${item.path} uses native language dropdown and preserves calculation`, async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(`http://127.0.0.1:8000${item.path}`);
    await expect(page.locator('label[for="languageSelect"]')).toHaveText('Language');
    await expect(page.locator('#languageSelect')).toBeVisible();
    await expect(page.locator('#languageSelect')).toHaveValue('en');
    const before = (await page.locator('#netIncome').innerText()).replace(/\D/g, '');
    await page.locator('#languageSelect').selectOption(item.option);
    await expect(page.locator('html')).toHaveAttribute('lang', item.lang);
    await expect(page.locator('#languageSelect')).toHaveValue(item.option);
    await expect(page.locator('#input-title')).toContainText(item.inputHeading);
    const after = (await page.locator('#netIncome').innerText()).replace(/\D/g, '');
    expect(after).toBe(before);
    await page.locator('#languageSelect').selectOption('en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('#input-title')).toContainText('Your retirement plan');
    expect(pageErrors).toEqual([]);
  });
}
test('all three pages retain unique IDs and mobile viewport has no horizontal overflow', async ({ page }) => {
  for (const item of cases) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`http://127.0.0.1:8000${item.path}`);
    const audit = await page.evaluate(() => ({
      duplicateIds: [...document.querySelectorAll('[id]')].map(x => x.id).filter((id, i, a) => a.indexOf(id) !== i),
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
    }));
    expect(audit.duplicateIds).toEqual([]);
    expect(audit.overflow).toBe(false);
  }
});
