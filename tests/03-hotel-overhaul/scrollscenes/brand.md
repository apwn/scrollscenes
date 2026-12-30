# Brand sheet: Hotel Duesere

- Source: before/index.html
- Date: 2026-12-29
- Method: Playwright computed styles, 1440 and 390 px (`brand-audit.mjs`), corrected by eye against desktop-full.png. The script reads background-color only, so the gradient button and the yellow header were read from the CSS.

## In one line
A yellow house on a cold lake, run by two people who find the whole thing a little funny and are completely serious about dinner.

## Recognizable at a glance
1. The monoline wordmark DUESERE with two wine-red suns, one resting in the U, a small one inside the D.
2. The house-yellow facade with shutter-green shutters under a wine-red roof, the one-eyed mountain across the water.
3. Young Serif headlines that talk like Ilda: short, dry, exact times.

## Color
| Role | Value | Where it is used | Core or may evolve |
|---|---|---|---|
| Background | #FBF3E1 | content column (the body green is only the backdrop) | core |
| Alternate background | #F0B13C | header band and slider dot, "house yellow" | core |
| Ink | #14222B | footer and slider caption, "deep lake" | core |
| Muted text | #4A5A56 | secondary text, darkened from the old #33302A brown | may evolve |
| Line | #D8C391 | table borders | may evolve |
| Accent (CTA) | #F0B13C | button "Check availability" (old: gradient of #F3CB62 and #E09C22) | core as hue, the gradient goes |
| Text on accent | #17443D | wordmark on the yellow band | core |
| Dark ground | #17443D | page backdrop, nav, box heads, "shutter green" | core |
| Text on dark | #FBF3E1 | nav links | core |

Also core: wine #7C2A36 (roof, both suns, old headings) and lake #2F6470 (the water in the old drawing).

Contrast: ink on background 14.7:1, muted on background 6.5:1, text on accent 5.8:1, text on dark 9.9:1. Body text needs at least 4.5:1.

## Type
| Role | Family and weight | Desktop size / line | Mobile size / line | Tracking, case |
|---|---|---|---|---|
| H1 | Young Serif 400 | 27px / 43px | 27px / 43px | normal, sentence case |
| H2 | Young Serif 400 | 20px / 32px | 20px / 32px | normal |
| H3 | Young Serif 400 | 16px / 26px | 16px / 26px | normal |
| Body | Commissioner 400 | 13px / 21px | 13px / 21px | normal |
| Button | Commissioner 700 | 13px / 21px | 13px / 21px | normal |

The families are core. The sizes may evolve: 13px body and a 27px h1 are the main reason the site looks old.

Font files and licenses: young-serif-latin-400-normal.woff2 (26 KB) and commissioner-latin-wght-normal.woff2 (39 KB), both SIL Open Font License 1.1.

## Shape and space
- Radius, cards and buttons: 6px buttons (core). 8px boxes go with the sidebar.
- Borders and shadows: bevels, text shadows and box shadows go. The drawings carry the depth.
- Section padding: 20 to 24px in the old page, may evolve.
- Container width: 960px fixed, may evolve.

## Motion
- Durations: none in the old site. New: 160ms controls, 900ms for the light moving house.
- Easing: new, cubic-bezier(.3, 0, .15, 1), slow to start like a door in a thick wall.
- Hover and press: colour change, 1px press.

## Logo, mascot and imagery
- Files: inline SVG wordmark, viewBox 0 0 352 68, copied path by path.
- Rules: never redrawn. Letters take one flat color. The suns stay wine red on light grounds and turn house yellow on dark ones, because wine on dark green cannot be seen.
- Image style: flat shapes like a printed travel poster. Core as an idea, the drawing itself may evolve a lot.

## Voice
- Three words: dry, warm, exact.
- Two real lines, quoted with source (old home page): "We did not make this up to sell rooms." and "If you ask for avocado, Ilda will be kind about it."
- Words the brand uses / never uses: says bell, light, evening, Bruno. Never says unforgettable, luxury, escape, paradise.

## Patterns the brand uses on purpose
Allowed patterns: none

## Facts that may be shown
All from before/index.html. 14 rooms: 5 garden (18 m2, 138 euro), 6 lake (22 m2, 186 euro), 2 balcony (26 m2, 228 euro), Room 7 (34 m2, 264 euro), per night for two with breakfast. Minimum two nights. Open 28 April to 18 October. Built 1908 as a customs house, customs left 1951, Tarsi family since 1962. Second light 33 minutes after the first sunset, for eleven minutes, on clear evenings, with the monthly table of times and places. Breakfast 7:30 to 11:00, eleven hens. Train to Treselve, boat Ninetta 35 minutes, last boat 17:20. Free parking at the top of the village, 92 steps, a luggage lift. Dogs welcome, no televisions. Riva del Dazio 3, Corvenna, Lago d'Ombrice. +00 555 0148, ciao@duesere.example.

## Core and evolve
Core: name, wordmark, five colors, both typefaces, slogan, voice, facts, 6px button. May evolve: sizes, layout, drawing, muted and line colors, all effects.

## CSS
Load this before the style's `tokens.css`.

```css
:root {
  --brand-bg: #FBF3E1;
  --brand-bg-alt: #F0B13C;
  --brand-ink: #14222B;
  --brand-muted: #4A5A56;
  --brand-line: #D8C391;
  --brand-accent: #F0B13C;
  --brand-on-accent: #17443D;
  --brand-dark: #17443D;
  --brand-on-dark: #FBF3E1;
  --brand-font-display: "Young Serif", Georgia, serif;
  --brand-font-body: "Commissioner", Verdana, sans-serif;
  --brand-font-mono: ui-monospace, monospace;
  --brand-radius-card: 0px;
  --brand-radius-button: 6px;
  --brand-ease: cubic-bezier(.3, 0, .15, 1);
  --brand-duration: 0.16s;
}
```
