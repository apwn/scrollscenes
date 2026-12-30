# Brand sheet: <brand>

- Source: <URLs audited, or "new brand">
- Date: <YYYY-MM-DD>
- Method: <Playwright computed styles / files from the user / defined in this project>

## In one line
<What the brand feels like, in plain words.>

## Recognizable at a glance
<The three things that must be on the page for a customer to recognize the brand.>
1.
2.
3.

## Color
| Role | Value | Where it is used | Core or may evolve |
|---|---|---|---|
| Background | | | |
| Alternate background | | | |
| Ink | | | |
| Muted text | | | |
| Line | | | |
| Accent (CTA) | | | |
| Text on accent | | | |
| Dark ground | | | |
| Text on dark | | | |
| Extra colors, each with a name and a job | | | |

Contrast: ink on background <x:1>, muted on background <x:1>, text on accent <x:1>, text on dark <x:1>. Body text needs at least 4.5:1.

## Type
| Role | Family and weight | Desktop size / line | Mobile size / line | Tracking, case |
|---|---|---|---|---|
| H1 | | | | |
| H2 | | | | |
| H3 | | | | |
| Body | | | | |
| Button | | | | |

Font files and licenses:

## Shape and space
- Radius, cards and buttons:
- Borders and shadows:
- Section padding, desktop and mobile:
- Container width:

## Motion
- Durations:
- Easing:
- Hover and press:

## Logo, mascot and imagery
- Files:
- Rules (never recolor, never redraw):
- Image style:

## Voice
- Three words: <...>
- Two real lines, quoted with source: <...>
- Words the brand uses / never uses: <...>

## Patterns the brand uses on purpose
Ids from anti-slop.md that belong to this brand, or "none". The check then stops reporting them.

Allowed patterns: none

## Facts that may be shown
<Only verified numbers, quotes and customers, each with a source.>

## CSS
Load this before the style's `tokens.css`.

```css
:root {
  --brand-bg: ;
  --brand-bg-alt: ;
  --brand-ink: ;
  --brand-muted: ;
  --brand-line: ;
  --brand-accent: ;
  --brand-on-accent: ;
  /* extra colors: --brand-<name>: ; */
  --brand-dark: ;
  --brand-on-dark: ;
  --brand-font-display: ;
  --brand-font-body: ;
  --brand-font-mono: ;
  --brand-radius-card: ;
  --brand-radius-button: ;
  --brand-ease: ;
  --brand-duration: ;
}
```
