---
name: scroll-companion-object
description: A small object from the product, such as a paper plane folded from the newsletter issue, flies down the page with the reader, rests beside each heading and lands on the button. Pick it when a light L2 page needs a signature and no cinema.
style: any
levels: [L2, L3]
beat: guide
pinned: false
needs: one small SVG of a thing the product really has, 2 to 5 short sections, 1 KB script for older browsers
weight: about 6 KB with the drawing, before compression. Keep it under 15 KB
---
# Scroll companion

## Use it when / Not when
- Use it on a light page with something to read: a newsletter, docs, a small tool. It is the travelling thread of [story-framework.md](../references/story-framework.md), made visible, and it points at the one action.
- Not without a true link to the product. A rocket on an invoicing page is clip art. Not beside another signature move, and not as the centerpiece: it is too small for that. The second act still needs its own scene.

## Build
Sections, then the button. Each `.stop` starts with its heading, because that is where the object rests.
```html
<div class="trip">
  <section class="stop"><h2>Monday, forty tabs are open</h2><p>Visa rules, flat prices, three job boards. You meant to read them all.</p></section>
  <section class="stop"><h2>So one person reads them for you</h2><p>Every source is opened and checked. What did not change is left out.</p></section>
  <section class="stop"><h2>Then it lands on Tuesday</h2><p>One page, five minutes, and the week is sorted.</p></section>
  <div class="route" aria-hidden="true"><span class="plane"><svg viewBox="0 0 48 48" focusable="false">
    <path class="keel" d="M46 30 21 10 17 31Z"/><path class="wing" d="M46 30 2 21 14 32Z"/><path class="keel" d="M46 30 14 32 18 47Z"/><path class="print" d="M13 25.5 31 29M15 29 26 30"/>
  </svg></span></div>
</div>
<p class="land"><a class="land-cta" href="/subscribe">Get Tuesday's issue</a></p>
```
```css
.trip, .land { --size: clamp(40px, 5vw, 72px); --lane: clamp(64px, 14vw, 200px); --away: calc(var(--lane) - 10px); --bow: max(0px, var(--away) - var(--size) * 1.35); margin: 0 auto; max-width: 64rem; padding: 0 24px 0 var(--lane); }
.trip { position: relative; padding-bottom: var(--size); }                         /* the landing strip, reserved in every version */
.stop { min-height: 64vh; min-height: 64svh; padding-bottom: 96px; }
.stop h2 { margin: 0 0 16px; }  .stop p { margin: 0; max-width: 34rem; }
.land { min-height: 45vh; min-height: 45svh; }
.land-cta { display: inline-grid; align-items: center; min-height: 48px; padding: 0 24px; border-radius: 12px; background: var(--brand-accent, #1d4ed8); color: var(--brand-on-accent, #fff); text-decoration: none; }
.land-cta:active { filter: brightness(.9); }
.route { position: absolute; inset: 0 0 0 var(--lane); display: flex; align-items: flex-end; pointer-events: none; }
.route::before { content: ""; position: absolute; top: var(--size); bottom: calc(var(--size) / 2); left: calc(var(--size) / 2 - var(--away)); width: calc(var(--away) - var(--size) / 2); border: dotted var(--brand-muted, #8a8f98); border-width: 0 0 2px 2px; border-radius: 0 0 0 24px; opacity: .5; }
.plane, .plane svg { display: block; width: var(--size); height: var(--size); }    /* rests on the button: this is the finished picture */
.wing { fill: var(--brand-surface, #fff); }  .keel { fill: var(--brand-line, #c9ced8); }
.wing, .keel { stroke: currentColor; stroke-width: 1.5; stroke-linejoin: round; }  .print { stroke: currentColor; stroke-width: 1.5; opacity: .5; }

.trip.live .plane { position: sticky; bottom: calc(70% - var(--size)); }
@media (prefers-reduced-motion: no-preference) {
  @supports (timeline-scope: --a) and (animation-range: contain 0% exit 100%) {
    .trip { timeline-scope: --stop-1, --stop-2, --stop-3; }
    .stop { view-timeline-inset: 30% 30%; }                                        /* rest from 70% to 30% of the screen, fly in between */
    .stop:nth-child(1) { view-timeline-name: --stop-1; }  .stop:nth-child(2) { view-timeline-name: --stop-2; }  .stop:nth-child(3) { view-timeline-name: --stop-3; }
    .plane { position: sticky; bottom: calc(70% - var(--size)); animation: hop 1ms linear both, hop 1ms linear forwards, hop 1ms linear forwards; }
    .plane svg { animation: dive 1ms linear both, dive 1ms linear forwards, land 1ms linear forwards; }   /* the last one is always land */
    .plane, .plane svg { animation-timeline: --stop-1, --stop-2, --stop-3; animation-range: contain 0% exit 100%; }
  }
}
@keyframes hop { from { transform: translateY(0); animation-timing-function: ease-in-out; } contain 100% { transform: translateY(40dvh); } to { transform: translateY(0); } }
@keyframes dive {
  from { transform: translateX(calc(var(--away) * -1)) rotate(0deg); animation-timing-function: ease-in-out; }
  contain 50% { transform: translateX(calc(var(--bow) - var(--away))) rotate(60deg); animation-timing-function: ease-in-out; }
  contain 100% { transform: translateX(calc(var(--away) * -1)) rotate(0deg); }
  to { transform: translateX(calc(var(--away) * -1)) rotate(0deg); }               /* on its own line: Chromium drops a "to" that shares a rule with "contain 100%" */
}
@keyframes land {
  from { transform: translateX(calc(var(--away) * -1)) rotate(0deg); animation-timing-function: ease-in-out; }
  contain 50% { transform: translateX(calc(var(--bow) - var(--away))) rotate(60deg); animation-timing-function: ease-in-out; }
  contain 100% { transform: translateX(calc(var(--away) * -1)) rotate(0deg); }
  exit 30% { transform: translateX(0) rotate(0deg); }
  to { transform: translateX(0) rotate(0deg); }
}
```
The script does the same sums, and only where the browser has no `timeline-scope`:
```js
const trip = document.querySelector('.trip'), plane = trip.querySelector('.plane'), art = plane.firstElementChild, stops = [...trip.querySelectorAll('.stop')];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), native = CSS.supports('(timeline-scope: --a) and (animation-range: contain 0% exit 100%)');
const clamp = n => Math.min(1, Math.max(0, n)), ease = t => t * t * (3 - 2 * t);
let waiting = false;
function draw() {
  waiting = false; if (!trip.classList.contains('live')) return;
  const line = innerHeight * 0.3, rest = innerHeight * 0.4, boxes = stops.map(s => s.getBoundingClientRect()), size = plane.offsetWidth, away = parseFloat(getComputedStyle(trip).paddingLeft) - 10;   // read first, then write
  const i = boxes.findLastIndex(b => b.top <= line), b = boxes[i]; let x = -away, y = 0, turn = 0;
  if (b) {
    const fly = clamp((line - b.top) / Math.max(1, b.height - rest)), swing = ease(fly < 0.5 ? fly * 2 : 2 - fly * 2), ride = clamp((line + rest - b.bottom) / rest);
    y = fly < 1 ? rest * ease(fly) : rest * (1 - ride); x += Math.max(0, away - size * 1.35) * swing; turn = 60 * swing;
    if (fly === 1 && i === stops.length - 1) x = -away * (1 - clamp(ride / 0.3));
  }
  plane.style.transform = `translateY(${y.toFixed(1)}px)`; art.style.transform = `translateX(${x.toFixed(1)}px) rotate(${turn.toFixed(1)}deg)`;
}
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
const setup = () => { trip.classList.toggle('live', !calm.matches); if (calm.matches) for (const e of [plane, art]) e.removeAttribute('style'); else draw(); };
if (!native) { addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); calm.addEventListener('change', setup); setup(); }
```
**Another number of stops:** change the names in `timeline-scope`, the `nth-child` lines, `animation-timeline`, and the two `animation` lists. The script counts for itself.

