# Product

Context for design and copy work on Jarn Neow. Design tools (and people) read this before changing the interface.

## What it is

A free, browser-only risk check for forex traders. It does not hunt for profits. It answers one question: *if your numbers are true, will the account survive, how deep can the falls get, and what position size keeps the risk acceptable?*

One HTML page plus `chat.js` and `expert.js`. No account, no server, no tracking. Works offline after one visit.

## Who it is for

- **Beginner mode:** Thai retail traders on phones, often new, often sold on "10% a day" stories, prop-firm payouts and win-rate screenshots. Many arrive skeptical or defensive. They need to be teased a little, then shown the truth with pictures, not lectured.
- **Expert mode:** traders and EA builders on desktop who already know expectancy and drawdown. They want dense numbers, confidence intervals, and a reason for every figure.

Both languages are first-class: English and Thai (ไทย). Thai copy is written, not translated.

## What success looks like

- A beginner finishes the lessons their answers picked and enters their own four numbers (or, with no strategy yet, tries example numbers).
- The verdict is understood in one glance ("Fragile", "+13 for every 100 you risk") and the plan says what to change first.
- An expert can defend or reject a strategy from the dashboard without leaving the page.

## Surfaces and modes

| Surface | Mode | What matters |
|---|---|---|
| Chat (front door for new visitors) | Talk, then Operate | A scripted guide, not AI, and says so first. Reply buttons first, typing second. Every check ends in the calculator with the numbers filled; the chat folds into a bar and comments on the result when reopened. Never calls trades. "Open app" is always one tap away |
| Opening roast and start-up questions (gate) | Persuade, then Ask | One question at a time; each answer opens the next and shows the route it leads to |
| Lessons (gate) | Read / Experience | The picture carries the point; the caption names it; the reader controls the pace |
| Beginner results | Operate | Verdict first, then the plan; example values are always labelled |
| Expert dashboard | Operate | Density, precision, consistency; every chart explains itself |

## The start-up route

Four yes/no questions, asked one at a time, pick the lessons:

| Answer | Lessons |
|---|---|
| No strategy yet | The six illusions, then a "how to get a strategy" summary and the calculator with example numbers |
| Someone else's strategy | "Is it legit?" (a sales post, one red flag per claim) |
| Not backtested | Backtest (sample size, tweaking settings, costs) |
| Not forward tested | Forward test (live costs, your own discipline, comparing) |
| Yes to everything | Straight to the summary; the six illusions stay on offer there |

Every route ends at the summary and the calculator; a "no" never blocks anyone. Beginner asks in the shaman's playful voice, Expert asks the same questions plainly (`_x` strings). "Someone else's" also switches the calculator to its someone-else's-strategy checks.

## Constraints

- Educational tool, not financial advice. Never imply a guaranteed result.
- Phones first for Beginner (375×667 must fit without scrolling inside a lesson; 320-wide may scroll). Desktop first for Expert.
- Reduced motion and the Animations switch must leave every state change visible.
- Single file, no build step, no third-party runtime requests beyond the self-hosted fonts.
- Never collect personal data except what the user types into the optional "send me your stats" form.

## Voice

Direct, warm, a little cheeky in Beginner ("Stop loss? Never heard of her."), plain and exact in Expert. Controls name their action ("Continue", "Next illusion", "Try it"). Numbers carry units and the sign.
