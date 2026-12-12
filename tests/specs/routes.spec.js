// Every start-up route, answered like a beginner, clicked through every lesson to the results.
// (jn_home=app skips the chat front door: these tests are about the start-up questions.)
// Checks: no errors, every lesson screen fits without scrolling (phones), the route ends on the results page.
const { test, expect } = require('@playwright/test');
const { watchErrors } = require('./helpers');

const ROUTES = { 'no strategy': ['no'], 'someone else\'s': ['yes', 'no', 'yes', 'yes'], 'not backtested': ['yes', 'yes', 'no', 'no'],
  'not forward tested': ['yes', 'yes', 'yes', 'no'], 'all yes': ['yes', 'yes', 'yes', 'yes'] };
const QS = ['has', 'own', 'bt', 'ft'];

for (const lang of ['en', 'th']) for (const [name, ans] of Object.entries(ROUTES)) {
  test(`route ${lang}: ${name}`, async ({ page }, info) => {
    test.skip(info.project.name === 'phone', 'phone-se covers the tighter phone screen');
    const e = watchErrors(page);
    await page.addInitScript(() => { try { localStorage.setItem('jn_tour', '1'); localStorage.setItem('jn_anim', '0'); localStorage.setItem('jn_home', 'app'); } catch (x) {} });
    await page.goto(`/#l=${lang}`);
    await expect(page.locator('#gate')).toBeVisible();
    for (const k of ['help', 'go']) {
      const b = page.locator(`#gate-intro [data-ro=${k}]`);
      if (await b.isVisible()) await b.click();
    }
    for (let i = 0; i < ans.length; i++) await page.click(`#gate-qs [data-q=${QS[i]}] [data-a=${ans[i]}]`);
    const tooTall = [];
    for (let n = 0; n < 400; n++) {
      const st = await page.evaluate(() => {
        const G = document.getElementById('gate'), g = document.getElementById('gate-go'), sk = document.getElementById('il-skip');
        return { hid: G.hidden, stories: G.classList.contains('stories'), ov: G.scrollHeight - G.clientHeight,
          kick: (document.querySelector('#gate-sq .gkick') || {}).textContent || '', busy: !!(sk && !sk.hidden), dis: g.disabled };
      });
      if (st.hid) break;
      if (st.busy) { await page.click('#il-skip').catch(() => {}); continue; }
      if (st.stories && st.ov > 2) tooTall.push(`${st.kick}: ${st.ov}px`);
      if (st.dis) { const nx = page.locator('#fc2 .fcn.nx'); if (await nx.count()) { await nx.first().click(); continue; } throw new Error('stuck on a disabled Continue'); }
      await page.click('#gate-go');
      await page.waitForTimeout(st.stories ? 350 : 200);
    }
    await expect(page.locator('#gate')).toBeHidden();
    await expect(page.locator('#play')).toBeVisible();
    if (info.project.name !== 'desktop') expect([...new Set(tooTall)], 'lesson screens that need scrolling').toEqual([]);
    e.check();
  });
}
