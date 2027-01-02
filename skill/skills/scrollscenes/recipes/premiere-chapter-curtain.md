---
name: premiere-chapter-curtain
description: The next chapter opens over the last one from the middle, like a stage curtain, while the page holds still. Pick it for the turn of the story, from problem to product or from night to day.
style: SS-02
levels: [L2, L3, L4]
beat: transformation
pinned: true
needs: HTML for two chapters, about 1 KB of script
weight: none beyond the content of the two chapters
---
# Chapter curtain

## Use it when / Not when
- Use it when two states of the same stage face each other: broken and fixed, before and after, night and day.
- Not between every two sections. It marks **the** turn, so it can happen once.

## Build
```html
<section class="curtain">
  <div class="curtain-stage">
    <div class="curtain-a"><h2>3:12 AM. Checkout is down</h2><p>Nobody has seen it yet.</p></div>
    <div class="curtain-b"><h2>3:14 AM. The fix is live</h2><p>You read about it at breakfast.</p></div>
  </div>
</section>
```
```css
.curtain-a, .curtain-b { display: grid; align-content: center; gap: 16px; min-height: 70svh; padding: 64px 28px; }
.curtain-a { background: var(--brand-dark, #14161c); color: var(--brand-on-dark, #f2efe9); }
.curtain-b { background: var(--brand-bg, #f6f3ec); color: var(--brand-ink, #17181c); }
.curtain.live { height: 260svh; }
.curtain.live .curtain-stage { position: sticky; top: 0; height: 100svh; display: grid; overflow: clip; }
.curtain.live .curtain-stage > * { grid-area: 1 / 1; min-height: 0; }
.curtain.live .curtain-b { clip-path: inset(0 calc((1 - var(--q, 0)) * 50%)); }
.curtain.live .curtain-a > * { opacity: calc(1 - var(--q, 0) * 2.5); }          /* the old words are gone before the new ones come */
.curtain.live .curtain-b > * { opacity: calc(var(--q, 0) * 2.5 - 1); }
```
```js
const curtain = document.querySelector('.curtain'), calm = matchMedia('(prefers-reduced-motion: reduce)');
let waiting = false;
function draw() {
  waiting = false;
  const box = curtain.getBoundingClientRect(), p = -box.top / (box.height - innerHeight);
  curtain.style.setProperty('--q', Math.min(1, Math.max(0, (p - 0.2) / 0.6)).toFixed(4));   // 20% rest, 60% change, 20% rest
}
const ask = () => { if (!waiting && curtain.classList.contains('live')) { waiting = true; requestAnimationFrame(draw); } };
const setup = () => { curtain.classList.toggle('live', !calm.matches); ask(); };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); calm.addEventListener('change', setup);
setup();
```
- No easing: the curtain follows the finger.
- Both headlines sit on the same spot, so the eye stays where it is and only the words change. They never show together: two half headlines on one line read as nonsense.

## Phone
The same scene, 220svh long. If the two chapters hold more than a headline and a line, check them at 390 x 664: a pinned stage cuts off what does not fit.

## Still version
Two normal sections, one below the other, in story order.

## Check
- Stop half-way: the opening looks deliberate, and no words of the two chapters mix.
- A link inside the covered chapter must not take focus while it is hidden. Keep links out of the first chapter, or set `inert` on the covered one.
- Reload in the middle, scroll back up, press End.

## Make it yours
Change the shape of the opening to something from the brand's world: a shutter (`inset(0 0 calc(...))` from the top), a door from one side, the outline of the logo as a `polygon()`. Keep one object in the same place in both chapters and let only its state change.