## Phone
The object keeps to a lane of 64 px at the left edge, is 40 px wide, and flies straight down it. It never crosses a word. On a wide screen the lane is up to 200 px and the flight swings out. At 360 px the text column is still 272 px wide.

## Still version
The object sits on the button, and the dotted line leads to it past every heading. That is the plain HTML and CSS: what reduced motion shows, and an older browser whose script never arrives. Nothing moves, and nothing is missing. A current browser needs no script: there the plane flies by CSS alone.

## Gotchas
- **It rests because it is glued to the page.** From 70% to 30% of the screen it scrolls with its heading. Something that hovers at a fixed height while text runs past is a distraction, not a companion.
- Every stop has to be taller than 40% of the screen, or the next heading arrives before the object can leave. Keep the `min-height`.
- The end needs 45% of a screen below the button's top edge: small print, questions, a footer. With less the page stops scrolling before the landing.
- No margin above the heading of a stop, and none between stops. The object rests at the top of the box, not at the letters.
- `overflow: hidden` on a parent kills the sticky object. Use `overflow: clip`. Write `animation-timeline` and `animation-range` after the `animation` shorthand, which resets them.
- It is decoration: `aria-hidden` on the route, no link, no tab stop, `pointer-events: none`. What it says has to be in the words too.

## Check
- Scroll slowly on a phone and a desktop: it touches no letter, stands still beside each heading, and ends on the button.
- Press the button after the landing. Jump to the end, reload in the middle, scroll back up.
- Turn on reduced motion: it sits on the button from the start.
- Layout shift stays 0. `cross-browser-check.mjs` covers Firefox, where the script may do the work.

## Make it yours
The stops here hold two lines each. Put a real piece of the product into every one: a section of the issue, a command, a price. Replace the plane with a thing this product really has: the ticket, the stamp, the tea bag, the cursor. Put its print on it: the plane carries the lines of the issue. Show where it comes from in the hero, for example the issue it is folded from. Give it **one** habit that fits, such as a stamp that turns or a tea bag that swings, and change the curve of the flight. Keep it under 15 KB, drawn and not photographed.
