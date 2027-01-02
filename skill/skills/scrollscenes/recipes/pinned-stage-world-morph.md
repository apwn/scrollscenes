---
name: pinned-stage-world-morph
description: One full-screen stage stays put while the whole world on it changes, such as day to dusk to night. Picture, light, voice and header change together. Pick it as the centerpiece of an L3 to L5 page.
style: any
levels: [L3, L4, L5]
beat: transformation
pinned: true
needs: one full-screen picture per world (landscape and portrait), 2 KB script
weight: 40 to 120 KB per portrait picture on a phone. Only the first one is in the first load
---
# World morph on a pinned stage

## Use it when / Not when
- Use it when the page has one place, product or idea that can be seen in 3 to 5 states. It then **is** the page, not a section of it.
- Not for three unrelated photos. Something must stay in the same spot in every world: a horizon, a table, a window.

## Build
In the `<head>`, before the stylesheet, so the pinned layout is there at the first paint and nothing jumps:
```html head
<script>
  if (matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 35em)').matches) document.documentElement.classList.add('live');
  addEventListener('error', e => { if (e.target.tagName === 'SCRIPT') document.documentElement.classList.remove('live'); }, true);
</script>
```
```html
<header class="bar"><a href="/">Fernway</a><a class="bar-cta" href="#book">Book a night</a></header>
<div class="worlds">
  <section class="world" data-name="day">
    <picture><source media="(max-width: 599px)" srcset="/media/day-p.webp" width="860" height="1520"><img class="plate" src="/media/day.webp" width="2000" height="1250" alt="The hut on the ridge at noon" fetchpriority="high"></picture>
    <div class="world-in"><h1>One hut, all day long</h1><p>Four beds above the tree line, two hours from the last road.</p></div>
  </section>
  <section class="world" data-name="dusk">
    <picture><source media="(max-width: 599px)" srcset="/media/dusk-p.webp" width="860" height="1520"><img class="plate" src="/media/dusk.webp" width="2000" height="1250" alt="The same hut, the valley in shadow"></picture>
    <div class="world-in"><h2>Then the valley goes quiet</h2><p>The stove is lit at six.</p></div>
  </section>
  <section class="world" data-name="night">
    <picture><source media="(max-width: 599px)" srcset="/media/night-p.webp" width="860" height="1520"><img class="plate" src="/media/night.webp" width="2000" height="1250" alt="The same hut under stars, one window lit"></picture>
    <div class="world-in"><h2>And one window stays on</h2><p>That one is yours.</p></div>
  </section>
</div>
```
```css
.bar { position: fixed; inset: 0 0 auto; z-index: 5; display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; color: var(--bar-ink, #fff); transition: color 200ms ease-out; }
.bar a { color: inherit; }
.bar-cta { padding: 12px 20px; background: var(--bar-ink, #fff); }
.bar .bar-cta { color: var(--bar-ground, #14202b); }
[data-world="dusk"] { --bar-ink: #ffe9cf; --bar-ground: #3a1d14; }      /* the header takes the ink of the world below it */
[data-world="night"] { --bar-ink: #dfe6ff; --bar-ground: #0a0f22; }
.world { position: relative; display: grid; min-height: 100vh; min-height: 100svh; overflow: clip; background: #14202b; color: #fff; }
.world > * { grid-area: 1 / 1; }
.world picture { position: absolute; inset: 0; }
.plate { width: 100%; height: 100%; object-fit: cover; }
.world::after { content: ""; position: absolute; inset: 45% 0 0; background: linear-gradient(transparent, rgb(8 12 20 / .78)); }
.world-in { position: relative; z-index: 1; align-self: end; max-width: 44rem; padding: 96px 28px 64px; }

.live .worlds { display: grid; height: calc(100vh + 260vh); height: calc(100lvh + 260svh); }
.live .world { grid-area: 1 / 1; position: sticky; top: 0; height: 100vh; height: 100lvh; }      /* the picture fills the screen with the browser bars away */
.live .world-in { margin-bottom: calc(100lvh - 100svh); }                                        /* the words stay inside the screen with the bars showing */
.live .world + .world { opacity: 0; }
.live:not(.ready) .world + .world picture { display: none; }                                     /* see "Gotchas" */
```
```js
const root = document.documentElement, stage = document.querySelector('.worlds'), worlds = [...stage.children];
const moving = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 35em)'), clamp = n => Math.min(1, Math.max(0, n));
const parts = worlds.map(w => ({ w, plate: w.querySelector('.plate'), words: w.querySelector('.world-in') })), last = worlds.length - 1;
let waiting = false, now = 0;
function draw() {
  waiting = false;
  if (!root.classList.contains('live')) return;
  const box = stage.getBoundingClientRect(), p = clamp(-box.top / (box.height - worlds[0].offsetHeight)) * last;   // read first, then write
  const t = parts.map((_, i) => (i ? clamp((p - i + 0.7) / 0.5) : 1));                                          // 30% rest, 50% change, 20% rest
  now = t.findLastIndex(v => v >= 0.5);
  parts.forEach(({ w, plate, words }, i) => {
    const leaving = i < last ? t[i + 1] : 0;
    w.style.opacity = i ? t[i].toFixed(3) : '';
    w.style.pointerEvents = i === now ? '' : 'none';                                   // an invisible layer on top would take the clicks
    plate.style.transform = `scale(${(1.12 - 0.12 * t[i] + 0.06 * leaving).toFixed(4)})`;
    words.style.opacity = Math.min(clamp(t[i] * 2 - 1), clamp(1 - leaving * 2.5)).toFixed(3);   // the old words are gone before the new ones come
  });
  root.dataset.world = worlds[now].dataset.name;
}
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
const setup = () => {
  root.classList.toggle('live', moving.matches);
  if (!moving.matches) { parts.forEach(({ w, plate, words }) => [w, plate, words].forEach(e => e.removeAttribute('style'))); delete root.dataset.world; }
  ask();
};
const ready = () => { root.classList.add('ready'); ask(); };
// The other plates wait for load AND the first paint. On a fast line load comes first, and Lighthouse then counts them against the headline.
const painted = () => { setTimeout(ready, 3000); new PerformanceObserver(l => l.getEntriesByName('first-contentful-paint').length && setTimeout(ready)).observe({ type: 'paint', buffered: true }); };
if (document.readyState === 'complete') painted(); else addEventListener('load', painted);
// A link in a world that is not showing: go there when it gets the focus.
stage.addEventListener('focusin', e => { const i = worlds.indexOf(e.target.closest('.world')); if (moving.matches && i !== now) scrollTo({ top: stage.offsetTop + (stage.offsetHeight - worlds[0].offsetHeight) * (i / last), behavior: 'instant' }); });
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); moving.addEventListener('change', setup);
setup();
```

