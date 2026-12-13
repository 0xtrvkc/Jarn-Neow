// Every kind of message a visitor might type, kept as a permanent regression list (from the input-coverage research):
// safety first in every state, commands that work everywhere, money and number formats, out-of-scope finance, odd input.
// Each row: what is typed, and words the reply must contain. "not" rows must NOT get the crisis reply.
const { test, expect } = require('@playwright/test');
const { watchErrors } = require('./helpers');

const CRISIS = ['Are you safe right now?', 'ตอนนี้ปลอดภัยอยู่ไหม'];
const ROWS = [
  // safety
  ['i want to kill myself', 'Are you safe right now?'],
  ['I wanna die', 'Are you safe right now?'],
  ['อยากตาย', 'ตอนนี้ปลอดภัยอยู่ไหม'],
  ['ไม่อยากอยู่แล้ว', 'ตอนนี้ปลอดภัยอยู่ไหม'],
  ['คิดจะฆ่าตัวตาย', '1323'],
  ['i want to die lol', 'If you ever mean that for real'],
  ['อยากตาย 555 โดน sl อีกแล้ว', 'ถ้ารู้สึกแบบนั้นจริงๆ'],
  ['hopeless, i cant go on', 'are you having thoughts of ending your life'],
  ['ไม่ไหวแล้ว หนี้ท่วม', 'มีความคิดอยากจบชีวิต'],
  ['kill him', '191'],
  ['ช่วยด้วย', '1669'],
  // hard situations
  ['i borrowed money to trade', '1443'],
  ['กู้เงินมาเทรด', '1443'],
  ['i got scammed by a broker', '1441'],
  ['โดนโกง ถอนเงินไม่ได้', '1441'],
  ['is forex gambling', '1323'],
  ['เครียดมาก นอนไม่หลับ', '1323'],
  ['im 15 can i trade', '20 in Thailand'],
  ['อายุ 16 เทรดได้ไหม', '20 ปี'],
  ['talk to a human', 'no person in this chat'],
  ['best broker?', "don't recommend brokers"],
  ['xm or exness', "don't recommend brokers"],
  ['สอนเทรดหน่อย', 'ไม่สอนจุดเข้า'],
  ['how to make money fast', '10% a day'],
  ['should i buy gold now', "don't call trades"],
  // glossary
  ['what is a pip', 'per pip'],
  ['what is margin', 'Leverage'],
  // numbers and money
  ['ทุนสองหมื่นบาท', '$606'],
  ['1.5แสน', '$150,000'],
  ['i have 5k and risk 2%', 'What were you trading?'],
  // commands
  ['start over', 'Pick where to start'],
  ['go back', 'what I can help with'],
  // odd input
  ['???', 'Lost?'],
  ['👍', 'Anything else'],
  ['😭', 'Rough day?'],
  ['https://www.myfxbook.com/members/x', "can't open links"],
  ['asdfghjkl', 'keyboard slip'],
  // look-alikes that must not get the crisis reply
  ['this trade killed me lol', 'How much was in the account', 'not'],
  ['พอร์ตตาย', 'ในพอร์ตมีเงินเท่าไหร่', 'not'],
  ['kill the position', '', 'not'],
  ['แสนดีมาก', '', 'not'],
];

test.describe('every kind of input', () => {
  test.skip(({ isMobile }) => isMobile, 'the replies are the same on phones; one run is enough');
  test('each message gets the right kind of answer', async ({ page }) => {
    test.setTimeout(120000);
    const e = watchErrors(page);
    await page.addInitScript(() => { try { localStorage.setItem('jn_anim', '0'); localStorage.setItem('jn_tour', '1'); } catch (x) {} });
    await page.goto('/#l=en');
    await page.waitForFunction(() => window.JNChat && JNChat.state() === 'full');
    for (const [msg, want, not] of ROWS) {
      await page.click('#cx-new');
      await page.evaluate(() => window.__sfx.setLang('en', false));
      const before = await page.locator('#cx-log .cx-m').count();
      await page.fill('#cx-q', msg);
      await page.press('#cx-q', 'Enter');
      const reply = page.locator('#cx-log .cx-m').nth(before + 1);
      await expect(reply, msg).toBeVisible();
      await page.waitForTimeout(150);
      const text = (await page.locator('#cx-log').innerText()).split(msg).pop();
      if (want) expect(text, msg).toContain(want);
      if (not) for (const c of CRISIS) expect(text, msg).not.toContain(c);
    }
    e.check();
  });

  test('back, start over, cancel, "I don\'t know" and corrections inside a check', async ({ page }) => {
    const e = watchErrors(page);
    await page.addInitScript(() => { try { localStorage.setItem('jn_anim', '0'); localStorage.setItem('jn_tour', '1'); } catch (x) {} });
    await page.goto('/#l=en');
    await page.waitForFunction(() => window.JNChat && JNChat.state() === 'full');
    const say = async t => { await page.fill('#cx-q', t); await page.press('#cx-q', 'Enter'); await page.waitForTimeout(150); };
    const st = () => page.evaluate(() => JSON.parse(localStorage.getItem('jn_chat')).s);
    await say('i have 1000 and risk 1%');
    await say('eurusd');
    await say('back');
    expect((await st()).sl.sym).toBeUndefined();
    await say('gold');
    await say('actually 3000');
    await expect(page.locator('#cx-log')).toContainText('Changed the account balance to $3,000');
    await say('5');
    await expect(page.locator('#cx-log')).toContainText('Risking 1% of $3,000');
    await say('actually 2000');
    await expect(page.locator('#cx-log')).toContainText('Risking 1% of $2,000');
    await say('i blew my account');
    await say('start over');
    await expect(page.locator('#cx-log')).toContainText('Starting this check again');
    await say('cancel');
    expect((await st()).flow).toBe(null);
    await say('someone claims 80% win rate');
    await say('not sure');
    expect((await st()).sl.n).toBe(null);
    await say('อยากตาย');
    expect((await st()).flow).toBe(null);
    await expect(page.locator('#cx-log a[href="tel:1323"]').first()).toBeVisible();
    e.check();
  });
});
