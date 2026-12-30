# Brand sheet: Outnote

- Source: new brand, defined in this project
- Date: 2026-12-29
- Method: defined from one real thing, the "While you were out" telephone message pad

## In one line
A calm person at the front desk who took all your calls and left one clear slip.

The real thing: offices used to keep a pad of printed slips. Someone took the calls while you were away and left you one slip, with a few boxes to tick and a line for the message. The books came with a carbon copy, so nothing was lost. That is this product: many calls, one note, a tick that says how urgent it is, and a copy of everything underneath.

## Recognizable at a glance
1. The pink message slip, with its printed form in ink and the message in blue ballpoint.
2. The canary carbon copy below it, holding the raw log lines.
3. The green desk: pale desk top, dark blotter, and a desk phone whose line keys are named after services.

## Color
| Role | Value | Where it is used | Core or may evolve |
|---|---|---|---|
| Background: Desk | #CBD8CB | page ground, hero, ending | core |
| Alternate background: Desk light | #E3EAE0 | questions, alert strips, keys | may evolve |
| Ink | #14211B | text, printed form, the phone | core |
| Muted text | #3F5047 | supporting text on Desk | may evolve |
| Line | #9DB0A1 | rules on Desk | may evolve |
| Accent (CTA): Ballpoint | #2B36C2 | buttons, handwriting, ticks | core |
| Text on accent | #FFFFFF | button label | core |
| Dark ground: Blotter | #1C4636 | the scene where the story turns | core |
| Text on dark | #E3EAE0 | text on Blotter | core |
| Slip | #F9C3CD | the note, lit line keys, focus on dark | core |
| Canary | #F6DF7C | the carbon copy | core |

Contrast: ink on background 11.3:1, muted on background 5.8:1, text on accent 8.7:1, text on dark 8.6:1, ballpoint on slip 5.7:1. Body text needs at least 4.5:1.

## Type
| Role | Family and weight | Desktop size / line | Mobile size / line | Tracking, case |
|---|---|---|---|---|
| H1 | Archivo 760, width 84 | 100 / 93 | 52 / 50 | -0.028em, sentence case |
| H2 | Archivo 740, width 84 | 60 / 60 | 36 / 37 | -0.024em, sentence case |
| H3 | Archivo 720, width 90 | 30 / 34 | 24 / 28 | -0.012em |
| Body | Archivo 430 | 19 / 29 | 17 / 26 | 0 |
| Button | Archivo 650 | 17 / 20 | 17 / 20 | 0 |
| Note | Recursive, casual, slanted, 500 | 24 / 37 | 17 / 26 | 0, always Ballpoint |
| Log line | Recursive, mono, linear, 450 | 16 / 26 | 13 / 21 | 0 |

Why these: business forms were set in narrow grotesques like Archivo. Recursive has one drawing that runs from machine mono to a casual hand. The log line and the note are the same typeface at its two ends, which is what the product does to the words.

Font files and licenses: dist/fonts/archivo.woff2, recursive-hand.woff2, recursive-log.woff2. SIL Open Font License 1.1, license files next to them. Subset to Latin.

## Shape and space
- Radius, cards and buttons: paper is cut, so 3px. Keys and buttons are moulded, so 9px. Nothing else is rounded.
- Borders and shadows: 1.5px ink lines on the form. One light from the top left; shadows are hard-edged and tinted green. Buttons have a 3px lower edge like a phone key.
- Section padding, desktop and mobile: 136px and 80px
- Container width: 1240px

## Motion
- Durations: 140ms for controls, 700ms for a tick or a written line, scroll for the turn
- Easing: cubic-bezier(.2, .8, .2, 1)
- Hover and press: a button goes down 2px like a key when pressed. No lift on hover, only a darker blue.

## Logo, mascot and imagery
- Files: inline SVG mark (slip with a tick) plus the word Outnote in Archivo
- Rules (never recolor, never redraw): the slip is always pink, the tick always ballpoint
- Image style: objects on a desk seen from straight above, flat spot colors from this sheet, one light, no gradients

## Voice
- Three words: calm, exact, brief
- Two real lines, quoted with source: "Checkout was down for 11 minutes, from 3:07 to 3:18." (example note) and "If the logs don't show a cause, the note says so." (carbon section)
- Words the brand uses / never uses: note, slip, tick, carbon, lines, get up / incident intelligence, noise reduction, AI-powered, observability, pink slip (it means being fired)

## Patterns the brand uses on purpose
Ids from anti-slop.md that belong to this brand, or "none". The check then stops reporting them.

Allowed patterns: none

## Facts that may be shown
Only what the user said: uptime and log tool, small dev teams, one plain-language note instead of forty alerts, a waitlist. The 3:07 incident is an invented example and is labelled as one.

## CSS
Load this before the style's `tokens.css`.

```css
:root {
  --brand-bg: #CBD8CB;
  --brand-bg-alt: #E3EAE0;
  --brand-ink: #14211B;
  --brand-muted: #3F5047;
  --brand-line: #9DB0A1;
  --brand-accent: #2B36C2;
  --brand-on-accent: #FFFFFF;
  --brand-dark: #1C4636;
  --brand-on-dark: #E3EAE0;
  --brand-slip: #F9C3CD;
  --brand-canary: #F6DF7C;
  --brand-font-display: "Archivo", "Arial Narrow", Arial, sans-serif;
  --brand-font-body: "Archivo", Arial, sans-serif;
  --brand-font-mono: "Recursive Log", ui-monospace, Menlo, monospace;
  --brand-font-hand: "Recursive Hand", "Comic Sans MS", cursive;
  --brand-radius-card: 3px;
  --brand-radius-button: 9px;
  --brand-ease: cubic-bezier(.2, .8, .2, 1);
  --brand-duration: 140ms;
}
```
