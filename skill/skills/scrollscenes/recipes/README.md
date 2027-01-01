# Recipe cards

One card, one move. Each is short enough to hand to an agent alone: when to use it, the code, the phone, the still version, and how to check it. A style in [styles/](../styles/index.md) is a whole page. A card is one scene of it.

## Signature moves, for any style
Moves that can carry a page. All fill the screen except the dock, the companion and the before/after. They were built on real pages with 98 to 100 in Lighthouse and no layout shift, then cleaned and tested on their own.

| Card | Level | Beat | Moves | Needs |
|---|---|---|---|---|
| [pinned-stage-world-morph](pinned-stage-world-morph.md) | L3 to L5 | Transformation | One pinned stage turns into world after world: light, colors, words and header with it | A picture per world, landscape and portrait, 2 KB script |
| [paper-tear-mask-wipe](paper-tear-mask-wipe.md) | L3 to L5 | Transformation | The old screen is torn off like paper, the new one is behind it | Two finished screens, 2 KB script |
| [kinetic-display-type](kinetic-display-type.md) | L2 to L5 | Transformation | Giant lines slide in from both sides, stand still, and leave | 3 to 6 words, one heavy font cut, 1 KB script |
| [floating-chapter-dock](floating-chapter-dock.md) | L2 to L5 | Guide | A small pill names the chapter, shows progress, and steps aside | 3 to 5 chapters, 1 KB script |
| [full-bleed-color-finale](full-bleed-color-finale.md) | L2 to L5 | CTA | The accent color grows out of one point and fills the screen | One strong brand color, 1 KB script |
| [photographic-centerpiece-scene](photographic-centerpiece-scene.md) | L3 to L5 | Hook | One object moves inside a real photograph, with its own shadow | A photo, a cutout, a portrait crop, 1 KB script |
| [scroll-companion-object](scroll-companion-object.md) | L2, L3 | Guide | A small object from the product flies down the page, rests at each heading and lands on the button | One small SVG, 2 to 5 short sections, 1 KB script for older browsers |
| [live-before-after](live-before-after.md) | L1 to L5 | Proof | Old and new page as prints, with a link to the living one | Two screenshots per pair, no script |

## Second act, for any style
For the stretch from 50% to 85% of the scroll, where pages tend to fall back into stacked sections. Why it needs a scene: [story-framework.md](../references/story-framework.md), "The second act".

| Card | Level | Beat | Moves | Needs |
|---|---|---|---|---|
| [chapter-sticky-split](chapter-sticky-split.md) | L2 to L5 | Proof | A frame is held while chapters pass, each one wipes its picture in | A picture or product frame per chapter, 1 KB script |
| [interactive-product-bento](interactive-product-bento.md) | L1 to L3 | Guide | Small pieces of the real product that answer a press | Real product states, HTML, 1 KB script |
| [ambient-clip-wall](ambient-clip-wall.md) | L2 to L5 | Proof | Stills that play under the pointer, two at a time on a phone | A still and a short loop per tile, 1 KB script |

## One scene from each style

| Card | Style | Level | Moves | Needs |
|---|---|---|---|---|
| [canopy-layered-parallax](canopy-layered-parallax.md) | SS-01 | L3 to L5 | Three still layers at different speeds | 3 pictures, no script |
| [premiere-chapter-curtain](premiere-chapter-curtain.md) | SS-02 | L2 to L4 | One chapter opens over the last like a curtain | HTML, 1 KB script |
| [world-illustrated-journey](world-illustrated-journey.md) | SS-03 | L3, L4 | A long street or coast passes sideways | 1 to 3 wide drawings, 2 KB script |
| [comic-panel-beat](comic-panel-beat.md) | SS-04 | L2, L3 | Panels land one by one, one prop breaks the frame | Drawings, 1 KB script |
| [light-saas-product-reveal](light-saas-product-reveal.md) | SS-05 | L2, L3 | A list of real UI reorders around one row | HTML, 1 KB script |
| [fresco-painted-scroll](fresco-painted-scroll.md) | SS-06 | L4, L5 | A sketch is painted by the scroll | A matched pair of pictures, 1 KB script |

## Which one?
| The page needs | Start with |
|---|---|
| A centerpiece that changes 3 to 5 times | pinned-stage-world-morph, photographic-centerpiece-scene |
| A turn: old gone, new here | paper-tear-mask-wipe, premiere-chapter-curtain, fresco-painted-scroll |
| One sentence that lands | kinetic-display-type |
| An ending that does not fade out | full-bleed-color-finale |
| A signature on a light L2 page, without cinema | scroll-companion-object |
| Proof | live-before-after, light-saas-product-reveal, ambient-clip-wall |
| A second act instead of stacked sections | chapter-sticky-split from L3 up, interactive-product-bento at L1 and L2 |
| Orientation on a long page | floating-chapter-dock, next to one of the others |

One card is the signature move. The others support it and stay quieter. The dock, the companion, the finale, the before/after, the bento and the clip wall are not pinned, so they do not count against the limit below.

## How to use a card
1. Choose the story beat first (Step 4). A card without a beat is decoration.
2. **At most one pinned card per page at L2, two at L3 and up**, and never two of the same.
3. Copy the code, then change what the last part, "Make it yours", names. An unchanged card fails the uniqueness gate.
4. Replace the variables with the brand's colors and curves. Look up the level's weight cap in [immersion-levels.md](../references/immersion-levels.md).
5. Put each script in its own `<script type="module">` or file. The cards use the same short names.
6. Run the card's own checks, then `qa.mjs`.

## What every card promises
- The plain HTML and CSS show the **final state**. Motion starts only when a script adds `live`, or inside `@supports` for CSS timelines. No script, a broken script or reduced motion leave a complete, readable section.
- All words are HTML text, in reading order.
- Only `transform`, `opacity` and `clip-path` move. Progress comes from the scroll position, so jumping, reloading and scrolling back work.
- The base CSS is the phone. Wider screens are added with `min-width`.
- No library, no WebGL.
- The code of the signature-move and second-act cards was run from the card itself, on a phone and a desktop: down and back up, with reduced motion, without JavaScript, and with a script that never arrives. That was in Chromium: run `cross-browser-check.mjs` on your page for WebKit and Firefox.

The traps we fell into are under **Gotchas** in the same cards. Read them before you change the code.

## Write a new card
The idea of a small instruction file per effect comes from [CrazyGL](https://crazygl.com) by [@ybouane](https://x.com/ybouane/status/2073673092463759383), where every hero ships its own `SKILL.md`. We borrow that format and not the effects. **WebGL heroes are heavy**: a 3D library, shaders and textures can use up a phone's whole budget before the headline appears, and they drain the battery. Look at them for ideas about motion, then rebuild the idea with stills, CSS or SVG. WebGL needs a story reason, a still version and room in the budget.

Copy the parts of an existing card:

```markdown
---
name: <style>-<move>
description: <what it does, and when an agent should pick it>
style: SS-NN | any
levels: [L2, L3]
beat: <hook | tension | guide | transformation | proof | cta>
pinned: true | false
needs: <pictures, script>
weight: <what it adds on a phone>
---
# <Move>
## Use it when / Not when
## Build
## Phone
## Still version
## Gotchas
## Check
## Make it yours
```
Keep all eight front-matter keys and the headings. Only `Gotchas` may be left out. Link the card from a table above.

Mark the code that belongs in the `<head>` with ` ```html head `, and optional code with ` ```html extra `. Keep it under about 110 lines. Test the code in Chromium, WebKit and Firefox (`cross-browser-check.mjs`) before you add it. The front matter is what the planned directory and its MCP server will read, so keep the field names.
