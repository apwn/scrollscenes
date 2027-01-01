---
name: paper-tear-mask-wipe
description: The first screen is a sheet of paper that the scroll rips off, along a jagged edge with fibres and a shadow, and another world was under it. Pick it for the turn of a story about change, print, letters or leaving something behind.
style: any
levels: [L3, L4, L5]
beat: transformation
pinned: true
needs: two finished screens, 2 KB script, no picture for the paper
weight: none beyond the two screens
---
# Paper tear

## Use it when / Not when
- Use it once, where the old way ends. What is under the paper must be worth the violence: a different place, light and voice.
- Not as a transition between sections, and not for a brand that has nothing to do with paper or change.

## Build
```html
<div class="tear">
  <section class="paper">
    <i class="shade far" aria-hidden="true"></i><i class="shade near" aria-hidden="true"></i><i class="fiber" aria-hidden="true"></i>
    <div class="sheet"><div class="sheet-in"><h1>Every page looks like the last one</h1><p>So we took the paper off.</p><a href="#how">See what is under it</a></div></div>
  </section>
  <section class="under" id="how"><img src="/media/under.webp" width="2000" height="1250" alt="A stone house above the sea"><div class="under-in"><h2>There was a house here all along</h2><p>Same walls, no wallpaper.</p></div></section>
</div>
```
```css
.paper, .sheet { background: #f4f1ea; color: #111215; }
.sheet, .under { display: grid; min-height: 100vh; min-height: 100svh; }
.sheet-in { align-self: center; padding: 96px 24px; max-width: 52rem; }
.sheet-in a { color: inherit; }
.under { position: relative; align-items: end; overflow: clip; background: #1c2a35; color: #fff; }
.under img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.under::after { content: ""; position: absolute; inset: 45% 0 0; background: linear-gradient(transparent, rgb(8 12 20 / .8)); }
.under-in { position: relative; z-index: 1; padding: 64px 24px; }
.shade, .fiber { display: none; }

.tear.live { display: grid; height: calc(100vh + 170vh); height: calc(100lvh + 170svh); overflow: clip; }
.live > .paper, .live > .under { grid-area: 1 / 1; position: sticky; top: 0; height: 100vh; height: 100lvh; }
.live > .paper { z-index: 2; background: none; pointer-events: none; transform-origin: 0 0; }        /* the empty box must not take clicks */
.live .sheet, .live .shade, .live .fiber { position: absolute; inset: 0 -10vw 0 0; }               /* 10% wider than the screen: tilting never shows an edge */
.live .sheet { pointer-events: auto; }
.live .sheet-in { max-width: min(52rem, 100vw); margin-bottom: calc(100lvh - 100svh); }
.live .under-in { margin-bottom: calc(100lvh - 100svh); }
.live .tearing :is(.shade, .fiber), .live > .tearing :is(.shade, .fiber) { display: block; }
.live > .tearing, .tearing .sheet { will-change: transform, clip-path; }
.fiber { background: #fffdf8; }                       /* the torn inside of paper is lighter than its face */
.near { background: rgb(20 14 8 / .3); }  .far { background: rgb(20 14 8 / .12); }
```
```js
const tearBox = document.querySelector('.tear'), paper = tearBox.querySelector('.paper'), under = tearBox.querySelector('.under img');
const [far, near, fiber, sheet] = ['.far', '.near', '.fiber', '.sheet'].map(s => paper.querySelector(s));
const moving = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 35em)'), clamp = n => Math.min(1, Math.max(0, n));

/** One edge for the whole visit. A fixed seed instead of Math.random(), so scrolling back closes the same tear. */
function makeEdge(points) {
  let seed = 7, bends = [0, 0.4, -0.5, 0.3, 0], lip = 0.5;                                  // the large bends, drawn by hand
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let amp = 0.34; bends.length < points; amp *= 0.56) bends = bends.flatMap((v, i) => (i ? [(bends[i - 1] + v) / 2 + (rnd() - 0.5) * 2 * amp, v] : [v]));
  return bends.map((bend, i) => {
    lip = clamp(lip + (rnd() - 0.5) * 0.95);
    return { x: clamp((i + (rnd() - 0.5) * 0.7) / (bends.length - 1)), bend: bend + (rnd() - 0.5) * 0.13, lip: 0.08 + lip * 0.92 };
  });
}
let W = 0, H = 0, edge = [], waiting = false;
function tear(t) {
  const on = t > 0 && t < 1;
  paper.classList.toggle('tearing', on);
  if (!on) { [paper, fiber, near, far].forEach(e => e.removeAttribute('style')); sheet.style.clipPath = t ? 'polygon(0 0, 0 0, 0 0)' : ''; return; }
  const phone = W < 700, rise = H * (phone ? 0.34 : 0.62), amp = Math.min(64, W * 0.075), lip = phone ? 17 : 34, wide = W * 1.1;
  const top = H + rise + amp * 1.6 - t * (H + rise + amp * 1.6 + 140);                       // starts below the screen, ends above it
  const cut = (offset, fray) => 'polygon(0 -300px, ' + wide + 'px -300px' + edge.toReversed().map(e => `, ${(e.x * wide).toFixed(1)}px ${(top - rise * e.x * 1.1 + e.bend * amp + offset + e.lip * fray).toFixed(1)}px`).join('') + ')';
  sheet.style.clipPath = cut(0, 0); fiber.style.clipPath = cut(2, lip); near.style.clipPath = cut(8, lip); far.style.clipPath = cut(24, lip);
  const turn = 2.2 * t * t;                                                                  // the sheet lifts, and moves left so no gap opens there
  paper.style.transform = `translateX(${(-Math.sin((turn * Math.PI) / 180) * H).toFixed(1)}px) rotate(${-turn.toFixed(3)}deg)`;
}
function draw() {
  waiting = false;
  if (!tearBox.classList.contains('live')) return;
  const box = tearBox.getBoundingClientRect(), p = clamp(-box.top / (box.height - H)), t = clamp((p - 0.05) / 0.7);
  tear(t); under.style.transform = `scale(${(1.14 - 0.14 * t).toFixed(4)})`;
}
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
const setup = () => {
  tearBox.classList.toggle('live', moving.matches);
  if (!moving.matches) { [paper, sheet, under].forEach(e => e.removeAttribute('style')); paper.classList.remove('tearing'); }
  W = tearBox.clientWidth; H = paper.offsetHeight; edge = makeEdge(W < 700 ? 65 : 129); draw();
};
paper.addEventListener('focusin', () => { if (moving.matches && paper.getBoundingClientRect().top <= 0 && sheet.style.clipPath) scrollTo({ top: tearBox.offsetTop, behavior: 'instant' }); });
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', setup); moving.addEventListener('change', setup);
setup();
```
- The order from the back: far shadow, near shadow, fibre, sheet. The three behind it use the same edge, a little lower and with a frayed lip.
- If this is the hero, add `live` in the `<head>` as in [pinned-stage-world-morph](pinned-stage-world-morph.md), or the layout jumps when the script arrives.

## Gotchas
- **Never put `content-visibility: auto` on or inside anything a `clip-path` opens.** Chrome skips what is clipped away and the tear opens on an empty screen. `visual-qa.mjs` fails it.
- `Math.random()` per frame makes the edge boil. Build it once.
- A sheet of exactly 100% width shows a wedge of nothing on the right as soon as it tilts.
- Clear the `clip-path` at 0 and empty it at 1. A polygon with 129 points that nobody sees still costs paint time.

## Phone
Half the points, a flatter tear and a shorter lip, as in the code. 140svh of run is enough.

## Still version
The sheet, then the world under it, as two normal sections.

## Check
- Stop at 25, 50 and 75%: it looks like paper and not like a zigzag. Zoom in on the edge.
- Scroll up: the same tear closes. Compare two screenshots at the same position.
- Tab from the top: the link on the paper is never focused while the paper is gone.

## Make it yours
Take the brand's own material: a ticket perforation (even teeth, no lip), a wallpaper with its pattern, a wax seal that breaks first. Draw the four large bends yourself, so the tear crosses the headline where it hurts.
