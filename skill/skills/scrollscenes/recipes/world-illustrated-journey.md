---
name: world-illustrated-journey
description: A long illustrated street, coast or workshop passes sideways while the visitor scrolls down, and each stop is a chapter. Pick it when there is one path to tell with three to five stops.
style: SS-03
levels: [L3, L4]
beat: guide
pinned: true
needs: one to three wide drawings (SVG or WebP), about 2 KB of script
weight: 40 to 120 KB as SVG, up to 300 KB as pictures
---
# Illustrated journey

## Use it when / Not when
- Use it when the story is a way from A to B: a day, a delivery, a career, a walk through a place.
- Not for a feature list. Sideways motion promises a journey, and equal cards are none.

## Build
```html
<section class="walk" aria-label="From the farm to your door">
  <div class="walk-stage">
    <div class="walk-far" aria-hidden="true"></div>
    <ol class="walk-track">
      <li><h3>5:40, the farm</h3><p>Picked before the sun is up.</p></li>
      <li><h3>7:10, the van</h3><p>One driver, one route.</p></li>
      <li><h3>8:30, your door</h3><p>Still cold from the field.</p><a href="#order">Order a box</a></li>
    </ol>
  </div>
</section>
```
```css
.walk { background: var(--brand-bg-alt, #e9efe4); }
.walk-track { list-style: none; margin: 0; padding: 0; }
.walk-track li { padding: 48px 28px; }                       /* final state: a normal list */
.walk.live { height: calc(100svh + var(--way, 200vw)); }
.walk.live .walk-stage { position: sticky; top: 0; height: 100svh; overflow: clip; }
.walk.live .walk-track { position: absolute; inset: 0 auto 0 0; display: flex; width: max-content; transform: translate3d(calc(var(--q, 0) * var(--way, 200vw) * -1), 0, 0); }
.walk.live .walk-track li { box-sizing: border-box; width: min(100vw, 60rem); align-content: end; padding-bottom: 18svh; }
.walk-far { display: none; }
.walk.live .walk-far { display: block; position: absolute; inset: 0 auto 0 0; width: 200%; background: url(/media/hills.svg) 0 100% / auto 60% repeat-x; transform: translate3d(calc(var(--q, 0) * -20%), 0, 0); }
```
```js
const walk = document.querySelector('.walk'), track = walk.querySelector('.walk-track'), stage = walk.querySelector('.walk-stage'), calm = matchMedia('(prefers-reduced-motion: reduce)');
let way = 0, waiting = false;
const start = () => walk.getBoundingClientRect().top + scrollY;
function draw() { waiting = false; walk.style.setProperty('--q', way ? Math.min(1, Math.max(0, (scrollY - start()) / way)).toFixed(4) : 0); }
const ask = () => { if (!waiting && walk.classList.contains('live')) { waiting = true; requestAnimationFrame(draw); } };
function setup() {
  walk.classList.toggle('live', !calm.matches);
  if (calm.matches) return;
  way = Math.max(0, track.scrollWidth - stage.clientWidth);     // one pixel down is one pixel sideways
  walk.style.setProperty('--way', way + 'px'); ask();
}
// Tab must bring a stop into view, because the page itself cannot scroll sideways.
track.addEventListener('focusin', e => {
  if (!walk.classList.contains('live')) return;
  const stop = e.target.closest('li'); if (stop) scrollTo({ top: start() + Math.min(way, stop.offsetLeft), behavior: 'instant' });
});
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', setup); calm.addEventListener('change', setup);
document.fonts?.ready.then(setup); setup();
```
- The drawings of each stop go into its `li`, standing on one shared ground line, so the street does not break between stops.
- One pixel of scroll moves one pixel of street. Faster feels like a slide, slower like glue.

## Phone
One stop per screen, at most four, or the thumb gets tired. Draw a tall version of each stop.

## Still version
A numbered story from top to bottom. The far background is left out.

## Check
- Tab through all links: each one comes into view. No sideways scrollbar at 360 px.
- The last stop rests for a moment before the page moves on. If it leaves at once, add 40svh to the height and subtract it in `way`.
- A menu link to the section after the walk lands there.

## Make it yours
Give the walk one traveller from the story (the box, the letter, the dog) that stays in the middle of the screen and changes at every stop. Take the stops from the real route, with real times.
