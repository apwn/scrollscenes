# Brand sheet: Pullwick

- Source: before
- Date: 2026-12-29
- Method: Playwright computed styles, 1440 and 390 px (`brand-audit.mjs`). Open lines need a person's judgment.

## In one line
Left open: outside the scope of this Polish job.

## Recognizable at a glance
The bottle-green, pale wall and pine palette; heavy tight Epilogue headlines; flat drawings of the airer with the red cord color.

## Color
| Role | Value | Where it is used | Core or may evolve |
|---|---|---|---|
| Background | #EAF1EF | page | core |
| Alternate background | #D5E2E0 | bands, cards | core |
| Ink | #163632 | text | core |
| Muted text | #3F5E59 | secondary text | core |
| Line | #D5E2E0 | borders | core |
| Accent (CTA) | #B23A22 | button "Order yours" | core |
| Text on accent | #FFFFFF | button label | core |
| Pine | #E3B06D | rails, fitting band | core |
| Pine, dark | #C98F45 | rail edges in drawings | core |
| Dark ground | #163632 | dark bands | core |
| Text on dark | #EAF1EF | text on dark bands | core |

Contrast: ink on background 11.4:1, muted on background 6.2:1 (on #D5E2E0 5.3:1), text on accent 6.0:1, text on dark 11.4:1. Body text needs at least 4.5:1.

Painted share of the page: #EAF1EF 40.2%, #D5E2E0 23.9%, #163632 13.6%, #E3B06D 12.3%, #FFFFFF 7.9%, #B23A22 0.7%, #4B6461 0.2%, #A5B5B3 0.2%.

## Type
| Role | Family and weight | Desktop size / line | Mobile size / line | Tracking, case |
|---|---|---|---|---|
| H1 | Epilogue 800 | 67.2px / 72.576px | 41.6px / 44.928px | -1.68px |
| H2 | Epilogue 750 | 46.4px / 50.112px | 30.4px / 32.832px | -1.16px |
| H3 | Epilogue 750 | 22.4px / 24.192px | 22.4px / 24.192px | -0.56px |
| Body | Figtree 400 | 17px / 27.2px | 17px / 27.2px | normal |
| Button | Figtree 650 | 16px / 19.2px | 16px / 19.2px | normal |

Fonts really drawn: headline Epilogue, body Figtree. Web fonts loaded: Epilogue 100 900, Figtree 300 900.
Font files: `fonts/epilogue.woff2`, `fonts/figtree.woff2` (both families are OFL). Not changed.

## Shape and space
- Radius: buttons 4px, cards 4px. All: `4px`
- Shadows: none
- Section padding: desktop 80px, 88px, 40px; mobile 56px, 88px, 40px
- Container width: 646px, 691.2px, 652.8px

## Motion
- Durations: 1s, 0.4s, 0.5s
- Easing: ease
- Running animations: pw-in 1.6s ease
- Keyframes: pw-in; scroll-driven rules: 0; reduced-motion rules: 0

## Logo, mascot and imagery
- Logo: (inline svg)
- Larger images: none
- Rules: left open, the logo is outside the scope. Drawings are flat fills with bottle-green outlines; #7FA8A2 is the washing color in the step drawings.

## Voice
- Left open, no words change
- Headline: "Dry your washing on the ceiling."
- Paragraph: "Pullwick is a pine and steel airer on a pulley. Load it at waist height, pull the cord, and get your floor back."
- Actions: "Order yours"
- Words the brand uses / never uses: left open

## Facts that may be shown
No facts are added. All come from the existing page.

## Patterns the brand uses on purpose
Checks that look for generic design skip the patterns listed here. Delete the ones that are not deliberate.
Allowed patterns: none

## CSS
Load this before the style's `tokens.css`.

```css
:root {
  --brand-bg: #EAF1EF;
  --brand-bg-alt: #D5E2E0;
  --brand-ink: #163632;
  --brand-muted: #3F5E59;
  --brand-line: #D5E2E0;
  --brand-accent: #B23A22;
  --brand-on-accent: #FFFFFF;
  --brand-dark: #163632;
  --brand-on-dark: #EAF1EF;
  --brand-font-display: Epilogue, "Arial Black", sans-serif;
  --brand-font-body: Figtree, "Segoe UI", sans-serif;
  --brand-font-mono: ui-monospace, monospace;
  --brand-radius-card: 4px;
  --brand-radius-button: 4px;
  --brand-ease: ease;
  --brand-duration: 150ms; /* the measured 1s was the reveal that this job removes */
}
```
