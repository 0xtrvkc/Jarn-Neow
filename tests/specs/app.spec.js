// The main page after the start-up questions: Beginner results and Expert dashboard, in both languages.
const { test, expect } = require('@playwright/test');
const { watchErrors, seed, expectNoSideScroll, expectAccessible } = require('./helpers');

const NUMS = 'w=45&r=1.5&k=1&n=200';

for (const lang of ['en', 'th']) {
  test.describe(`app ${lang}`, () => {
    test('beginner results with my own numbers', async ({ page }) => {
      const e = watchErrors(page);
      await seed(page);
      await page.goto(`/#${NUMS}&l=${lang}`);
      await expect(page.locator('#play')).toBeVisible();
      await expect(page.locator('#gate')).toBeHidden();
      await expect(page.locator('html')).toHaveAttribute('data-lang', lang);
      await page.waitForTimeout(600);
      await expectNoSideScroll(page);
      await expectAccessible(page);
      e.check();
    });

    test('beginner results with no strategy yet (example numbers)', async ({ page }) => {
      const e = watchErrors(page);
      await seed(page, { gate: { has: 'no' } });
      await page.goto(`/#l=${lang}`);
      await expect(page.locator('#play')).toBeVisible();
      await page.waitForTimeout(600);
      await expectNoSideScroll(page);
      await expectAccessible(page);
      e.check();
    });

    test('expert dashboard and gold lab', async ({ page }) => {
      const e = watchErrors(page);
      await seed(page);
      await page.goto(`/#${NUMS}&m=desk&l=${lang}`);
      await expect(page.locator('html')).toHaveAttribute('data-mode', 'desk');
      await expect(page.locator('#d-main .card').nth(1)).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(800);
      await expectNoSideScroll(page);
      await expectAccessible(page);
      await page.click('#dt-lab');
      await expect(page.locator('#lab')).toBeVisible();
      await page.waitForTimeout(1500);
      await expectNoSideScroll(page);
      await expectAccessible(page, { include: '#lab' });
      e.check();
    });

    test('the map links open the map in the same language', async ({ page }) => {
      await seed(page);
      await page.goto(`/#${NUMS}&l=${lang}`);
      const link = page.locator('footer [data-map]');
      await link.scrollIntoViewIfNeeded();
      await link.click();
      await expect(page).toHaveURL(new RegExp(`map\\.html\\?lang=${lang}`));
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
    });
  });
}
