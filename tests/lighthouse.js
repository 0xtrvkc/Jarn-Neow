// Lighthouse scores for the app and the map, phone and desktop.
// Usage: npm run lighthouse            (reports saved in tests/lighthouse-reports/)
//        MIN=90 npm run lighthouse     (exit with an error if any score is below 90)
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const { chromium } = require('@playwright/test');

const PORT = 4174, BASE = `http://localhost:${PORT}`;
const PAGES = { app: '/#l=en', map: '/map.html', landing: '/landing.html' };
const OUT = path.join(__dirname, 'lighthouse-reports');
const MIN = +process.env.MIN || 0;

(async () => {
  const { default: lighthouse } = await import('lighthouse');
  const chromeLauncher = await import('chrome-launcher');
  fs.mkdirSync(OUT, { recursive: true });
  const srv = spawn(process.execPath, [path.join(__dirname, 'serve.js')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 600));
  const chrome = await chromeLauncher.launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] });
  const rows = []; let low = false;
  try {
    for (const [name, url] of Object.entries(PAGES)) for (const ff of ['mobile', 'desktop']) {
      const cfg = ff === 'desktop' ? (await import('lighthouse/core/config/desktop-config.js')).default : undefined;
      const r = await lighthouse(BASE + url, { port: chrome.port, output: 'html', logLevel: 'error' }, cfg);
      fs.writeFileSync(path.join(OUT, `${name}-${ff}.html`), r.report);
      const c = r.lhr.categories, s = k => Math.round(c[k].score * 100);
      const row = { page: name, device: ff, performance: s('performance'), accessibility: s('accessibility'), 'best-practices': s('best-practices'), seo: s('seo') };
      if (MIN && Object.values(row).some(v => typeof v === 'number' && v < MIN)) low = true;
      rows.push(row);
      const fails = Object.values(r.lhr.audits).filter(a => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'manual' && a.scoreDisplayMode !== 'notApplicable');
      console.log(`\n${name} (${ff}): ` + fails.map(a => `${a.id}${a.displayValue ? ' [' + a.displayValue + ']' : ''}`).join(', '));
    }
  } finally { await chrome.kill(); srv.kill(); }
  console.log(''); console.table(rows);
  if (low) { console.error(`Some scores are below ${MIN}.`); process.exit(1); }
})();
