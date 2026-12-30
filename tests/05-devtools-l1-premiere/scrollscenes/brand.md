# Brand sheet: Halyard

- Source: new brand
- Date: 2026-12-30
- Method: defined in this project, from the client brief. Contrast values computed with the WCAG formula

## In one line
Calm deck language for a tense moment: signal flags, one rope, plain words.

A halyard is the line that hoists a flag or sail, and the same line has to bring it down again. That is the product: checking that what goes up can come down.

## Recognizable at a glance
1. Two real signal flags with their real meanings: U, "You are running into danger", and C, "Yes".
2. One rope, always vertical, with knots where something jams.
3. Wide, heavy headlines like the lettering on a hull, on cool sailcloth grey, with square corners.

## Color
| Role | Value | Where it is used | Core or may evolve |
|---|---|---|---|
| Background | #EDF1F2 | Page ground, "sailcloth" | Core |
| Alternate background | #FFFFFF | Install box, code step | Core |
| Ink | #10212E | Text | Core |
| Muted text | #4A5D69 | Sublines, captions | Core |
| Line | #C4CED3 | Rules and box edges | Core |
| Accent (CTA) | #1746A2 | Copy buttons, links, flag C. "Signal blue" | Core |
| Text on accent | #FFFFFF | Buttons | Core |
| Dark ground | #0C2030 | The rig scene, "deep water" | Core |
| Text on dark | #E8EEF0 | Text in the rig scene | Core |
| Signal red | #C4202B | Snags and flags only, never a button | Core |

Contrast: ink on background 14.4:1, muted on background 6.0:1, text on accent 8.6:1, text on dark 14.2:1. Body text needs at least 4.5:1.

## Type
| Role | Family and weight | Desktop size / line | Mobile size / line | Tracking, case |
|---|---|---|---|---|
| H1 | Halyard Display 760 (Archivo, width 118) | 76 / 76 | 40 / 41 | -0.02em, sentence case |
| H2 | Halyard Display 760 | 48 / 51 | 32 / 35 | -0.015em |
| H3 | Halyard Text 650 | 19 / 26 | 18 / 25 | 0 |
| Body | Halyard Text 400 (Archivo) | 18 / 28 | 17 / 26 | 0 |
| Button | Halyard Text 650 | 16 / 20 | 16 / 20 | 0 |
| Code | Halyard Mono 450 (Red Hat Mono) | 14 / 28 | 12 / 26 | 0 |

Font files and licenses: `public/fonts/`, subset from Archivo and Red Hat Mono (both SIL Open Font License, from the google/fonts repository). License files sit next to them. The subsets carry new names. B612 Mono was tried first and rejected on the storyboard: its dots and colons leave gaps that look like spaces, which is wrong inside a command people copy.

## Shape and space
- Radius, cards and buttons: 0px. Flags are cut square, and so is everything else. Only the rope and its knots are round.
- Borders and shadows: 1px lines, no shadows
- Section padding, desktop and mobile: 112px / 64px
- Container width: 1200px

## Motion
- Durations: 160ms for controls, 800ms for the flag
- Easing: cubic-bezier(.2, .8, .2, 1) for controls, cubic-bezier(.6, 0, .2, 1) for the flag, which has weight
- Hover and press: darker blue on hover, 1px down on press
- Rule: only the flag travels. It moves when the visitor does something, or once on arrival

## Logo, mascot and imagery
- Files: `src/art.svg.html` (flags, knot, cleat); the logo is a rope with a small blue flag beside the lower-case name
- Rules (never recolor, never redraw): flags keep their official colors and pattern. Never fly a flag for decoration: it must mean what it says
- Image style: flat drawing, one soft fold in the cloth, no photos

## Voice
- Three words: plain, exact, unhurried
- Two real lines, quoted with source: "It never changes files." (client brief); "Prints a plain list with the fix for each." (client brief)
- Words the brand uses / never uses: deploy, rollback, line, fix, stuck, clear / never seamless, effortless, peace of mind, ahoy or other sailor jokes

## Patterns the brand uses on purpose
Ids from anti-slop.md that belong to this brand, or "none". The check then stops reporting them.

Allowed patterns: none

## Facts that may be shown
From the client brief: runs in any CI; reads Docker Compose, Kubernetes manifests and plain shell deploy scripts; finds missing health checks, migrations that can't be reversed, pinned images that no longer exist; prints a plain list with the fix for each; never changes files.
From the International Code of Signals: flag U means "You are running into danger", flag C means "Affirmative".

## CSS
Load this before the style's `tokens.css`.

```css
:root {
  --brand-bg: #EDF1F2;
  --brand-bg-alt: #FFFFFF;
  --brand-ink: #10212E;
  --brand-muted: #4A5D69;
  --brand-line: #C4CED3;
  --brand-accent: #1746A2;
  --brand-on-accent: #FFFFFF;
  --brand-red: #C4202B;
  --brand-dark: #0C2030;
  --brand-on-dark: #E8EEF0;
  --brand-font-display: "Halyard Display", "Arial Black", Arial, sans-serif;
  --brand-font-body: "Halyard Text", Arial, sans-serif;
  --brand-font-mono: "Halyard Mono", ui-monospace, Menlo, Consolas, monospace;
  --brand-radius-card: 0px;
  --brand-radius-button: 0px;
  --brand-ease: cubic-bezier(.2, .8, .2, 1);
  --brand-duration: 160ms;
}
```
