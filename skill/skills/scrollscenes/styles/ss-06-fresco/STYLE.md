# SS-06 Fresco

The page is a wall being painted. Each scene starts as a charcoal underdrawing and becomes a finished fresco as the visitor scrolls. The scroll is the brush. **Demo:** ScrollScenes Ceiling.

## Level fit
**L5 Art piece.**

| Good fit | Poor fit |
|---|---|
| Luxury and heritage brands | Dashboards and CRUD tools |
| Boutique hotels and restaurants | Developer docs and utilities |
| Museum, festival and cultural launches | Pages whose main job is a comparison or a signup form |
| Flagship founder stories | Brands with a playful, neon or pixel identity |
| Creative and architecture studios | Pages with no budget for four matched image pairs |

Ask one question before choosing it: **does this brand make something that goes from raw to finished?** A renovation, a recipe, a collection and a product all do. If nothing is being made, the sketch-to-paint idea has no meaning. Use L3 or L4 instead.

## Structure
1. Hero: headline on plaster, with the action as a quiet link in the header, readable before any wash, beside a first panel.
2. Three to five painted panels. Each holds still, is painted by the scroll, and stays finished in view.
3. A dark band for the climax: the widest panel, with the one CTA button on or beside it.
4. Proof, practical details and FAQ on plain plaster, with no painting behind the text.
5. Ending: the opening panel's subject, finished. It rewards and does not ask again.

## Beats to scenes
- Hook: the first drawing, with the promise already readable.
- Tension: what is unfinished, missing or fading, shown as bare plaster and construction lines.
- Guide: the brand's hand or tool enters the drawing.
- Transformation: the widest panel is painted. This is the screenshot moment.
- Proof: details of the finished work, with real facts.
- CTA: the finished wall, and the next step.

## Signature touches
The style's own device is the **pigment wash**: a thin edge in the brand's accent color crosses the panel from left to right, and the finished painting appears behind it.

The device alone is not a signature move, because every Fresco page has it. Step 5 still asks for ONE move only this brand could own. Ideas: what the paintings show being made; an object hidden in every panel; a panel the visitor finishes by hand; a pigment taken from the brand's real material.

## References (look, don't copy)
The source is the craft itself: sinopia underdrawings and buon fresco painting. No live reference site has been measured for this style yet. Run Step 3 for the project and tear down what you find.

## Craft defaults
Only for what the brand does not decide. Sizes are desktop / phone in px. Values and fluid sizes are in [tokens.css](tokens.css), other levels in [design-plan.md](../../references/design-plan.md).

| | Default |
|---|---|
| Fonts | EB Garamond, or Cormorant Garamond 500. Text: Hanken Grotesk or Geist. Geist Mono for labels |
| h1 | 101 / 46, h2 64 / 34. The table under Typography has the values |
| Section padding | 160 / 80, or full-screen panels |
| Radii | Frames 0, controls 8 px |
| Motion | Controls 160 ms `--ease-ui`. Wash 900 ms `--ease-wash`. Entrances 600 ms `--ease-out` |

## Pitfalls
- Choosing it for a brand where nothing goes from raw to finished.
- Drawing and painting that do not line up, or blur used to hide the drift.
- Shipping ScrollScenes' lapis, cream and gold instead of the client's palette.
- Copy placed straight on detailed painting.
- A panel that is only finished after it has left the view.
- Phones downloading the desktop files because of `sizes="100vw"`.

## Recipe

### Palette
#### Reference tokens

Contrast is computed with the WCAG formula.

| Token | Hex | Role | Contrast |
|---|---|---|---|
| `--plaster` | `#F4F1EA` | Main background | ground |
| `--plaster-2` | `#EAE3D5` | Alternate bands | ground |
| `--charcoal` | `#171512` | Text, outer frames | 16.2:1 on plaster |
| `--umber` | `#5E5549` | Secondary text | 6.5:1 on plaster, 5.7:1 on plaster-2 |
| `--line` | `#D2C8B6` | Hairlines, construction lines | decorative |
| `--lapis` | `#2B4BFF` | Wash edge, scroll line, primary CTA, focus ring | 5.2:1 on plaster, 4.6:1 on plaster-2 |
| `--lapis-soft` | `#E3E7FF` | Active control, focus ring on the vault | background |
| `--ochre` | `#9E3B2B` | Sinopia marks, small references | 6.0:1 on plaster |
| `--gold` | `#B88A2E` | 1px fillet, corner ticks | 2.8:1 on plaster, 6.0:1 on vault |
| `--vault` | `#121116` | Climax, unlock or booking band, footer | 16.7:1 with plaster text |

