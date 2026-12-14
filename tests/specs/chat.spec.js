// The chat front door (chat.js): first visit opens it, the guided checks hand numbers to the calculator,
// typed questions are understood in English and Thai, trade calls are refused, "Open app" leads to the original start-up,
// and returning visitors land where they left. Plus an accessibility scan and no sideways scrolling.
const { test, expect } = require('@playwright/test');
const { watchErrors, expectNoSideScroll, expectAccessible } = require('./helpers');

/* a first-time visitor (animations off so replies appear at once) */
async function fresh(page, lang = 'en') {
  await page.addInitScript(() => { try { localStorage.setItem('jn_anim', '0'); localStorage.setItem('jn_tour', '1'); } catch (e) {} });
  await page.goto(`/#l=${lang}`);
  await page.waitForFunction(() => window.JNChat && JNChat.state() === 'full');
}
const lastBot = page => page.locator('#cx-log .cx-bot').last();
const chip = (page, text) => page.locator('#cx-ch .cx-chip', { hasText: text }).first();
// long chip lists fold behind a "More" chip; this opens it when it is there
const moreChips = async page => { const m = page.locator('#cx-ch [data-more]'); if (await m.count()) await m.click(); };
async function say(page, text) { await page.fill('#cx-q', text); await page.press('#cx-q', 'Enter'); }

test('first visit opens the chat; the app behind it is inert', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  await expect(page.locator('#cx-panel')).toBeVisible();
  await expect(page.locator('#gate')).toBeHidden();
  await expect(lastBot(page)).toContainText('scripted guide', { ignoreCase: true }).catch(async () => {
    await expect(page.locator('#cx-log')).toContainText('not AI');
  });
  await expect(page.locator('#cx-ch .cx-chip')).toHaveCount(5);
  await expect(page.locator('#cx-ch [data-more]')).toHaveText(/More \(2\)/);
  await page.click('#cx-ch [data-more]');
  await expect(page.locator('#cx-ch .cx-chip')).toHaveCount(6);
  await expect(page.locator('#cx-ch .cx-chip').nth(4)).toBeFocused();
  expect(await page.evaluate(() => document.querySelector('main').hasAttribute('inert'))).toBe(true);
  await expectNoSideScroll(page);
  await expectAccessible(page, { include: '#chat' });
  e.check();
});

test('a too-good claim: Wilson range, then the calculator gets the numbers', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  await chip(page, 'too good').click();
  await chip(page, '67%').click();
  await chip(page, '20 trades').click();
  await chip(page, 'Wins 2×').click();
  await chip(page, 'Only payouts').click();
  await expect(page.locator('#cx-log')).toContainText('could really be anywhere from 45% to');
  await expect(page.locator('#cx-log figure')).toHaveCount(1);
  await chip(page, 'Simulate the claim').click();
  await expect.poll(() => page.evaluate(() => JNChat.state())).toMatch(/bar|side/);
  const st = await page.evaluate(() => __sfx.PLAY.state());
  expect([st.wr, st.rr, st.n]).toEqual([67, 2, 20]);
  expect(await page.evaluate(() => __sfx.PLAY.ot().on)).toBe(true);   // someone else's strategy checks are on
  await expect(page.locator('#play')).toBeVisible();
  e.check();
});

test('a blown account in Thai: risk per trade from lot, stop and balance', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page, 'th');
  await say(page, 'พอร์ตแตก ทำไม');
  await say(page, '1000');
  await chip(page, 'XAUUSD').click();
  await chip(page, '0.5').click();
  await chip(page, '$5').click();
  await chip(page, 'ไม่ เทรดทีละไม้').click();
  await chip(page, 'เร็ว').click();
  await expect(page.locator('#cx-log')).toContainText('25% ของพอร์ตต่อไม้');
  await expect(page.locator('#cx-log')).toContainText('แต่เพราะขนาดไม้');
  await chip(page, 'ลองความเสี่ยงนี้ในเครื่องคำนวณ').click();
  await expect.poll(() => page.evaluate(() => __sfx.PLAY.state().risk)).toBe(25);
  e.check();
});

test('a blown account at a small size gets the right verdict: no edge, broken plan, or adding', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  const run = async (add, how) => {
    await say(page, 'menu');
    await chip(page, 'I blew my account').click();
    await chip(page, '$1,000').click();
    await chip(page, 'EURUSD').click();
    await chip(page, '0.01').click();
    await chip(page, '50 pips').click();
    await chip(page, add).click();
    await chip(page, how).click();
    await expect(page.locator('#cx-log')).toContainText('0.5% of the account per trade');
  };
  await run('No, one trade at a time', 'Slowly');
  await expect(lastBot(page)).toContainText('no edge');
  await expect(page.locator('#cx-log')).not.toContainText('It was the size');
  await expect(chip(page, 'Do I have an edge?')).toBeVisible();
  await run('No, one trade at a time', 'Fast');
  await expect(lastBot(page)).toContainText('a stop moved or removed');
  await run('Yes, I added more', 'Fast');
  await expect(lastBot(page)).toContainText('Adding to losers was');
  await expect(page.locator('#cx-log')).not.toContainText('It was the size');
  e.check();
});

