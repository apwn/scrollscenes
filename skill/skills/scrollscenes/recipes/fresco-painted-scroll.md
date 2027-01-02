---
name: fresco-painted-scroll
description: A charcoal sketch turns into a finished painting along a slanted edge that follows the scroll. Pick it for a brand that makes something from raw to finished, such as a house, a dish, a collection or a jewel.
style: SS-06
levels: [L4, L5]
beat: transformation
pinned: true
needs: a sketch and a color picture that line up exactly, about 1 KB of script
weight: two pictures, at most 85 KB each on a phone
---
# Painted scroll

## Use it when / Not when
- Use it when something is really being made. The sketch is then its plan, not an effect.
- Not for software screens, and not with two pictures that almost match. A small shift ruins it.

## Build
```html
<section class="fresco" aria-labelledby="fresco-h">
  <div class="fresco-stage">
    <div class="fresco-wall">
      <img class="fresco-sketch" src="/media/sketch.webp" width="1200" height="900" alt="" aria-hidden="true">
      <img class="fresco-color" src="/media/color.webp" width="1200" height="900" alt="The finished stair hall, painted in ochre and green">
    </div>
    <div class="fresco-copy"><h2 id="fresco-h">Drawn in March. Finished in May</h2><p>Every wall starts as a line in charcoal.</p></div>
  </div>
</section>
```
```css
.fresco { background: var(--brand-bg, #efe8da); color: var(--brand-ink, #2b2620); }
.fresco-stage { display: grid; gap: 24px; align-content: center; padding: 64px 28px; }
.fresco-wall { display: grid; width: min(100%, 72rem, 90svh); margin-inline: auto; }
.fresco-wall img { grid-area: 1 / 1; display: block; width: 100%; height: auto; }
.fresco.live { height: 260svh; }
.fresco.live .fresco-stage { position: sticky; top: 0; height: 100svh; box-sizing: border-box; overflow: clip; }
.fresco.live .fresco-color { --edge: calc(var(--q, 0) * 125%); clip-path: polygon(0 0, var(--edge) 0, calc(var(--edge) - 25%) 100%, 0 100%); }
```
```js
const fresco = document.querySelector('.fresco'), color = fresco.querySelector('.fresco-color'), calm = matchMedia('(prefers-reduced-motion: reduce)');
let waiting = false;
function draw() {
  waiting = false;
  const box = fresco.getBoundingClientRect(), p = -box.top / (box.height - innerHeight);
  fresco.style.setProperty('--q', Math.min(1, Math.max(0, (p - 0.15) / 0.6)).toFixed(4));   // the painting rests before it leaves
}
const ask = () => { if (!waiting && fresco.classList.contains('live')) { waiting = true; requestAnimationFrame(draw); } };
const setup = () => { fresco.classList.toggle('live', !calm.matches); ask(); };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); calm.addEventListener('change', setup);
color.decode().then(setup, () => {});          // no color picture, no wash
```
- Make the pair as in [asset-pipeline.md](../references/asset-pipeline.md), section 5: sketch first, then the color pass with the sketch as reference, both with Magnific. Check them with `lock-check.py`.
- The slant (25%) is the brush. 0 is a wipe, more than 40% hides half of the picture for too long.
- For a wet, uneven edge see SS-06. It costs more on a phone.

## Phone
A portrait pair, not a crop of the wide one. The picture stays fully visible with the headline at 390 x 664.

## Still version
The finished painting covers the sketch. Nothing is lost, so the `alt` describes the painting only.

## Check
- Stop at 25, 50 and 75%: lines run through the edge without a jump.
- Do not lazy-load one picture of the pair. Load both or none.
- `weight-check.mjs`: both pictures count.

## Make it yours
Sketch what the brand would really draw: the architect's plan, the pattern of the coat, the chef's plate on paper. Leave one part unpainted until the call to action, and finish it there.