Two limits follow from the numbers:
- Gold is for lines on plaster, never text. It may carry small labels on the vault.
- Lapis reaches only 3.2:1 on the vault. Use it there as a button fill with white text, not as link text.

#### Adapt it to the real brand first

Lapis belongs to ScrollScenes. Do not ship it for someone else. Run the brand audit, then map:

1. **Accent → pigment.** The brand's own primary color replaces `--lapis` and drives the wash edge, CTA and focus ring. Name it after a mineral only if the name is true of the color.
2. **Lightest brand neutral → plaster.** Keep the brand's white if it has one. Do not add cream to a cool brand.
3. **Darkest brand neutral → charcoal and vault.**
4. **One secondary color → ochre.** Leave it out if the brand has only one accent.
5. **Gold is optional.** Keep it only if the brand already uses a metallic or warm accent. Otherwise draw the inner fillet in the brand's line color.
6. **Put the accent into the paintings.** The largest colored area of each finished panel (sky, cloth, water) should be the brand accent. This is what ties the art to the interface.

Recompute contrast after every swap.

### Typography
| Role | Reference font | Size | Line height | Tracking |
|---|---|---|---|---|
| H1 | Cormorant Garamond 500 | `clamp(2.85rem, 7vw, 6.5rem)` | 0.96 | -0.025em |
| H2 | Cormorant Garamond 500 | `clamp(2.125rem, 1.4286rem + 2.857vw, 4rem)` | 1.04 | -0.02em |
| Body | Geist 400 | 17px desktop, 16px mobile | 1.55 | 0 |
| Label | Geist Mono 500, uppercase | 12px | 1.4 | 0.08em |

- If the brand owns a high-contrast serif, use it. Cormorant is the fallback.
- Cormorant has a small x-height. Do not use it below 20px.
- Number panels with Roman numerals in mono: `PANEL II · APPLY THE BRAND`. Only number them when the order matters.
- Define metric-matched fallback faces (`size-adjust`, `ascent-override`) so the font swap does not move the headline.

### Surfaces
- Frames: 0 radius, 1px outer rule, a small gap, then a 1px inner fillet. Registration ticks at the corners.
- Controls: 8px radius, solid fills.
- No glass, glow, purple-blue gradients or drop shadows. The paintings carry the richness.
- One dark band around the climax. The change of ground makes the last panel feel like entering the chapel.

### Matched-pair asset workflow
The effect works only if the drawing and the painting line up to the pixel.

1. **Write the shot list.** Four panels for a normal page, six for the showcase pattern below. Each needs one clear subject and a large area that can take the accent color. Reserve the widest format (16:9) for the climax and use 4:3 for the rest.
   **If a product appears in more than one panel, lock it before you draw any panel:** written details, one approved product sheet, and the sheet as an `image` reference in every prompt below, sketch and color. See "Lock the product" in [asset-pipeline.md](../../references/asset-pipeline.md).
2. **Generate the sinopia first.** Prompt for a charcoal and sepia underdrawing on aged lime plaster, with visible construction lines and no color.
3. **Generate the color pass from it.** In Magnific, pass the approved sketch as an `image` reference to `imagen-nano-banana-3`, plus the product sheet as a second one if there is a product. Ask for the same composition as a finished buon fresco, with every line and object kept in place, and name the brand accent for the main colored area.
4. **Check the lock.** Overlay the pair at 50% opacity and compare edges at the left, center and right. Doubled lines mean the pair has drifted. Regenerate the color pass; do not hide it with blur. A locked pair says nothing about the product: compare it across panels with `product-check.mjs`.
5. **Check the content.** Look for wrong fingers, invented lettering and signatures.
6. **Export both halves at the same crop** in two sizes:

| File | Size | Target |
|---|---|---|
| `panel-N-sketch.webp`, `panel-N-color.webp` | 1200px wide | ≤ 220 KB each |
| `panel-N-sketch-sm.webp`, `panel-N-color-sm.webp` | 720px wide | ≤ 85 KB each |

Get storyboard approval on the sketches before paying for color passes.