test('a prop check never gets stuck on a number: out of range says why, 50 asks % or $', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  await chip(page, 'prop challenge').click();
  await say(page, '500');
  await expect(lastBot(page)).toContainText('500 is outside what I can check here');
  await say(page, '45');
  await chip(page, '1:1.5').click();
  await say(page, '50');
  await expect(lastBot(page)).toContainText('50% of the whole account on one trade, or $50 per trade?');
  await say(page, 'i said 50');
  await expect(lastBot(page)).toContainText('or $50 per trade?');
  await chip(page, '50% of the account').click();
  await expect(page.locator('#cx-log')).toContainText('one or two losses break');
  /* money instead of a share: the account size turns it into a share */
  await say(page, 'menu');
  await chip(page, 'prop challenge').click();
  await say(page, '45');
  await chip(page, '1:1.5').click();
  await say(page, '$50');
  await expect(lastBot(page)).toContainText('How big is the challenge account?');
  await chip(page, '$10,000').click();
  await expect(page.locator('#cx-log .cx-bot').last()).toContainText('Smaller risk passes more often');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('jn_chat')).s.flow)).toBe(null);
  e.check();
});

test('New chat starts over mid-check, the old chat can be brought back, and a reload keeps the new one', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  await chip(page, 'too good').click();
  await chip(page, '67%').click();
  await expect(page.locator('#cx-new')).toHaveAttribute('aria-label', 'New chat');
  await page.click('#cx-new');
  await expect(page.locator('#cx-log .cx-me')).toHaveCount(0);
  await expect(chip(page, 'Bring back the old chat')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('jn_chat')).s.flow)).toBe(null);
  await chip(page, 'Bring back the old chat').click();
  await expect(page.locator('#cx-log .cx-me')).toHaveCount(2);
  await expect(chip(page, '20 trades')).toBeVisible();
  await page.click('#cx-new');
  await expect(chip(page, 'Bring back the old chat')).toBeVisible();
  await page.reload();
  await page.waitForFunction(() => window.JNChat && JNChat.state() === 'full');
  await expect(page.locator('#cx-log .cx-me')).toHaveCount(0);
  await expect(page.locator('#cx-ch .cx-chip', { hasText: 'Bring back' })).toHaveCount(0);
  await expect(page.locator('#cx-ch .cx-chip')).toHaveCount(5);
  await expect(page.locator('#cx-ch [data-more]')).toHaveText(/More \(2\)/);
  await page.evaluate(() => window.__sfx.setLang('th', false));
  await expect(page.locator('#cx-new')).toHaveAttribute('aria-label', 'เริ่มแชตใหม่');
  await expectNoSideScroll(page);
  e.check();
});

test('small talk gets a short friendly answer, and inside a check the question comes back', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  await say(page, 'good morning how r u to day?');
  await expect(lastBot(page)).toContainText('Good morning! Doing well');
  await expect(page.locator('#cx-ch .cx-chip')).toHaveCount(5);
  await expect(page.locator('#cx-ch [data-more]')).toHaveText(/More \(2\)/);
  await say(page, 'are you a bot?');
  await expect(lastBot(page)).toContainText('not AI and not a person');
  await say(page, 'you are useless');
  await moreChips(page);
  await expect(chip(page, 'maker')).toBeVisible();
  await say(page, 'hi i blew my account');
  await expect(lastBot(page)).toContainText('How much was in the account');
  await say(page, 'lol');
  await expect(lastBot(page)).toContainText('Back to the check');
  await expect(lastBot(page)).toContainText('How much was in the account');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('jn_chat')).s.flow)).toBe('f:blow');
  await say(page, 'กินข้าวยัง');
  await expect(lastBot(page)).toContainText('กลับมาที่คำถาม');
  await say(page, 'ฝันดีครับ');
  await expect(page.locator('#cx-log .cx-bot').nth(-2)).toContainText('ฝันดี ปิดกราฟ');
  await say(page, 'ok thanks bye');
  await expect(page.locator('#cx-log')).toContainText('Take care');
  e.check();
});

test('the reply follows the language typed: mixed Thai and English is Thai', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page, 'en');
  await say(page, 'position ของฉันติดลบ จะแก้อย่างไรดี');
  await expect(page.locator('html')).toHaveAttribute('data-lang', 'th');
  await expect(lastBot(page)).toHaveAttribute('lang', 'th');
  await expect(lastBot(page)).toContainText('ข้าบอกไม่ได้ว่าไม้ที่เปิดอยู่ควรทำยังไง');   // a trade in loss: no call, the risk question instead
  await say(page, 'I got liquidated but I am disciplined');
  await expect(page.locator('html')).toHaveAttribute('data-lang', 'en');
  await expect(lastBot(page)).toHaveAttribute('lang', 'en');
  e.check();
});

