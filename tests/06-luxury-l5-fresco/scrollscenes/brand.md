# Brand sheet: Maison Verel

- Source: new brand, defined in this project from the client brief and the delivered art
- Date: 2026-12-30
- Method: defined in this project. Colors sampled from the Magnific panels (1200w files), contrast computed with the WCAG formula

## In one line
A quiet workshop wall on which one green stone slowly gives everything its color.

## Recognizable at a glance
1. The Verel stone: eight corners, rough at first, an emerald cut at the end.
2. One color only. Everything that can be pressed, and everything that is finished, is Verel emerald.
3. Drawings on lime plaster that dissolve into the page, without boxes.

## Color
| Role | Value | Where it is used | Core or may evolve |
|---|---|---|---|
| Background | #E9E1D1 | Lime plaster. The page is the wall. Sampled between panels 1 and 4 | Core |
| Alternate background | #DED4C0 | Second coat: the questions section | May evolve |
| Ink | #17221D | Headlines and text. Black with the emerald in it | Core |
| Muted text | #594B3D | Underdrawing sepia: secondary text. Sampled from the charcoal lines | May evolve |
| Line | #BFB29B | Hairlines, construction lines | May evolve |
| Accent (CTA) | #0F5C45 | Verel emerald: action, wash edge, focus ring. The color the client named for the art | Core |
| Text on accent | #F3EDE0 | Button text | Core |
| Dark ground | #0A2B21 | Velvet shadow: the climax room and the ending. Sampled from the box lining | Core |
| Text on dark | #F3EDE0 | Text on velvet | Core |
| Ring gold | #C29A4B | Thin lines on velvet only: facet lines, outline of the cut. Never text on plaster | May evolve |

Contrast: ink on background 12.6:1, muted on background 6.5:1, text on accent 6.8:1, text on dark 13.0:1. Accent on background 6.1:1. Gold on dark ground 5.8:1.

## Type
| Role | Family and weight | Desktop size / line | Mobile size / line | Tracking, case |
|---|---|---|---|---|
| H1 | Verel Roman 400 | 76px / 0.98 | 44px / 1.0 | -0.02em, sentence case |
| H2 | Verel Roman 400 | 60px / 1.02 | 36px / 1.05 | -0.015em, sentence case |
| H3 | Verel Roman 400 | 24px / 1.2 | 22px / 1.2 | 0 |
| Body | Alegreya Sans 400 | 20px / 1.5 | 18px / 1.5 | 0 |
| Button | Alegreya Sans 500 | 18px / 1 | 18px / 1 | 0.01em, sentence case |

Why these: Verel Roman is Marcellus. Its strokes flare at the ends like letters cut with a chisel, and this is a house that cuts. Alegreya Sans has the same slight flare in a readable text face. Cormorant, the style's fallback, was left out because most luxury pages already use it.

Font files and licenses: src/fonts. Marcellus (Astigmatic, SIL OFL 1.1, reserved name, so the subset is renamed "Verel Roman"). Alegreya Sans 400 and 500 (Huerta Tipografica, SIL OFL 1.1). Both from Google Fonts, subset to Latin.

## Shape and space
- Radius, cards and buttons: 0. Buttons have two corners cut at 45 degrees like the stone, made with clip-path.
- Borders and shadows: 1px hairlines, no shadows, no glass
- Section padding, desktop and mobile: 144px and 88px
- Container width: 1280px

## Motion
- Durations: 160ms for controls, 900ms for the wash when it does not follow the scroll
- Easing: cubic-bezier(.76, 0, .24, 1) for washes, cubic-bezier(.2, .8, .2, 1) for controls
- Hover and press: the fill gets darker, press moves 1px down

## Logo, mascot and imagery
- Files: the name set in Verel Roman, with the Verel stone in front of it (inline SVG and CSS)
- Rules (never recolor, never redraw): the stone is always emerald, or plaster on velvet. It always has eight corners.
- Image style: charcoal and sepia underdrawing on lime plaster, then the same picture in fresco color. Emerald is the only strong color.

## Voice
- Three words: exact, unhurried, plain
- Two real lines, quoted with source: "The colour was in the stone all along." (copy.md) and "A viewing is by appointment." (client brief, fact 3)
- Words the brand uses / never uses: stone, cut, set, by hand, viewing / exclusive, timeless, luxury, iconic, unlock

## Patterns the brand uses on purpose
Allowed patterns: none

## Facts that may be shown
The stone is cut and set by hand in our workshop. Each ring is made to order. A private viewing is by appointment. It is the house's first emerald ring. (All from the client brief, 2026-12-30.) No prices, customers, quotes or numbers.

## What the brand never does
It never uses a second bright color, never shows a price, never calls itself luxury, and never puts a picture in a card.

## CSS
```css
:root {
  --brand-bg: #E9E1D1;
  --brand-bg-alt: #DED4C0;
  --brand-ink: #17221D;
  --brand-muted: #594B3D;
  --brand-line: #BFB29B;
  --brand-accent: #0F5C45;
  --brand-on-accent: #F3EDE0;
  --brand-gold: #C29A4B;
  --brand-dark: #0A2B21;
  --brand-on-dark: #F3EDE0;
  --brand-font-display: "Verel Roman", "Verel Fallback", Georgia, serif;
  --brand-font-body: "Alegreya Sans", "Alegreya Fallback", "Segoe UI", sans-serif;
  --brand-radius-card: 0px;
  --brand-radius-button: 0px;
  --brand-ease: cubic-bezier(.2, .8, .2, 1);
  --brand-duration: 160ms;
}
```
