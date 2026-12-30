# Design plan: The Verel Emerald

- Mode: New
- Level: L5 Art piece. A flagship launch of an object that is bought for how it feels. The client asked for it.
- Style: SS-06 Fresco, set by the client. It fits: the product goes from raw to finished.
- Signature move: Only Maison Verel could do this, because its first emerald is cut by hand from rough to an emerald cut, and the paint takes the shape the stone has at that moment. In every scene the stone is the only thing in color. Scrolling scales the stone's own outline outward and the color leaves it: a rough edge in scene 1, half cut in 2, eight clean corners in 3. In scene 4 the finished cut opens with its gold facet lines, runs past the picture and turns the whole room emerald: the picture becomes the table of an emerald cut and the screen around it its step facets. Trigger: native scroll, a slider, or a drag on the painting.
- Quiet parts: facts, questions and form are plain text on one ground. No other scroll effects, no reveals on text, no cards.

## Color
- Lime plaster #E9E1D1: the page, the wall
- Second coat #DED4C0: questions
- Cutter's ink #17221D: text
- Underdrawing sepia #594B3D: secondary text
- Verel emerald #0F5C45: action, wash edge, focus
- Velvet shadow #0A2B21: the room in scene 4, the ending
Tints: line #BFB29B, text on dark #F3EDE0, muted text on dark #B7C4B8, ring gold #C29A4B (lines on velvet only), pressed emerald #0B4735, facet greens #1B6D54 to #061C15, error text #F5B7A5

## Type
- Display: Verel Roman (Marcellus subset) 400, h1 76 / 44 px, h2 60 / 36 px, tracking -0.02em
- Text: Alegreya Sans 400 and 500, 20 / 18 px, line height 1.5

## Wireframes
Hero
```
DESKTOP 1440x900                               PHONE 390
+--------------------------------------------+ +--------------------+
| <> Maison Verel       [Request a private..]| | <> Maison Verel    |
| H1 The Verel Emerald                       | | H1, four lines     |
| starts as a             drawing, no box    | | subline            |
| rough stone.          /##\  <- only the    | | drawing, full      |
| subline  [CTA]        \##/     stone green | | width, green stone |
| paint it: ---<>----  ====bench, sketch==== | | [CTA bar, fixed]   |
+--------------------------------------------+ +--------------------+
```
Signature move and screenshot moment (scene 4)
```
DESKTOP: room starts as plaster, ends emerald   PHONE: same, one column
+############################################+ +####################+
|## +--------------------------------------+#| |#+----------------+#|
|## | The colour was    \   gold facet /   |#| |#| The colour was |#|
|## | in the stone       \  lines     /    |#| |#| in the stone.. |#|
|## | all along.          [ ring in box ]  |#| |#| [ring, cropped]|#|
|## | [CTA]              /             \   |#| |#+----------------+#|
|## +--------------------------------------+#| |#[CTA bar]          |
+############################################+ +####################+
```
Ending
```
+--------------------------------------------+ +--------------------+
| velvet  rough stone, painted  | H2 Come and| | stone + gold cut   |
|         gold outline of the   | see it ... | | H2                 |
|         cut drawn inside      | form [CTA] | | form [CTA]         |
+--------------------------------------------+ +--------------------+
```

## Motion
| What moves | Why | Trigger | Property | Duration and easing | With reduced motion |
|---|---|---|---|---|---|
| Color leaves the stone (scenes 1 to 4) | Shows the change from raw to finished | Scroll, slider, drag | clip-path, transform | follows the scroll, eased | Finished painting, slider still works |
| Room turns emerald (scene 4) | The turn of the story | same value | clip-path | same | Room is emerald |
| Gold facet lines (scene 4) | Shows that the shape is the cut | same value | transform, opacity | same, gone at the end | No lines. The facets of the room are there |
| Stone in the header is cut | Thread and progress | Page scroll | clip-path | follows the scroll | Finished cut |
| Cut fills in the ending | Answers the request | Form success | opacity | 900 ms wash curve | Instant |
| Button hover and press | Feedback | Pointer | background, transform | 160 ms | Color only |

## Assets and weight
| Asset | Source | Phone | Desktop |
|---|---|---|---|
| Panel 1 pair | Magnific, delivered | 49 KB | 172 KB |
| Panel 2 pair | Magnific, delivered | 93 KB, lazy | 297 KB, lazy |
| Panel 3 pair | Magnific, delivered | 70 KB, lazy | 226 KB, lazy |
| Panel 4 pair | Magnific, phone file cropped from the 1200w | 85 KB, lazy | 71 KB, lazy |
| Fonts, 3 files | Google Fonts, OFL, subset | 40 KB | 40 KB |
| HTML, CSS, JS | written here | about 15 KB | about 15 KB |

Measured after the build: mobile first load 344 KB. Chromium loads the lazy panels at once on this short page. Cap for this level: 1536 KB. Expected mobile first load before the build was 110 to 270 KB.

## Generic-default review
- Would I produce this plan for any similar brief? Color: partly. Warm plaster with a serif is what many careful pages use now. It stays because it is the ground of the client's own paintings, but I took out the terracotta, the gold on plaster and the alternate cream bands, and the page has one color. Type: my first plan had Cormorant, the usual luxury choice. I changed it to a chiselled roman. Layout: my first plan was picture left, text right, repeated in frames. I changed it to drawings that dissolve into the page, with the text on the empty plaster inside each picture. Signature move: the first plan was the left to right wash with an emerald edge, which every Fresco page has. I changed it to the outline of the stone.
- Patterns from anti-slop.md in this plan, and why each one stays or goes: small capital labels and Roman numerals above the headings are in the SS-06 recipe. They go, because the headlines already tell the order. No accent word, no arrows, no cards, no reveals.
- Could a competitor use it by swapping name and colors? No. The wash is traced from this stone in four stages. A house without a cut stone has no outline to open.