#### Serve the small file to phones on purpose

A plain `srcset` with `sizes="100vw"` is not enough. A 390px phone at 3x density asks for 1170 pixels and downloads the 1200px file. Pin the phone source with a media query:

```html
<picture>
  <source media="(max-width: 768px)" srcset="/fresco/pbc-1-canopy-color-sm.webp 720w">
  <img src="/fresco/pbc-1-canopy-color.webp" width="1200" height="900" alt="…" loading="lazy" decoding="async">
</picture>
```

### Showcase pattern: one brand painted across styles
Use this when the page has to show a range: a style library, an agency, a product with several audiences. The demo paints one fictional brand, **Paper Boat Coffee**, in SS-01 to SS-05, then ends on The Spark.

**How it works.** Each panel is a matched pair with a small live website on top. The drawing shows first, with dashed guides where the interface will go. As the wash passes, the painting and the site arrive together.

| `--paint` | What shows |
|---|---|
| Below 0.35 | Charcoal drawing with dashed layout guides |
| 0.45 to 0.95 | Guides are gone; bar, headline, copy and button resolve in that order |
| 1 | Finished fresco with a readable mini-site |

**Rules**

1. **Hold the constants.** Name, logo mark and product are identical in every panel. The demo also hides the logo object in each painting: on a balustrade, a workbench, a map, a saucer and the bags.
2. **Change the style as a whole.** Type, framing and tone move together. A color swap does not count as a new style.
3. **Compose the art for the copy.** Ask for an open area in the prompt (sky, wall, tabletop), then place text there.
4. **Give text its own ground.** Use a solid bar, a card or a scrim. Never put it straight on detailed painting.
5. **Use live text.** Mini-site copy is HTML, never part of the image. Mini-site headlines are paragraphs, so the page keeps one clean heading outline.
6. **Do not fake links.** Mini-site buttons are plain text styled as buttons, so they cannot distract from the page's own CTA.
7. **Say the brand is fictional** in the first panel.
8. **On phones, stack instead of overlaying.** A 4:3 panel is only about 290px tall on a phone. Put the copy above or below the art inside the same frame. Only a centered hero with open sky can stay on top.

Every timed part reads the same variable:

```css
.reveal { --r: clamp(0, (var(--paint) - var(--at)) / .18, 1);
          opacity: var(--r); transform: translateY(calc((1 - var(--r)) * 10px)); }
.wire::before { border: 1px dashed; opacity: clamp(0, 1 - (var(--paint) - .3) / .15, 1); }
```

### Motion
| Token | Value | Use |
|---|---|---|
| `--ease-wash` | `cubic-bezier(.76, 0, .24, 1)`, 900ms | Washes that are not tied to scroll: cards, unlock |
| `--ease-out` | `cubic-bezier(.16, 1, .3, 1)`, 600ms | Entrances |
| `--ease-ui` | `cubic-bezier(.2, .8, .2, 1)`, 160ms | Controls |

#### One variable drives each panel

`--paint` runs from 0 to 1. Everything in the panel derives from it, so the parts cannot drift apart.

```css
.paint__color { clip-path: inset(0 calc((1 - var(--paint, 0)) * 100%) 0 0); }
/* Full-width carrier, so a transform moves the edge instead of `left`. */
.paint__edge  { position: absolute; inset: 0; border-left: 2px solid var(--lapis);
                transform: translateX(calc(var(--paint, 0) * 100%)); }
.cornice path { stroke-dasharray: 1; stroke-dashoffset: calc(1 - var(--paint)); } /* pathLength="1" */
.row          { --on: clamp(0, (var(--paint) - var(--at)) * 14, 1); }
```

#### Rules

1. Drive `--paint` from native scroll with one passive listener and `requestAnimationFrame`. Ease toward the target and stop the loop when it settles.
2. On large screens, hold the panel with `position: sticky` while it is painted. Never intercept the wheel or touch.
3. Finish the painting before the panel leaves the view. Visitors must see the completed fresco at rest.
4. Give every panel a labelled range input, and let people drag the painting itself with `touch-action: pan-y`. A manual scrub holds until the visitor scrolls on.
5. Animate `transform`, `opacity`, `clip-path` and `stroke-dashoffset` only.
6. The climax gets one extra beat after 85%: a gold halo line and a single pulse on the CTA. Nothing loops.

