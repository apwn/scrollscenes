---
name: chapter-sticky-split
description: A large picture or product frame stays in place while three or more chapters of text scroll past it, and each chapter wipes its own picture into the frame. Pick it for the second act of an L2 to L5 page, where sections would otherwise start to stack.
style: any
levels: [L2, L3, L4, L5]
beat: proof
pinned: true
needs: one picture or HTML product frame per chapter, with a square crop for phones, 1 KB script
weight: nothing in the first load. One picture per chapter when the frame comes near
---
# Chapter split with a held frame

## Use it when / Not when
- Use it between 50% and 85% of the scroll, when several facts belong to **one** thing: a building, a product, a day. `white-desert` and `scout-motors` in the directory hold a stage through this stretch, on the desktop and on the phone.
- Not for facts that have nothing in common, and not with one picture for all chapters. Then the frame holds, but nothing happens in it.

## Build
```html
<section class="split" aria-labelledby="split-h" style="--n: 3">
  <h2 id="split-h">So every part of it comes from here</h2>
  <div class="split-in">
    <div class="chapter" style="--i: 1">
      <figure><picture><source media="(max-width: 799px)" srcset="/media/stone-s.webp" width="1000" height="1000"><img src="/media/stone.webp" width="1400" height="1400" loading="lazy" decoding="async" alt="The dry stone wall of the hut, half built"></picture></figure>
      <div class="chapter-in"><h3>Stone from the ridge</h3><p>Carried down by hand, laid without mortar.</p></div>
    </div>
    <div class="chapter" style="--i: 2">
      <figure><picture><source media="(max-width: 799px)" srcset="/media/larch-s.webp" width="1000" height="1000"><img src="/media/larch.webp" width="1400" height="1400" loading="lazy" decoding="async" alt="The same wall with a larch roof on it"></picture></figure>
      <div class="chapter-in"><h3>Then larch from the valley</h3><p>Cut in winter, when the wood is dry.</p></div>
    </div>
    <div class="chapter" style="--i: 3">
      <figure><picture><source media="(max-width: 799px)" srcset="/media/stove-s.webp" width="1000" height="1000"><img src="/media/stove.webp" width="1400" height="1400" loading="lazy" decoding="async" alt="The finished hut, smoke over the chimney"></picture></figure>
      <div class="chapter-in"><h3>Until the stove is lit</h3><p>It has not gone out in October since.</p></div>
    </div>
  </div>
</section>
```
```css
.split { padding: 80px 28px; }
.split h2, .split h3, .split p { margin: 0; }
.chapter { display: grid; gap: 24px; margin-top: 48px; }
.chapter figure { margin: 0; aspect-ratio: 1; overflow: clip; }
.chapter img { display: block; width: 100%; height: 100%; object-fit: cover; }
.chapter-in { display: grid; gap: 16px; align-content: center; max-width: 34rem; }

.split.live .split-in { display: grid; grid-template-columns: minmax(0, 1fr); margin-top: 48px; }
.split.live .chapter { display: contents; }                                       /* frames and texts share one grid */
.split.live figure { grid-area: 1 / 1 / span var(--n) / auto; position: sticky; top: var(--split-top, 0px); z-index: 1; height: 46svh; aspect-ratio: auto; margin-inline: -28px; }
.split.live .chapter-in { grid-area: var(--i) / 1; align-content: start; min-height: 54svh; padding: 32px 0; }
.split.live .chapter:first-child .chapter-in { margin-top: 46svh; }               /* the words start under the frame, in a band of their own */
@media (min-width: 800px) {
  .chapter { grid-template-columns: 1.2fr 1fr; gap: 64px; }
  .split.live .split-in { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); column-gap: 64px; }
  .split.live figure { top: 10svh; height: 80svh; margin: 0; }
  .split.live .chapter-in { grid-column: 2; align-content: center; min-height: 100svh; }
  .split.live .chapter:first-child .chapter-in { margin-top: 0; }
}
```
```js
const split = document.querySelector('.split'), frames = [...split.querySelectorAll('figure')], texts = [...split.querySelectorAll('.chapter-in')];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width: 800px)'), clamp = n => Math.min(1, Math.max(0, n));
let waiting = false;
function draw() {
  waiting = false; if (!split.classList.contains('live')) return;
  const start = wide.matches ? 0.6 : 0.9, t = texts.map(e => clamp((innerHeight * start - e.getBoundingClientRect().top) / (innerHeight * 0.3)));   // read first, then write
  frames.forEach((f, i) => { if (i) f.style.clipPath = `inset(${((1 - t[i]) * 100).toFixed(2)}% 0 0)`; });   // the next picture comes up with its words
}
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
const setup = () => { split.classList.toggle('live', !calm.matches); if (calm.matches) frames.forEach(f => f.removeAttribute('style')); ask(); };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); calm.addEventListener('change', setup);
setup();
```

## Phone
The frame holds the top 46% of the screen and the words pass below it, so it never covers a line that cannot be read. Square crops, because the frame is nearly square there. Check 390 x 664: a chapter longer than the band under the frame has to be cut.

## Still version
Every chapter with its own picture, one below the other, in reading order.

## Gotchas
- `overflow: hidden` on any parent kills the sticky frame. Use `overflow: clip`.
- No `content-visibility: auto` on the section: the browser would skip painting frames behind a closed `clip-path`.
- A fixed header covers the top of the frame on a phone. Set `--split-top` to its height and take the same height off the `46svh`.

## Check
- `ambition-check.mjs` says "a stage is held" for the desktop **and** the phone.
- Stop anywhere: the frame shows the picture of the words that are being read.
- Reload in the middle, press End, scroll back up.

## Make it yours
Keep the same camera in every picture, so one thing changes and not the subject. For software, put real HTML product UI into the frames instead of pictures. Replace the wipe with an edge from the brand: a blind, a tide line, a page.
