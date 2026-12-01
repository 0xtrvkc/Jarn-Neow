// Run from this folder: npm test   (see tests/README.md)
const { defineConfig, devices } = require('@playwright/test');
const PORT = 4173;
module.exports = defineConfig({
  testDir: './specs',
  timeout: 120_000,
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never', outputFolder: 'report' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'off', screenshot: 'only-on-failure' },
  webServer: { command: `node serve.js`, env: { PORT: String(PORT) }, url: `http://localhost:${PORT}/`, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'phone', use: { ...devices['iPhone 13'], browserName: 'chromium', deviceScaleFactor: 1 } },
    { name: 'phone-se', use: { browserName: 'chromium', viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true } },
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } } },
  ],
});
