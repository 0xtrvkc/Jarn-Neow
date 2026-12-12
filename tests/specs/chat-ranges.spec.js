// Every question in every guided check gets an out-of-range answer (zero, negative, absurdly big, tiny, a % where none
// belongs). The chat must stay on the same question and say why, never just repeat "I need a number".
const { test, expect } = require('@playwright/test');
const { watchErrors } = require('./helpers');

const FLOWS = {
  'check a claim': ['67', '40', '1.5'],
  'i blew my account': ['1000', 'EURUSD', '0.1', '30'],
  'what lot size': ['1000', 'EURUSD', '30'],
  'prop challenge': ['45', '1.5'],
};
const BAD = ['0', '-5', '999999999999', '0.0001', '150%'];

test('out-of-range answers keep the question and say why', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one browser is enough for a logic sweep');
  test.setTimeout(240000);
  const e = watchErrors(page);
  await page.addInitScript(() => { try { localStorage.setItem('jn_anim', '0'); localStorage.setItem('jn_tour', '1'); } catch (x) {} });
  await page.goto('/#l=en');
  await page.waitForFunction(() => window.JNChat && JNChat.state() === 'full');
  const idle = () => page.waitForFunction(() => document.querySelector('#cx-typ').hidden && document.querySelectorAll('#cx-ch button').length > 0);
  const ask = async t => { await page.evaluate(a => JNChat.ask(a), t); await page.waitForTimeout(60); await idle(); };
  const where = () => page.evaluate(() => { const s = JSON.parse(localStorage.getItem('jn_chat')).s; return s.flow + '#' + s.step; });
  const problems = [];
  for (const [start, answers] of Object.entries(FLOWS)) {
    for (let k = 0; k < answers.length; k++) {
      if (/^[A-Z]/.test(answers[k])) continue;  /* a pick-one question, not a number */
      for (const v of BAD) {
        await ask('menu'); await ask(start);
        for (let i = 0; i < k; i++) await ask(answers[i]);
        const before = await where();
        await ask(v);
        const after = await where();
        const msg = await page.locator('#cx-log .cx-bot').last().innerText();
        if (before !== after || /need a number here/.test(msg)) problems.push(`${start} q${k + 1} "${v}": ${before}→${after} ${msg.slice(0, 60)}`);
      }
    }
  }
  expect(problems).toEqual([]);
  e.check();
});
