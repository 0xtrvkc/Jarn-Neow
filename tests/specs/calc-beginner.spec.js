// The calculator explains itself to a beginner: plain labels with the trading term in brackets,
// a hint under every input worked out from the current numbers, chances as "out of 100",
// a "filled in from your chat" banner after a hand-off, and a short guide the visitor can start.
const { test, expect } = require('@playwright/test');
const { watchErrors, expectAccessible } = require('./helpers');

async function fresh(page, lang = 'en') {
  await page.addInitScript(() => { try { localStorage.setItem('jn_anim', '0'); localStorage.setItem('jn_tour', '1'); } catch (e) {} });
  await page.goto(`/#l=${lang}`);
  await page.waitForFunction(() => window.JNChat && JNChat.state() === 'full');
}
const chip = (page, text) => page.locator('#cx-ch .cx-chip', { hasText: text }).first();
async function claimToCalc(page) {
  await chip(page, 'too good').click();
  await chip(page, '67%').click();
  await chip(page, '20 trades').click();
  await chip(page, 'Wins 2×').click();
  await chip(page, 'Only payouts').click();
  await chip(page, 'Simulate the claim').click();
  await expect.poll(() => page.evaluate(() => JNChat.state())).toMatch(/bar|side/);
}

test('plain labels and live hints that follow the numbers', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  await claimToCalc(page);
  await expect(page.locator('label[for=n_wr]')).toHaveText('How often you win (win rate)');
  await expect(page.locator('label[for=n_risk]')).toHaveText('Risk per trade (% of your account)');
  await expect(page.locator('#fh_wr')).toContainText('6.7 wins and 3.3 losses in every 10 trades');
  await expect(page.locator('#fh_rr')).toContainText('RR 1:2');
  await expect(page.locator('#fh_rr')).toContainText('break even if you win 33%');
  await expect(page.locator('#fh_risk')).toContainText('lose 100 of every 10,000');
  await expect(page.locator('#fh_n')).toContainText('20 trades is very few');
  // a riskier size updates the hint and adds a calm warning
  await page.fill('#n_risk', '8');
  await expect(page.locator('#fh_risk')).toContainText('lose 800 of every 10,000');
  await expect(page.locator('#fh_risk .fwarn')).toBeVisible();
  // the blow-up tile counts out of 100 and says what "blown" means; no "1 in 20"
  await expect(page.locator('#v-body .tiles')).toContainText('/ 100');
  await expect(page.locator('#v-body .tiles')).toContainText('fall to half');
  await expect(page.locator('#v-body .tiles')).not.toContainText('1 in 20');
  e.check();
});

test('the hand-off banner says what came from the chat and what was a guess', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  await claimToCalc(page);
  const ho = page.locator('#handoff');
  await expect(ho).toBeVisible();
  await expect(ho).toContainText('Filled in from your chat');
  await expect(ho).toContainText('Win rate 67%');
  await expect(ho.locator('li.guess')).toContainText('Risk 1% a trade');
  await expect(page.locator('#fh_wr .ftag')).toHaveText('from your chat');
  await expect(page.locator('#fh_risk .ftag.guess')).toBeVisible();
  // changing the guessed value turns it into the visitor's own
  await page.fill('#n_risk', '2');
  await expect(page.locator('#fh_risk .ftag.guess')).toHaveCount(0);
  await expect(page.locator('#fh_risk .ftag')).toHaveText('from your chat');
  // Thai follows the language button
  await page.locator('.langseg button[data-lang=th]').first().click();
  await expect(ho).toContainText('ใส่ตัวเลขจากแชทให้แล้ว');
  await expect(page.locator('label[for=n_rr]')).toHaveText('ไม้ที่ชนะได้กี่เท่าของที่เสี่ยง (RR)');
  await page.locator('.langseg button[data-lang=en]').first().click();
  await expectAccessible(page, { include: '#handoff' });
  // close hides it
  await ho.locator('[data-ho=x]').click();
  await expect(ho).toBeHidden();
  e.check();
});

test('"Show me around" runs a 3-step guide and ends cleanly', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  await claimToCalc(page);
  await page.locator('#handoff [data-ho=tour]').click();
  await expect(page.locator('#tour')).toBeVisible();
  await expect(page.locator('#tour-k')).toHaveText('Quick tour · 1 of 3');
  for (let i = 0; i < 3; i++) await page.locator('#tour-next').click();
  await expect(page.locator('#tour-next')).toHaveText('Got it');
  await page.locator('#tour-next').click();
  await expect(page.locator('#tour')).toBeHidden();
  e.check();
});

test('the ? buttons have a tap area of at least 44px', async ({ page }) => {
  await fresh(page);
  await claimToCalc(page);
  const r = await page.locator('#inputs .help').first().evaluate(b => {
    const r = b.getBoundingClientRect(), a = getComputedStyle(b, '::after');
    return { w: r.width - parseFloat(a.left) - parseFloat(a.right), h: r.height - parseFloat(a.top) - parseFloat(a.bottom) };
  });
  expect(r.w).toBeGreaterThanOrEqual(44);
  expect(r.h).toBeGreaterThanOrEqual(44);
});
