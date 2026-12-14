// The landing page (landing.html): animations always loop, Pause stops them, both languages, links carry the language.
const { test, expect } = require('@playwright/test');
const { watchErrors, expectNoSideScroll, expectAccessible } = require('./helpers');

for (const lang of ['en', 'th']) {
  test(`landing ${lang}`, async ({ page }) => {
    // reduced motion is on, and the page must animate anyway
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const e = watchErrors(page);
    await page.goto(`/landing.html?lang=${lang}`);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('h1')).toBeVisible();

    // the hero chart keeps drawing while it's on screen: its caption moves on
    await page.locator('#fan').scrollIntoViewIfNeeded();
    const cap = page.locator('#fan-alive');
    const first = await cap.textContent();
    await expect.poll(() => cap.textContent(), { timeout: 4000 }).not.toBe(first);
    expect(await page.locator('.marq .track').evaluate(el => getComputedStyle(el).animationName)).toBe('marq');

    // Pause freezes it, Play starts it again
    await page.click('#pause');
    await expect(page.locator('#pause')).toHaveAttribute('aria-pressed', 'true');
    expect(await page.locator('.marq .track').evaluate(el => getComputedStyle(el).animationPlayState)).toBe('paused');
    const held = await cap.textContent();
    await page.waitForTimeout(700);
    expect(await cap.textContent()).toBe(held);
    await page.click('#pause');
    await expect(page.locator('#pause')).toHaveAttribute('aria-pressed', 'false');

    // links open the app and the map in this language
    await expect(page.locator('.hero a[data-app]')).toHaveAttribute('href', `./#l=${lang}`);
    await expect(page.locator('.hero a[data-map]')).toHaveAttribute('href', `map.html?lang=${lang}`);
    await expect(page.locator('.mode.desk a[data-app]')).toHaveAttribute('href', `./#l=${lang}&m=desk`);

    await expectNoSideScroll(page);
    // scan the settled page: every section shown, every animation on its resting frame
    await page.evaluate(() => document.querySelectorAll('.rv').forEach(x => x.classList.add('in')));
    await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
    await expectAccessible(page);
    e.check();
  });
}

test('landing language switch is remembered for the app', async ({ page }) => {
  await page.goto('/landing.html?lang=en');
  await page.click('[data-setlang=th]');
  await expect(page.locator('html')).toHaveAttribute('lang', 'th');
  await expect(page.locator('h1')).toContainText('จะรอดไหม');
  expect(await page.evaluate(() => localStorage.getItem('sfx_lang'))).toBe('th');
  await expect(page.locator('.hero a[data-app]')).toHaveAttribute('href', './#l=th');
});

test('front door: a first visit to the bare address opens the chat, not the landing page', async ({ page }) => {
  await page.goto('/');
  await expect(page).not.toHaveURL(/landing/);
  await expect(page.locator('#chat')).toHaveAttribute('data-st', 'full');
});

test('front door: shared links and returning visitors go straight to the app', async ({ page }) => {
  await page.goto('/#l=th');
  await expect(page).not.toHaveURL(/landing/);
  const p2 = await page.context().newPage();
  await p2.addInitScript(() => { try { localStorage.setItem('jn_tour', '1'); } catch (e) {} });
  await p2.goto('/');
  await expect(p2).not.toHaveURL(/landing/);
});

test('the app footer links to the landing page in the current language', async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem('jn_gate', JSON.stringify({ has: 'yes', own: 'yes', bt: 'yes', ft: 'yes' })); localStorage.setItem('jn_tour', '1'); } catch (e) {} });
  await page.goto('/#l=th');
  const a = page.locator('a[data-landing]');
  await expect(a).toHaveText('จารย์เหนียวทำอะไรได้บ้าง');
  await a.evaluate(el => el.click());
  await expect(page).toHaveURL(/landing\.html\?lang=th$/);
});

test('front door: a returning visitor who left on the calculator still opens in the chat; a reload stays put', async ({ page }) => {
  await page.addInitScript(() => { try { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('jn_home', 'app'); localStorage.setItem('jn_app_seen', '1'); localStorage.setItem('jn_tour', '1'); } } catch (e) {} });
  await page.goto('/');
  await page.waitForFunction(() => window.JNChat);
  expect(await page.evaluate(() => JNChat.state())).toBe('full');
  await page.evaluate(() => localStorage.setItem('jn_home', 'app'));
  await page.reload();
  await page.waitForFunction(() => window.JNChat);
  expect(await page.evaluate(() => JNChat.state())).toBe('off');
  await page.goto('/#app');
  await page.waitForFunction(() => window.JNChat);
  expect(await page.evaluate(() => JNChat.state())).toBe('off');
});
