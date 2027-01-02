---
name: canopy-layered-parallax
description: Three still layers of one landscape move at different speeds, so a place gets depth without video. Pick it for an opening or a change of place in a hospitality, travel or product-of-a-place story.
style: SS-01
levels: [L3, L4, L5]
beat: hook
pinned: false
needs: one background picture, two cutouts with transparency, no script
weight: about 150 to 250 KB on a phone if each layer meets its target
---
# Layered parallax

## Use it when / Not when
- Use it when the place is the promise, and the visitor should feel they are entering it.
- Not when there is only one flat photo. Cutting it up shows. Not in every section: once or twice per page.

## Build
```html
<section class="canopy" aria-labelledby="canopy-h">
  <div class="canopy-view" aria-hidden="true">
    <img class="canopy-back" src="/media/back.webp" width="1600" height="1100" alt="">
    <img class="canopy-mid" src="/media/mid.webp" width="1600" height="1100" alt="">
    <img class="canopy-front" src="/media/front.webp" width="1600" height="1100" alt="">
  </div>
  <div class="canopy-copy"><h2 id="canopy-h">Then the river calls you down</h2><p>Eleven minutes on foot, always in the shade.</p></div>
</section>
```
```css
.canopy { position: relative; min-height: 100svh; display: grid; align-items: end; overflow: clip; background: var(--brand-dark, #0d1a14); color: var(--brand-on-dark, #f3f1e7); }
.canopy-view { position: absolute; inset: 0; }
.canopy-view img { position: absolute; left: 0; top: -12%; width: 100%; height: 124%; object-fit: cover; }  /* 12% spare on each side */
.canopy::after { content: ""; position: absolute; inset: 40% 0 0; background: linear-gradient(transparent, rgb(8 16 12 / .8)); }
.canopy-copy { position: relative; z-index: 1; padding: 24px 28px 64px; max-width: 36rem; }
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .canopy { view-timeline: --canopy block; }
    .canopy-view img { animation: canopy-drift 1ms linear both; animation-timeline: --canopy; }
    .canopy-back { --far: 7%; }  .canopy-mid { --far: 2%; }  .canopy-front { --far: -8%; }
  }
}
@keyframes canopy-drift { from { transform: translateY(calc(var(--far) * -1)); } to { transform: translateY(var(--far)); } }
```
- Far things follow the page (positive `--far`), near things run ahead of it (negative). A percentage is of the layer's own height, so 8% of 124% stays inside the 12% spare. Raise one and you must raise the other.
- Light and haze get weaker toward the front. Three layers are enough.

## Phone
Export a portrait set with the subject large, in `<picture>`. Drop the middle layer if the weight is tight.

## Still version
The three layers line up as one finished picture at rest. Compose them that way first.

## Check
- At the top, the middle and the bottom of the scene no layer shows its edge.
- The text has 4.5:1 contrast against the brightest part behind it.
- If the scene is the hero, only the background is preloaded, and the headline does not wait for it.

## Make it yours
Replace the layers with what only this place has: its own tree, roofline or shore. Let one thing cross from layer to layer, such as the lamp that hangs in the hero and is lit at the end.
