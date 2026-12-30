# Credits

| Asset | Source | How | License |
|---|---|---|---|
| panel-1 to panel-4, sketch and color | Magnific, model imagen-nano-banana-3, 2k | Delivered by the client. Sketches prompted as charcoal and sepia underdrawings on aged lime plaster. Each color pass was generated from its sketch as image reference, as a finished buon fresco with #0F5C45 as the main color. The exact prompts were not delivered | Terms of the client's Magnific account. Not checked: the client confirms commercial use |
| panel-4-*-phone.webp | Cropped from the 1200w files, 600x676 from x 570, both halves the same | src/crop-climax.cjs | as above |
| og.jpg | Screenshot of scene 4 | src/capture.cjs og | as above |
| Verel Roman | Subset of Marcellus by Astigmatic, renamed because of the reserved font name | Google Fonts, fonttools | SIL OFL 1.1, src/fonts/Marcellus-OFL.txt |
| Alegreya Sans 400, 500 | Huerta Tipografica | Google Fonts, fonttools | SIL OFL 1.1, src/fonts/AlegreyaSans-OFL.txt |
| Stone mark, facets, gold lines, favicon | Drawn in code for this page | src/, build.mjs | made here |

## Checks on the generated art
- Lock: best match at 0 px shift, left, center and right, for all four pairs.
- Hands: finger count and joints are plausible in panels 2 and 3. No lettering, no signatures.
- Continuity: NOT consistent. Panel 3 shows a plain four-prong ring, panel 4 a ring with scrollwork and double claws. The stone in panel 2 is nearly round. Regenerate before launch.
- Light: panel 2 has a window shadow on the right that the others do not have. Hidden with a long fade.
- Sketch style: panels 2 and 4 are red chalk, 1 and 3 are sepia and grey. The loupe in the sketch of panel 1 already has some brass color.

- 30 Dec 2026, ring fix: product sheet made from panel 4 (Magnific imagen-nano-banana-3). Panel 3 colour regenerated with that sheet as reference, then only the ornate setting was composited onto the original panel 3 so the stone stays in the tweezers. The panel 3 sketch still shows the plain ring.

- 30 Dec 2026, panel 3 sketch: redrawn locally, with no Magnific credits. The ring lines were taken from the fixed colour panel and drawn back in the sketch style, so the sketch now has the scrollwork shoulders and paired claws. The stone stays in the tweezers. Lock-check against the colour panel: PASS, shift (0,0), correlation 0.74 / 0.74 / 0.81. Panel 1 still shows only the band, and the stone in panel 2 is still rounder than the emerald cut.
