# Design plan: The Lunchbox Post

- Mode: Upgrade
- Level: L3 Story. A creator's newsletter is bought for its voice, and nobody arrives to compare features.
- Style: SS-04 Comic. The product is a comic, the voice is playful.
- Signature move: Only The Lunchbox Post could do this, because Bram really times every comic on the microwave clock and promises it fits in twenty minutes. Scrolling runs the microwave from 20:00 to 00:00 while a blank sheet is pencilled, inked and colored, panel by panel. At 00:00 it says "Ding!" and the smoke leaves its panel. Scene 3, tied to scroll, works backwards too.
- Quiet parts: scenes 4 to 6 stand still, apart from one line drawing. No reveals, no parallax, no wobble. Yellow is used as a ground only in scene 3.

## Color
- Kitchen paper #FFF8EC: page ground, wall, sheet
- School-run ink #1D1B2E: text, every outline, header, the kitchen at the end
- Jam coral #FF6B4A: the button, "Post", burst, dog collar, small child's top
- Bram's jumper #1F8A8A: Bram, links, the lunchbox
- Microwave yellow #FFD23F: ground of scene 3, tall child's raincoat, clock digits
- Tints from the old cards: #E4F4F3, #FFF3C4, #FFFFFF. Mixed for drawings: skin #B9785A, wood #E9B878, pencil #7FB4B8, night #2B2942, #3A3856

## Type
- Display: Bricolage Grotesque 800, h1 60 / 36 px, h2 48 / 32 px, normal tracking
- Text: Nunito 400, 18 / 17 px, line height 1.6. Captions and bubbles Nunito 800
- Third role, only if needed: none. Clock digits are the display font with tabular figures

## Wireframes
```
1 HERO  PHONE 390               DESKTOP 1440
+--------------------+          +------------------------------------------+
| logo       [20:00] |          | logo       links     [20:00]  [CTA]      |
| H1 four lines      |          | +--caption box---+   window    microwave |
| text               |          | | H1 three lines |  kid A   BRAM   20:00 |
| [CTA]              |          | | text  [CTA]    |  blank sheet, table   |
| kitchen, tall crop |          | +----------------+  dog       kid B      |
+--------------------+          +------------------------------------------+

3 TURN + SCREENSHOT MOMENT (pinned, yellow)
+--------------------+          +------------------------------------------+
| H2 two lines       |          | H2 three lines      |  sheet, 2 x 2       |
| [microwave 00:00]  |          | [microwave 00:00]   |  panels, drawn by   |
|  step text  Ding!  |          |        Ding!        |  scroll; smoke      |
| sheet 2 x 2 panels |          | step text           |  leaves panel 2     |
| [CTA, sticky]      |          |                     |                     |
+--------------------+          +------------------------------------------+
MOVES: three passes per panel, pen at the edge, clock digits.

7 ENDING
+--------------------+          +------------------------------------------+
| H2                 |          |  kitchen of scene 1, lights off           |
|  __lid_________    |          |        ____open lid______                 |
| | sheet: label  |  |          |  H2   | sheet: label, field [CTA] |       |
| | field  [CTA]  |  |          |       |___ lunchbox ______________|       |
+--------------------+          +------------------------------------------+
```

## Motion
| What moves | Why | Trigger | Property | Duration and easing | With reduced motion |
|---|---|---|---|---|---|
| Pencil, ink and color passes, four panels each | Signature: the comic gets made | Scroll in scene 3 | clip-path | follows scroll, linear | finished strip, normal section |
| Clock digits, header and microwave | Shows that the twenty minutes are enough | Scroll in scene 3 | text | follows scroll | 00:00 in the scene |
| Pen at the drawing edge | Says who does it | Scroll in scene 3 | transform | follows scroll | hidden |
| Ding burst and escaping smoke | Marks the end of the clock | last 8% of scene 3 | transform, opacity | 500 ms, --ease-pop | shown |
| Speed lines behind the shoe in the drawing tip | The tip is about speed lines | enters view, once | stroke-dashoffset | 700 ms, --ease-draw | shown |
| Lunchbox lid | Answers the sign-up | form sent | transform | 800 ms, --ease-camera | closed at once |
| Button press | Feedback | press | transform, box-shadow | 150 ms, --ease-press | color only |

## Assets and weight
| Asset | Source | Phone | Desktop |
|---|---|---|---|
| Bricolage Grotesque variable | brand | 75 KB | 75 KB |
| Nunito variable | brand | 38 KB | 38 KB |
| HTML with inline SVG, CSS, JS | drawn in code | 30 KB | 30 KB |
| og.png, not loaded by visitors | screenshot | 0 KB | 0 KB |

Expected mobile first load: 145 KB, cap for this level: 1024 KB

## Generic-default review
- Would I produce this plan for any similar brief? The first draft said yes for two parts. Layout: scene 4 was again three equal cards, now it is one letter with a large comic and two smaller parts. Ending: a note pinned to a fridge is the style file's own example, so it became a lunchbox, which is the name of the letter. Color and type are the brand's.
- Patterns from anti-slop.md in this plan, and why each one stays or goes: identical cards went. Numbered labels stay only as real issue numbers. Eyebrow labels: "Past issues" and "About Bram" stay as normal-case labels, because old visitors and the menu use these words. Reveal-everywhere is not used.
- Could a competitor use it by swapping name and colors? No. The microwave, the twenty minutes, the toast issue and the lunchbox are this letter's own facts. Without them nothing on the page would make sense.
