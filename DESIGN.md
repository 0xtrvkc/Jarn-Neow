# Design

The visual system as built in `index.html`. Two deliberately different worlds share one page: `html[data-mode=play]` (Beginner) and `html[data-mode=desk]` (Expert). Change a world only on purpose; refinements keep it.

## Beginner: Thai spirit night

A night-market shrine with pixel-art spirits. Playful, chunky and tactile, like a sticker book.

**Colour** (tokens on `html[data-mode=play]`, taken from the sprite palettes):

| Token | Value | Use |
|---|---|---|
| `--bg` | `#1c0a2e` plum night | page background, with a faint star field |
| `--card` | `#fff8ec` talisman paper | cards and the lesson sheet |
| `--ink` / `--line` | `#2a0a45` | text and every outline |
| `--muted` | `#6a4a85` | secondary text (≥4.5:1 on card) |
| `--p1` / `--accent` | `#9b2fe0` / `#8c21c5` | primary actions, the lesson caption border |
| `--p2` | `#f05aa6` pink | focus and pulse rings |
| `--p3` | `#ffcb2f` gold | highlights, the final-verdict band, text selection |
| `--p4` | `#adef4a` lime | "good habit" and step numbers |
| `--soft` | `#f4e8ff` | tints inside cards |
| `--ok` / `--warn` / `--bad` | green / amber / red | verdict levels only |

Purple headings on cream are intended: they come from the sprites, not from a default palette.

**Type:** Fredoka for Latin, Mali for Thai, both self-hosted. Headings balance (`text-wrap:balance`), paragraphs and list items avoid one-word last lines (`text-wrap:pretty`).

**Shape and depth:** 3px outlines, 22px card radius, 14–16px for inner pieces, pills for small controls. Depth is a **solid offset shadow with no blur** (`--shadow:0 6px 0 #b529ef`, buttons `0 4px 0`) that collapses when pressed. This is the world's signature; do not replace it with soft shadows.

**Inside a card:** use a tint (`--soft`, or a verdict colour mixed into `--card`), never a second bordered box. Levels are shown by tint and a coloured badge, never by a bar down one side.

**Sprites:** pixel art in `sprites/`, scaled by whole numbers (`--s`), never smoothed. The shaman's mood and the risk signs always mean the same thing; the decorative charms and ghosts may shuffle.

**Motion:** celebratory moments (a charm popping in, a stamp, a verdict) may overshoot (`cubic-bezier(.3,1.6,.5,1)`). Functional movement (the tour spotlight, progress bars, panels) settles with ease-out (`cubic-bezier(.22,1,.36,1)`) and never bounces. The Animations switch and `prefers-reduced-motion` stop sprites and swaps but keep state changes visible.

## Expert: quant desk

A dark trading terminal. Restrained, dense, exact.

- Colour: `--bg #0a0f15`, `--card #101821`, `--line #233142`, `--ink #d3dce8`, amber accent `#ffb000`, blue `#4aa3ff`.
- Type: IBM Plex Sans / Plex Sans Thai; IBM Plex Mono for numbers, tables and code only.
- Shape: 1px lines, 2px radius, no shadows.
- Charts: SVG, text fitted to render at 11px on every screen size, tabular numerals.

## Layout rules

- **Chat (`chat.js`):** full screen on a first visit (a 720px column on wide screens), a bar at the bottom of the screen while the calculator is in use (380px on the right from 720px wide), docked as a 380px column beside the app from 1240px. Shaman bubbles are cards with the 3px outline and a 6px corner by the mascot; the person's bubbles use the accent. Reply buttons are pills at least 44px tall, the main one gold. The text box is 16px (no zoom on iPhones) and never takes focus by itself, so the phone keyboard only opens when asked. Pictures in the chat are small SVGs with a caption that states the numbers and a "Show numbers" table. Expert mode gets the same chat in its own colours.
- **Start-up questions (gate):** one question at a time. In Beginner each is a speech bubble from the shaman; in Expert a plain list. Once answered, the route to come is listed above Next.
- **Lessons (gate):** one beat per screen. The stage shrinks (narrower first, then evenly to no less than 70%) so the whole beat fits a 375×667 phone; the caption and buttons never scale. The bottom bar is a large Continue with a small ‹ back; at the end it names the next illusion.
- **Results:** verdict first, plan second, details after. Example values are always marked (badge plus dashed outline).
- Side gutter 16px on phones, no horizontal page scroll.
- **No emoji.** Pictures in the app are line icons from the one sprite at the top of `<body>` (`ic('name')` in HTML, `<use href="#i-name">` inside a chart). They take the text colour. Text strings carry no emoji; plain marks like ✓ ✕ › are fine.

## Browser surfaces

Text selection uses gold on plum (amber in Expert), the caret uses the accent, and form controls use `accent-color`. Placeholders use `--muted`.

## Checks

Run the Impeccable detector before shipping UI changes. Waivers for the choices above live in `.impeccable/config.json`, each with a reason.

```bash
npx impeccable detect index.html
```

The rendered-page scan catches contrast and sizing. Serve the folder locally and scan the URL; to cover the lessons and Expert mode, drive the page in Chromium and attach with `--cdp`.
