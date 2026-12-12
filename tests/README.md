# Tests

Browser tests for Jarn Neow and the Forex Survival Map (`map.html`). They live here so the site itself stays one HTML page with no build step; nothing in this folder is deployed (see `.vercelignore`).

```bash
cd tests
npm install
npx playwright install chromium   # once
npm test                          # everything, on a phone, a small phone (375×667) and desktop
npm run test:phone                # only the small phone
npm run lighthouse                # speed, accessibility, best practice and SEO scores
```

## What is checked

| File | What it proves |
|---|---|
| `specs/routes.spec.js` | Every start-up route (no strategy, someone else's, not backtested, not forward tested, all yes) in English and Thai, clicked through every lesson to the results. No JavaScript errors, and on phones no lesson screen needs scrolling. |
| `specs/chat.spec.js` | The chat front door: first visit, the guided checks handing numbers to the calculator (English and Thai), typed questions, refused trade calls, the honest fallback, "Open app", returning visitors, an axe scan of the chat. |
| `specs/app.spec.js` | Beginner results (own numbers and example numbers), the Expert dashboard and the Gold Lab: no errors, no sideways scrolling, and a WCAG 2.1 AA scan with axe-core. The map links open the map in the same language. |
| `specs/map.spec.js` | The map's read view at each screen size with every step opened: nothing cut off, no sideways scrolling, axe scan. The poster view and printing (always the A0 poster). |
| `lighthouse.js` | Lighthouse for the app and the map, phone and desktop. Reports go to `lighthouse-reports/`. `MIN=90 npm run lighthouse` fails if any score is lower. |

`serve.js` is a small static server for the repo root that gzips text files like the live host, so speed numbers are realistic. GitHub Actions runs all of this on every push to `main` and on pull requests (`.github/workflows/tests.yml`).

## When a test fails

- A failed accessibility scan lists each rule, how serious it is and the elements involved.
- Screenshots of failures are saved in `test-results/`.
- After changing `chat.js`, `lab.js` or `expert.js`, update `CHAT_V` / `LAB_V` / `EXPERT_V` in `index.html` (first 8 characters of the file's SHA-1) so browsers fetch the new file.
