# SS-04 Comic

Illustrated comic journey: panels, captions and a running clock. **Demo:** jungle.dad.

## Level fit
**L3 Story.** For a playful product that must stay lighter, borrow one or two panels inside an L2 page.

**Best for:** newsletters, creators, family or community brands, playful products, kids and parents.

## Structure
1. Panel 1: establishing scene with a caption box and the stakes.
2. Panels 2-5: the story in sequence, with captions, speech bubbles and time stamps.
3. Optional hand-drawn map or index of real content.
4. Signup or CTA staged as an object in the comic world.
5. Final callback panel as the rewarding ending.

## Beats to scenes
- Beats are panels, read top to bottom like a comic page.
- Hook: panel 1 sets the scene and the stakes with a caption.
- Tension: the everyday struggle, told with humour.
- Guide: the turn panel (the laptop opens, the idea starts).
- Transformation: the struggle and small win; humour peaks here. Good screenshot moment.
- Proof: a map or index of real content (issues, projects).
- CTA: signup staged inside the story world (for example a note pinned to a fridge), then a final callback panel.

## Signature touches
Ideas to start from. Step 5 still asks for ONE signature move that only this brand could own.

- Kid doodles or crayon notes over panels.
- A doodle canvas visitors can draw on.
- A countdown or meter tied to the story (for example minutes until the kids wake up).
- A fridge note that gets pinned when someone subscribes.

## References (look, don't copy)
illustrated narrative sites such as Santioni "Notturno", and Chartogne-Taillet's hand-drawn maps.

## Craft defaults
Only for what the brand does not decide. Sizes are desktop / phone in px. Values and fluid sizes are in [tokens.css](tokens.css), other levels in [design-plan.md](../../references/design-plan.md).

| | Default |
|---|---|
| Fonts | Shantell Sans for titles and captions. Text: Nunito Sans or Hanken Grotesk. A hand face for bubbles only |
| h1 | L3, 48 / 32. Captions at body size or one step down, never under 14 px |
| Section padding | 112 / 56 |
| Radii | Panels 8 to 16 px, controls 8 to 12 px |
| Motion | Press 150 ms `--ease-press`. Pop 500 ms `--ease-pop`: the only style that may overshoot. Camera 700 to 900 ms |

## Pitfalls
- Lettering baked into images (keep captions as real HTML text over the art).
- Inconsistent character design between panels.
- Panels too tall on mobile.
- Doodle canvases that block scrolling on touch screens.

## Recipe
1. Write the page as a script: panel, time stamp, caption, bubble. Five to seven panels are enough.
2. Lock a character sheet (face, clothes, props) before drawing any panel, and check each new panel against it.
3. Give the story a meter that runs across all panels (a burning candle, minutes left). It ties the panels together and shows progress.
4. Draw art without lettering. Leave quiet areas for captions, then set captions and bubbles as HTML in the brand's hand or body font.
5. On desktop, let the camera push or pan inside a panel. On phones, stack the panel and its caption.
6. Break the frame once, at the turn: a prop, a doodle or a character leaves its panel.
7. Stage the signup as an object from the story (an airmail letter, a note on the fridge), with a real form inside.
8. End with the first panel's room, changed.

Doodle canvases must let the page scroll on touch: use `touch-action: pan-y` or an explicit draw mode.

Motion values from the demo's brand are in [tokens.css](tokens.css).

## Drawing the panels in code
When there are no illustrations to use, draw the panels as SVG:
1. **Character sheet as functions.** One function per character with parameters for pose and mood. Fix the features that never change (hair, skin, clothes, colors, proportions) as constants, and list them in `storyboard/`.
2. **Figures stand on a floor line.** Give every figure its origin at the feet, so poses line up across panels.
3. **Limbs:** one thick outline stroke with a thinner color stroke on top gives a comic line without doubled paths.
4. **Bubbles and captions are HTML** over the art, never SVG text baked into the drawing. On phones, bubble text is at least 14 px.
5. **Reuse with `<symbol>` and `<use>`**, and style copies with plain class selectors or CSS variables (see build-recipes.md, "Reused SVG and CSS").
6. **Contact sheet:** render every panel and every character pose side by side at the same size and compare them before building the page.
7. Pencil, ink and color states of one drawing are the same geometry with other variables, which suits a "being drawn" signature move.

The fridge note and the doodle canvas are examples from the demo, not defaults. Invent the signature move from this brand.