test('the language buttons rewrite what the shaman already said, and keep what the visitor typed', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  const first = page.locator('#cx-log .cx-bot').first();
  await expect(first).toContainText('scripted guide');
  await say(page, 'losing trade');
  await expect(lastBot(page)).toContainText('open trade');
  await expect(chip(page, 'How much could this trade cost me?')).toBeVisible();
  await page.click('#chat [data-cl=th]');
  await expect(first).toContainText('ไกด์ตามสคริปต์');
  await expect(first).toHaveAttribute('lang', 'th');
  await expect(lastBot(page)).toContainText('ไม้ที่เปิดอยู่');
  await expect(chip(page, 'ไม้นี้เสียได้สูงสุดเท่าไร?')).toBeVisible();
  await expect(page.locator('#cx-log .cx-me').first()).toHaveText('losing trade');
  await chip(page, 'Martingale').click();
  await page.click('#chat [data-cl=en]');
  await expect(first).toContainText('scripted guide');
  await expect(page.locator('#cx-log .cx-me').last()).toHaveText('Martingale and grid');
  /* a reload keeps both languages */
  await page.reload();
  await page.waitForFunction(() => window.JNChat);
  await page.evaluate(() => JNChat.open());
  await page.click('#chat [data-cl=th]');
  await expect(page.locator('#cx-log .cx-bot').first()).toContainText('ไกด์ตามสคริปต์');
  e.check();
});

test('typed questions: topics, numbers in one message, trade calls refused, honest fallback', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  await say(page, 'what is r:r');
  await expect(lastBot(page)).toContainText('Break-even win rate');
  await say(page, 'should I buy gold now?');
  await expect(lastBot(page)).toContainText("I don't call trades");
  await say(page, 'someone has 80% win rate over 15 trades, legit?');
  await expect(lastBot(page)).toContainText('wins next to their losses');   // win rate and trades were read from the message
  await say(page, 'ทองจะขึ้นไหม');                                         // a trade call inside a check is still refused; Thai typing switches to Thai
  await expect(lastBot(page)).toContainText('ข้าไม่บอกจังหวะเทรด');
  await expect(page.locator('html')).toHaveAttribute('data-lang', 'th');
  await say(page, '1000 0.1 50');                                          // numbers alone keep the language
  await expect(page.locator('html')).toHaveAttribute('data-lang', 'th');
  await say(page, 'menu please');                                          // English words switch back to English
  await expect(page.locator('html')).toHaveAttribute('data-lang', 'en');
  await say(page, 'qwzx plorp');
  await expect(page.locator('#cx-log')).toContainText("didn't catch that");
  await say(page, 'zzzz vvvv');
  await expect(page.locator('#cx-ch')).toContainText('Send this question to the maker');
  e.check();
});

test('Open app leads to the original start-up questions; the next visit opens the app', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  await page.click('#cx-app');
  await expect(page.locator('#gate')).toBeVisible();
  expect(await page.evaluate(() => JNChat.state())).toBe('off');
  await page.reload();
  await expect(page.locator('#gate')).toBeVisible();
  expect(await page.evaluate(() => !window.JNChat || JNChat.state() === 'off')).toBe(true);
  e.check();
});

test('after a hand-off the next visit lands on the calculator with the chat folded', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  await moreChips(page);
  await chip(page, 'calculator').click();
  await expect.poll(() => page.evaluate(() => JNChat.state())).toMatch(/bar|side/);
  await page.reload();
  await page.waitForFunction(() => window.JNChat);
  expect(await page.evaluate(() => JNChat.state())).toBe('bar');
  await expect(page.locator('#gate')).toBeHidden();
  await page.click('#cx-bar');
  await expect.poll(() => page.evaluate(() => JNChat.state())).toMatch(/full|side/);
  await expectNoSideScroll(page);
  e.check();
});

test('returning visitors who finished the start-up can open the chat from the footer', async ({ page }) => {
  const e = watchErrors(page);
  await page.addInitScript(() => { try { localStorage.setItem('jn_gate', JSON.stringify({ has: 'yes', own: 'yes', bt: 'yes', ft: 'yes' })); localStorage.setItem('jn_tour', '1'); localStorage.setItem('jn_anim', '0'); } catch (x) {} });
  await page.goto('/#l=en');
  await expect(page.locator('#gate')).toBeHidden();
  await page.locator('#chat-open').evaluate(b => b.click());
  await page.waitForFunction(() => window.JNChat && /full|side/.test(JNChat.state()));
  await expect(page.locator('#cx-log')).toContainText('not AI');
  await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate(() => JNChat.state())).toBe('bar');
  e.check();
});
