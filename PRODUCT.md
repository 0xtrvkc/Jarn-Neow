# Product

Context for design and copy work on Jarn Neow. Design tools (and people) read this before changing the interface.

## What it is

A free, browser-only risk check for forex traders. It does not hunt for profits. It answers one question: *if your numbers are true, will the account survive, how deep can the falls get, and what position size keeps the risk acceptable?*

One HTML page plus `expert.js`. No account, no server, no tracking. Works offline after one visit.

## Who it is for

- **Beginner mode:** Thai retail traders on phones, often new, often sold on "10% a day" stories, prop-firm payouts and win-rate screenshots. Many arrive skeptical or defensive. They need to be teased a little, then shown the truth with pictures, not lectured.
- **Expert mode:** traders and EA builders on desktop who already know expectancy and drawdown. They want dense numbers, confidence intervals, and a reason for every figure.

Both languages are first-class: English and Thai (ไทย). Thai copy is written, not translated.

## What success looks like

- A beginner finishes the six illusion lessons and enters their own four numbers.
- The verdict is understood in one glance ("Fragile", "+13 for every 100 you risk") and the plan says what to change first.
- An expert can defend or reject a strategy from the dashboard without leaving the page.

## Surfaces and modes

| Surface | Mode | What matters |
|---|---|---|
| Opening pitch and start-up check (gate) | Persuade, then Read | One idea per screen, a clear Continue, no scrolling on a phone |
| Illusion lessons (gate, steps 2–7) | Read / Experience | The picture carries the point; the caption names it; the reader controls the pace |
| Beginner results | Operate | Verdict first, then the plan; example values are always labelled |
| Expert dashboard | Operate | Density, precision, consistency; every chart explains itself |

## Constraints

- Educational tool, not financial advice. Never imply a guaranteed result.
- Phones first for Beginner (375×667 must fit without scrolling inside a lesson; 320-wide may scroll). Desktop first for Expert.
- Reduced motion and the Animations switch must leave every state change visible.
- Single file, no build step, no third-party runtime requests beyond the self-hosted fonts.
- Never collect personal data except what the user types into the optional "send me your stats" form.

## Voice

Direct, warm, a little cheeky in Beginner ("Stop loss? Never heard of her."), plain and exact in Expert. Controls name their action ("Continue", "Next illusion", "Try it"). Numbers carry units and the sign.
