# Brand sheet: <brand>

- Source: <URLs audited, or "new brand">
- Brand status: <"existing with a logo: its file or address", "existing without a logo", or "new". The last two need brand-kit.md, confirmed by the user, before this sheet is finished>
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

Font files and licenses: <files you host, license, source. New brand: the chosen pairing from brand-kit.md>

## Shape and space
- Radius, cards and buttons:
- Borders and shadows:
- Spacing scale: <one list in px, such as 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160>
- Section padding, desktop and mobile:
- Container width:

## Motion
- Durations:
- Easing:
- Hover and press:

## Logo, mascot and imagery
- Files: <logo for light ground, for dark ground, favicon, social card. Existing brand: the original files with their addresses. New: the chosen SVG from brand-kit.md>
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