## Gotchas
- **`lvh` for the picture, `svh` for the words.** With `100svh` alone, a strip of the next section shows under the stage when the phone's address bar slides away. With `100lvh` alone, the button sits behind the bar.
- **`loading="lazy"` does nothing here.** Stacked layers are all "in view" from the start, so they load at once and slow the hero picture down. `display: none` until the page has loaded and painted keeps them out. On a tight budget add `ready` at the first scroll instead.
- Hide layers with `opacity: 0`, not `visibility: hidden`. Screen readers then still read every world in order.
- `#dusk` links cannot find a layer inside the stage. Use marks, as in [floating-chapter-dock](floating-chapter-dock.md).

## Phone
Portrait crops for every world, made at the storyboard step: a 760 px high landscape picture is blown up twice on a phone. 220svh of run is enough for three worlds.

## Still version
Three full-screen sections in order, each with its picture and words. The header needs one ink that works on all of them, or its own ground.

## Check
- The LCP element is the first picture or the headline, and the other pictures start after it (network panel or `weight-check.mjs`).
- Stop anywhere: no two headlines are readable at the same time.
- Header contrast in the middle of each change. Reload in the middle, press End, scroll back up.

## Make it yours
Change the worlds and the way one becomes the next: a dissolve is the plainest. Try the [paper tear](paper-tear-mask-wipe.md), a door, a tide line. Let type and tone change with the light, not only the picture.
