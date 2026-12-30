# Brand sheet: Underbrook

- Source: before/index.html
- Date: 2026-12-29
- Method: Playwright computed styles, 1440 and 390 px (`brand-audit.mjs`). Judgment lines filled in by hand and checked against the screenshots.

## In one line
A retired surveyor's field notes: plain, dry, exact, and quietly delighted by water in the wrong place.

## Recognizable at a glance
1. The wordmark "Underbrook" in Petrona bold, deep green, as plain text.
2. Deep green #143A33 on pale mist #EAF1EE, with yellow #F3C331 only for the button.
3. Wilma's short, dry first-person sentences.

## Color
| Role | Value | Where it is used | Core or may evolve |
|---|---|---|---|
| Background | #EAF1EE | page | core |
| Alternate background | #FFFFFF | bands, cards | core |
| Ink | #143A33 | text | core |
| Muted text | #143A33 | the old page has no muted text, everything is ink | core |
| Line | #C5D5CF | rules between past issues | core |
| Accent (CTA) | #F3C331 | button "Subscribe for free" | core |
| Text on accent | #143A33 | button label | core |
| Dark ground | #143A33 | dark bands | core |
| Text on dark | #EAF1EE | text on the green signup band | core |

Contrast: ink on background 10.9:1, muted on background 10.9:1, text on accent 7.5:1, text on dark 10.9:1. Body text needs at least 4.5:1.

Painted share of the page: #EAF1EE 52.9%, #FFFFFF 29.9%, #143A33 14.4%, #C5D5CF 0.5%, #F3C331 0.4%.

## Type
| Role | Family and weight | Desktop size / line | Mobile size / line | Tracking, case |
|---|---|---|---|---|
| H1 | Petrona 700 | 48px / 55.2px | 36px / 41.4px | normal |
| H2 | Petrona 700 | 34px / 39.1px | 34px / 39.1px | normal |
| H3 | Petrona 700 | 22px / 25.3px | 22px / 25.3px | normal |
| Body | Work Sans 400 | 17px / 27.2px (hero 19px) | 17px / 27.2px | normal |
| Button | Work Sans 600 | 17px / normal | 17px / normal | normal |

Fonts really drawn: headline Petrona, body Work Sans. Web fonts loaded: Petrona 100 900, Work Sans 100 900.
Font files and licenses: petrona-latin-wght-normal.woff2 (46 KB) and work-sans-latin-wght-normal.woff2 (54 KB), both SIL Open Font License 1.1, web use allowed.

## Shape and space
- Radius: buttons 6px, cards 6px. All: `6px`
- Shadows: none
- Section padding: desktop 88px, 72px, 28px; mobile 56px, 72px, 28px
- Container width: 1040px, 640px, 680px

## Motion
- Durations: 0.2s
- Easing: ease
- Keyframes: none; scroll-driven rules: 0; reduced-motion rules: 0

## Logo, mascot and imagery
- Logo: text wordmark "Underbrook"
- Larger images: none
- Rules: the wordmark is text, always Petrona 700, never boxed. The brand talks about "a pencil drawing of the street and what is underneath it" but the old page shows none. New drawings follow that sentence: a surveyor's section with ruled lines that overshoot at the corners.
- Drawing tints: mixes of green and mist only (#2B5148, #5B7F76, #9DB8AF). Yellow in a drawing marks Wilma's coat and nothing else.

## Voice
- Three words: dry, exact, curious
- Headline: "A newsletter about buried streams"
- Paragraph: "Many towns have a stream that was covered over and built on. Every second Thursday I write about one of them."
- Actions: "Subscribe for free", "Subscribe"
- Second real line: "mostly looking for water that was not on the plans"
- Words the brand uses: stream, brook, cover, walk, letter, listening stick. Never: content, community, exclusive, unlock.

## Facts that may be shown
All from before/index.html: written by Wilma Tarrock in Pellowby; nineteen years as a drainage surveyor; every second Thursday at 6.40 in the morning; free; unsubscribe in one click; most walks under two miles; letters No. 36 to 41 and their titles. No subscriber numbers or quotes exist, so none are shown.

## Patterns the brand uses on purpose
Checks that look for generic design skip the patterns listed here. Delete the ones that are not deliberate.
Allowed patterns: none

## CSS
Load this before the style's `tokens.css`.

```css
:root {
  --brand-bg: #EAF1EE;
  --brand-bg-alt: #FFFFFF;
  --brand-ink: #143A33;
  --brand-muted: #143A33;
  --brand-line: #C5D5CF;
  --brand-accent: #F3C331;
  --brand-on-accent: #143A33;
  --brand-dark: #143A33;
  --brand-on-dark: #EAF1EE;
  --brand-font-display: Petrona, serif;
  --brand-font-body: "Work Sans", sans-serif;
  --brand-font-mono: ui-monospace, monospace;
  --brand-radius-card: 6px;
  --brand-radius-button: 6px;
  --brand-ease: ease;
  --brand-duration: 0.2s;
}
```
