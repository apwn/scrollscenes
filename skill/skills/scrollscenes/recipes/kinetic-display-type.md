---
name: kinetic-display-type
description: A few words as large as the screen lock together over a picture as you scroll, rest, and part again. Pick it for the one sentence the page must be remembered by.
style: any
levels: [L2, L3, L4, L5]
beat: transformation
pinned: true
needs: 3 to 6 words, one heavy font cut, a picture or a flat ground, 1 KB script
weight: 2 to 6 KB for the subset font, plus the picture
---
# Kinetic display type

## Use it when / Not when
- Use it for one sentence of 3 to 6 words, said once.
- Not for a headline that already did its job in the hero, and not for every chapter title. Large type everywhere is loud, not monumental.

## Build
```html
<section class="kinetic">
  <div class="kinetic-stage">
    <img src="/media/tide.webp" width="2000" height="1250" loading="lazy" alt="Low tide, wet sand to the horizon">
    <h2><span>Every tide</span> <span>rewrites</span> <span>the shore</span></h2>
    <p>Twice a day the map is wrong. We draw it again.</p>
  </div>
</section>
```
```css
@font-face { font-family: "Shout"; src: url("/fonts/shout-black.woff2") format("woff2"); font-weight: 900; font-display: swap; }
.kinetic-stage { position: relative; display: grid; align-content: center; justify-items: center; gap: 24px; min-height: 100vh; min-height: 100svh; padding: 96px 16px; overflow: clip; isolation: isolate; background: #10181d; color: #fff; text-align: center; }
.kinetic-stage img { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; }
.kinetic-stage::before { content: ""; position: absolute; inset: 0; z-index: -1; background: radial-gradient(75% 60% at 50% 50%, rgb(6 12 16 / .72), rgb(6 12 16 / .35)); }   /* contrast comes from here, not from a text shadow */
.kinetic h2 { margin: 0; font: 900 clamp(3.25rem, 11.5vw, 13rem) / 1 "Shout", "Arial Black", sans-serif; letter-spacing: -.045em; text-transform: uppercase; }
.kinetic h2 span { display: block; white-space: nowrap; }
.kinetic p { margin: 0; max-width: 32ch; font-size: 1.125rem; }

.kinetic.live { height: calc(100vh + 160vh); height: calc(100lvh + 160svh); }
.kinetic.live .kinetic-stage { position: sticky; top: 0; height: 100vh; height: 100lvh; min-height: 0; }
.kinetic.live h2 span { will-change: transform; }
```
```js
const kinetic = document.querySelector('.kinetic'), lines = [...kinetic.querySelectorAll('h2 span')], note = kinetic.querySelector('p');
const moving = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 35em)'), clamp = n => Math.min(1, Math.max(0, n));
let waiting = false;
function draw() {
  waiting = false;
  if (!kinetic.classList.contains('live')) return;
  const box = kinetic.getBoundingClientRect(), W = innerWidth, view = kinetic.firstElementChild.offsetHeight;
  if (box.top > view || box.bottom < 0) return;
  const p = clamp((view * 0.5 - box.top) / (box.height - view * 0.5)), into = clamp(p / 0.45), out = clamp((p - 0.8) / 0.2);   // it starts half a screen early, and rests from 45 to 80%
  lines.forEach((l, i) => {
    const side = i % 2 ? 1 : -1, x = side * ((1 - into) ** 2 * 0.34 - out * out * 0.12) * W;
    l.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`; l.style.opacity = (Math.min(1, 0.25 + into) * (1 - out * 0.85)).toFixed(3);
  });
  note.style.opacity = Math.min(clamp((into - 0.8) / 0.2), 1 - out).toFixed(3);
}
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
const setup = () => { kinetic.classList.toggle('live', moving.matches); if (!moving.matches) [...lines, note].forEach(e => e.removeAttribute('style')); ask(); };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); moving.addEventListener('change', setup);
setup();
```
Make the font as small as the sentence. One heavy cut with only the letters it needs is 2 to 6 KB:
```bash
pyftsubset Brand-Black.ttf --text="EVERY TIDE REWRITES THE SHORE" --flavor=woff2 --layout-features=kern --output-file=shout-black.woff2
```

## Gotchas
- Move `transform` and `opacity`. Animating `font-size`, `letter-spacing` or a font axis lays the page out again on every frame.
- Keep the words as text in one heading, with spaces between the spans. Screen readers and search engines then get one sentence.
- A changed word needs a new subset. A missing letter falls back to another font in the middle of a word: look at it once in each language.
- `text-transform` happens after the subset: subset the capitals.

## Phone
The longest line decides the size: at 360 px it must fit with 16 px on each side. Break the sentence into more lines before you make it smaller.

## Still version
The sentence at rest over its picture, one screen high.

## Check
- At rest every letter has 3:1 against the brightest pixel behind it. `visual-qa.mjs` measures it.
- No sideways scroll while the lines are apart (`overflow: clip` on the stage).
- The font file is not preloaded, unless the sentence is on the first screen.

## Make it yours
The way the lines move comes from the words: "rewrites" could be wiped and written again, "falls" could fall. Use the brand's own heaviest cut, and cross the letters with something real from the picture, such as a mast in front of one line.
