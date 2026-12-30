# Brand sheet: The Lunchbox Post

- Source: before/index.html
- Date: 2026-12-30
- Method: Playwright computed styles, 1440 and 390 px (`brand-audit.mjs`). Open lines need a person's judgment.

## In one line
A warm, dry note from a dad at a kitchen table: thick ink lines, flat color, nothing polished away.

## Recognizable at a glance
1. The wordmark "The Lunchbox Post" in Bricolage Grotesque 800 with "Post" in coral.
2. Cream paper with thick dark ink outlines and 10px corners.
3. The coral button with its hard 4px ink shadow and the words "Get the Tuesday letter".

## Color
| Role | Value | Where it is used | Core or may evolve |
|---|---|---|---|
| Background | #FFF8EC | page | core |
| Alternate background | #FFFFFF | bands, cards | core |
| Ink | #1D1B2E | text | core |
| Muted text | #595663 | small print, measured as painted (ink at 80% on paper) | core |
| Line | #1D1B2E | borders | core |
| Accent (CTA) | #FF6B4A | button "Get the Tuesday letter" | core |
| Text on accent | #1D1B2E | button label. The old label was #FFFFFF at 2.8:1, which fails. Ink on the same coral is 6.0:1. The only brand value changed | core fill, label fixed |
| Teal | #1F8A8A | declared as --teal and used for links in the old CSS; here Bram's jumper and links | core |
| Yellow | #FFD23F | declared as --yellow in the old CSS, never painted there; here the ground of the turn scene | core |
| Pale teal | #E4F4F3 | second card | core |
| Pale yellow | #FFF3C4 | third card | core |
| Dashed line | #E6DCCB | lines between past issues | core |
| Dark ground | #1D1B2E | dark bands | core |
| Text on dark | #FFF8EC | text on dark bands | core |

Contrast: ink on background 16.0:1, muted on background 6.8:1, text on accent 6.0:1 (ink; white was 2.8:1), text on dark 16.0:1. Body text needs at least 4.5:1.

Painted share of the page: #FFF8EC 81.7%, #1D1B2E 14.2%, #FFF3C4 1.8%, #FF6B4A 0.8%, #595663 0.2%, #EBE4DA 0.2%, #6D6D79 0.2%, #9A9596 0.2%.

## Type
| Role | Family and weight | Desktop size / line | Mobile size / line | Tracking, case |
|---|---|---|---|---|
| H1 | Bricolage Grotesque 800 | 46px / 50.6px | 36px / 39.6px | normal |
| H2 | Bricolage Grotesque 800 | 32px / 35.2px | 32px / 35.2px | normal |
| H3 | Bricolage Grotesque 800 | 21px / 23.1px | 21px / 23.1px | normal |
| Body | Nunito 400 | 17px / 27.2px | 17px / 27.2px | normal |
| Button | Bricolage Grotesque 800 | 17px / normal | 17px / normal | normal |

Fonts really drawn: headline Bricolage Grotesque, body Nunito. Web fonts loaded: Bricolage Grotesque 200 800, Nunito 200 1000.
Font files and licenses: before/fonts/, both unchanged. Bricolage Grotesque and Nunito are published under the SIL Open Font License. The old site ships no license file next to them.

## Shape and space
- Radius: buttons 10px, cards 10px. All: `10px`
- Shadows: `rgb(29, 27, 46) 4px 4px 0px 0px`
- Section padding: desktop 80px, 64px, 28px; mobile 80px, 64px, 28px
- Container width: 1000px, 700px, 640px

## Motion
- Durations: no transitions found
- Easing: none measured. For new motion: the SS-04 curves in tokens.css
- Running animations: none
- Keyframes: none; scroll-driven rules: 0; reduced-motion rules: 0

## Logo, mascot and imagery
- Logo: text wordmark "The Lunchbox Post"
- Larger images: none
- Rules: never redraw the wordmark. "Post" stays coral. On ink ground, the dark words turn to paper.
- Image style: the old page has no pictures. New drawings use only the brand's colors, flat, with one ink line.

## Voice
- Three words: warm, dry, plain
- Headline: "Comics drawn in the twenty minutes before the school run"
- Paragraph: "The Lunchbox Post is a free weekly letter from Bram Okafor. One short comic, one drawing tip, and the small disasters of a weekday morning. Every Tuesday."
- Actions: "Get the Tuesday letter"
- Second line: "He started The Lunchbox Post to prove that a comic does not need a free weekend, only a kitchen timer and a pen that works." (before/index.html, About)
- Words the brand uses: kitchen, porridge, school run, timer, letter. Never: subscribe now, content, community, creators.

## Facts that may be shown
All from before/index.html: free; weekly, every Tuesday; one short comic of four to six panels; one drawing tip (hands, faces, speed lines, panel borders); how long each comic took, timed on the microwave clock; issues #11 to #14 with their titles; Bram Okafor, dad of two, Leeds, kitchen table; unsubscribe any time. No subscriber count, no quotes, no dates exist, so none are shown.

## Patterns the brand uses on purpose
Checks that look for generic design skip the patterns listed here. Delete the ones that are not deliberate.
Allowed patterns: none

## CSS
Load this before the style's `tokens.css`.

```css
:root {
  --brand-bg: #FFF8EC;
  --brand-bg-alt: #FFFFFF;
  --brand-ink: #1D1B2E;
  --brand-muted: #595663;
  --brand-line: #1D1B2E;
  --brand-accent: #FF6B4A;
  --brand-on-accent: #1D1B2E;
  --brand-teal: #1F8A8A;
  --brand-yellow: #FFD23F;
  --brand-teal-pale: #E4F4F3;
  --brand-yellow-pale: #FFF3C4;
  --brand-dash: #E6DCCB;
  --brand-dark: #1D1B2E;
  --brand-on-dark: #FFF8EC;
  --brand-font-display: "Bricolage Grotesque", system-ui, sans-serif;
  --brand-font-body: Nunito, system-ui, sans-serif;
  --brand-font-mono: ui-monospace, monospace;
  --brand-radius-card: 10px;
  --brand-radius-button: 10px;
  --brand-ease: cubic-bezier(.23, 1, .32, 1);
  --brand-duration: 150ms;
}
```
