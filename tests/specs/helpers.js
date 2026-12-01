const { expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

/** Collect page errors and console errors; call check() at the end of a test. */
function watchErrors(page) {
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  return { errs, check: () => expect(errs, 'no JavaScript errors').toEqual([]) };
}

/** Start the app past the start-up questions and the tour, in a known state. */
async function seed(page, { gate = { has: 'yes', own: 'yes', bt: 'yes', ft: 'yes' }, anim = '0', extra = {} } = {}) {
  await page.addInitScript(([gate, anim, extra]) => {
    try {
      if (gate) localStorage.setItem('jn_gate', JSON.stringify(gate));
      localStorage.setItem('jn_tour', '1');
      localStorage.setItem('jn_anim', anim);
      for (const k in extra) localStorage.setItem(k, extra[k]);
    } catch (e) {}
  }, [gate, anim, extra]);
}

/** Nothing on the page may be wider than the screen. */
async function expectNoSideScroll(page) {
  const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(d, 'page scrolls sideways by ' + d + 'px').toBeLessThanOrEqual(0);
}

/** WCAG 2.1 A/AA scan. Fails on any violation; the message lists what and where. */
async function expectAccessible(page, { include, exclude = [], disable = [] } = {}) {
  let b = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);
  if (include) b = b.include(include);
  for (const e of exclude) b = b.exclude(e);
  if (disable.length) b = b.disableRules(disable);
  const r = await b.analyze();
  const msg = r.violations.map(v => `${v.id} (${v.impact}, ${v.nodes.length}): ${v.help}\n` +
    v.nodes.slice(0, 12).map(n => '    ' + n.target.join(' ') + ' :: ' + (n.failureSummary || '').split('\n').slice(1, 2).join('').trim().slice(0, 140)).join('\n')).join('\n');
  expect(r.violations.length, 'accessibility problems:\n' + msg).toBe(0);
}

module.exports = { watchErrors, seed, expectNoSideScroll, expectAccessible };