#### Fallbacks

- The CSS default is `--paint: 1`. JavaScript lowers it. If the script never runs, the finished fresco shows.
- With `prefers-reduced-motion: reduce`, set `--paint` to 1, remove sticky holds and turn off transitions. The range input still works because the visitor controls it.

### Mobile composition
A phone is a chapel wall, not a small ceiling.

- One column in this order: label, headline, full-bleed painting, slider, body copy, live notes.
- No sticky holds and no side rail. Paint as the panel travels from 80% to 20% of the viewport height.
- Keep the 4:3 frame. Do not crop to portrait, because both halves were composed together.
- Move the climax CTA onto the lower edge of the frame so it does not cover the hands or focal point.
- Check at 360 and 390px: no horizontal overflow, targets at least 44px tall.

### Weight budget
These are tighter than the L5 caps, because still images do not need the full allowance.

| Part | Budget |
|---|---|
| Mobile first load | target ≤ 1.0 MB |
| Mobile total after a full scroll | ≤ 2.0 MB |
| Matched pairs, mobile | ≤ 0.13 MB per pair on average (the demo's six pairs use 0.77 MB) |
| HTML, CSS and JS, compressed | ≤ 60 KB |
| LCP / CLS | < 2.5 s / < 0.1 |

Lazy-load every panel after the first. Reuse panel images in the hero, dial and cards instead of adding new ones.

## Checks for this style
- [ ] The accent, neutrals and type come from the client's brand audit.
- [ ] The sketch-to-paint idea means something for this brand.
- [ ] Every pair passes the 50% overlay check.
- [ ] Headline and CTA are readable at first paint, before any wash.
- [ ] Each panel is fully painted while still in view, on phone and desktop.
- [ ] Slider works with keyboard, mouse and touch.
- [ ] Reduced motion and no-JS both show finished frescoes.
- [ ] Phones download only the `-sm` files, confirmed in the network log.
- [ ] Showcase pattern: the logo object is findable in every painting, and no copy covers it.
- [ ] Uniqueness gate: with the logo covered, the page could not belong to another brand.

## Generated or delivered art: checklist
Run this on every pair, whether you generated it or the client delivered it. Do it before the story is fixed, because the art decides what the copy may claim.
- [ ] **Lock:** `python3 <skill>/scripts/lock-check.py sketch color [...]` passes, and the 50% overlay shows no doubled lines.
- [ ] **Content:** hands, fingers, invented lettering, signatures.
- [ ] **Same product in every panel:** `product-check.mjs` was run with the approved product sheet, and every fixed detail (shape or cut, setting, prong count, band, metal) has a "yes" for every panel. A pair can line up perfectly and still show a different object than the panel before.
- [ ] **Light and plaster:** light from one direction; sample the plaster color of each image and set the page ground from it, with a soft fade where they meet.
- [ ] **If a pair fails and cannot be regenerated:** crop both halves the same way, fade the bad area into the plaster, or drop the panel. Tell the client. Never let the copy claim something the picture does not show.
- [ ] **Credits:** write `scrollscenes/credits.md` with, for each image, the source or model, the prompt, the date and the license or terms. If generated pictures show a real product, say on the page that they are illustrations.
- [ ] **Originals:** keep the full-size originals (2k) for large and 2x screens.

## More composition notes
- **Wash in the brand's shape:** the wash may open in a shape from the brand (the outline of its stone, a leaf, a doorway) instead of left to right. Trace the shape, scale it from its center with the scroll, and scale far enough that every corner is covered at the end.
- **First panel:** at scroll 0 the hero panel is already on screen. Start it as a sketch (or let the visitor paint it), not half painted.
- **Finished together:** a panel is finished while its headline is still on screen. On phones the climax may need to finish earlier than 20% of the viewport height.
- **Phone crop of a wide climax:** a 16:9 panel is small on a phone. An identical crop of both halves keeps the lock and is allowed.
- **Edges:** the plaster of a painting may fade into the page with two crossed mask gradients instead of a frame.
- Grid columns that hold a wide painting need `minmax(0, 1fr)`, or the painting pushes the text off a phone.
- Numbered capital labels above headings ("PANEL II") are optional. Leave them out if they read as decoration; anti-slop.md warns about them.
- Warm plaster with a serif is close to a common default. Make the paintings, the accent and the signature move carry the brand.
