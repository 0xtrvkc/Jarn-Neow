// The Forex Survival Map page (map.html): read view at every screen size, poster view, print.
const { test, expect } = require('@playwright/test');
const { watchErrors, expectNoSideScroll, expectAccessible } = require('./helpers');

for (const lang of ['en', 'th']) {
  test(`map read view ${lang}`, async ({ page }) => {
    // reduced motion shows every animation on its finished frame, so the scan sees what readers end up reading
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const e = watchErrors(page);
    await page.goto(`/map.html?lang=${lang}`);
    await expect(page.locator('#read header')).toBeVisible();
    await page.click('#b-all');
    await expect(page.locator('#read details[open]')).toHaveCount(4);
    await page.waitForTimeout(1200);
    await expectNoSideScroll(page);
    const clipped = await page.evaluate(() => [...document.querySelectorAll('#read .rs,#read .l,#read .tile,#read .ill li,#read .r,#read h1')]
      .filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.className || x.tagName));
    expect(clipped, 'boxes whose content is cut off').toEqual([]);
    await expectAccessible(page);
    e.check();
  });

  test(`map poster view and print ${lang}`, async ({ page }) => {
    const e = watchErrors(page);
    await page.goto(`/map.html?lang=${lang}&view=poster`);
    await expect(page.locator('#pg header')).toBeVisible();
    await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#pg')).toBeVisible();
    await expect(page.locator('#bar')).toBeHidden();
    e.check();
  });
}

test('map read view prints the poster', async ({ page }) => {
  await page.goto('/map.html?lang=en');
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#pg header')).toBeVisible();
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  await page.emulateMedia({ media: 'screen' });
  await expect(page.locator('#read header')).toBeVisible();
});
