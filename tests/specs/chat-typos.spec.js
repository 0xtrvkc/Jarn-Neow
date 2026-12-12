// Typo tolerance of the chat's matcher (chat.js score): misspelled questions in English and Thai still reach the
// right topic, and everyday text is not mistaken for one. Runs once (desktop): the matcher is the same on every screen.
const { test, expect } = require('@playwright/test');
const { typos, everyday } = require('./data/chat-typos');

test('misspelled questions reach the right topic; everyday text does not', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'pure text matching, the same on every screen');
  await page.goto('/#l=en');
  await page.waitForFunction(() => window.JNChat);
  const r = await page.evaluate(([typos, everyday]) => {
    /* the same rule heard() uses to answer directly instead of asking "did you mean" */
    const clear = (a, b) => a && a.sc >= 3 && (!b || a.sc - b.sc >= 2 || a.strong > b.strong || a.exact > b.exact || a.len - b.len >= 3);
    const answer = t => { const s = JNChat.score(t); return clear(s[0], s[1]) ? s[0].id : null; };
    return {
      wrong: typos.filter(([t, want]) => answer(t) !== want).map(([t, want]) => `${t} -> ${answer(t)} (want ${want})`),
      taken: everyday.filter(t => answer(t)).map(t => `${t} -> ${answer(t)}`),
    };
  }, [typos, everyday]);
  expect(r.wrong.length, 'misspelled questions answered wrongly or not at all:\n' + r.wrong.join('\n')).toBeLessThanOrEqual(Math.floor(typos.length * 0.03));
  expect(r.taken.length, 'everyday text read as a trading topic:\n' + r.taken.join('\n')).toBeLessThanOrEqual(3);
});
