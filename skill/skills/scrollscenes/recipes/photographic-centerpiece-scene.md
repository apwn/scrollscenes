---
name: photographic-centerpiece-scene
description: One photograph is taken apart into room, object and shadow, and the scroll moves the object and the camera inside it. Real HTML text stands in the picture. Pick it as the centerpiece for a product, a place or a craft.
style: any
levels: [L3, L4, L5]
beat: hook
pinned: true
needs: one photograph, the object as a cutout with transparency, its shadow, a portrait crop, 1 KB script
weight: 80 to 200 KB on a phone, 200 to 450 KB on a desktop
---
# Photographic centerpiece

## Use it when / Not when
- Use it when one thing deserves to be looked at for four screens. The scroll must do what the product does: lift, open, pour, descend.
- Not when there is only a product shot on white. Make the room first ([asset-pipeline.md](../references/asset-pipeline.md)).

## Build
Preload the picture this screen really uses. Two tags, and only one of them loads:
```html head
<link rel="preload" as="image" href="/media/room-p.webp" media="(max-width: 599px)" fetchpriority="high">
<link rel="preload" as="image" imagesrcset="/media/room-1600.webp 1600w, /media/room-2400.webp 2400w" imagesizes="max(100vw, 178vh)" media="(min-width: 600px)" fetchpriority="high">
<script>
  if (matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 35em)').matches) document.documentElement.classList.add('live');
  addEventListener('error', e => { if (e.target.tagName === 'SCRIPT') document.documentElement.classList.remove('live'); }, true);
</script>
```
```html
<section class="lift">
  <div class="lift-stage">
    <div class="photo">
      <picture>
        <source media="(max-width: 599px)" srcset="/media/room-p.webp" width="800" height="1113">
        <img class="room" src="/media/room-1600.webp" srcset="/media/room-1600.webp 1600w, /media/room-2400.webp 2400w" sizes="max(100vw, 178vh)" width="1600" height="900" alt="A pale room with a sash window and bare boards" fetchpriority="high">
      </picture>
      <img class="shadow" src="/media/shadow.webp" width="700" height="120" alt="">
      <img class="object" src="/media/lamp.webp" width="700" height="620" alt="The paper lamp, hanging low over the floor" data-focal>
    </div>
    <div class="lift-copy"><h1>Light that goes up with you</h1><p>Pull the cord and the lamp rises to the ceiling.</p><a href="#order">Order the lamp</a></div>
    <div class="lift-after"><h2>And the floor is yours again</h2></div>
  </div>
</section>
```
```css
.lift-stage { position: relative; height: 100vh; height: 100svh; min-height: 35em; overflow: clip; container-type: size; background: #b4c3c0; color: #14302c; }
/* The box has the shape of the original photograph and always covers the stage. Everything inside is a share of that photograph. */
.photo { --pw: max(100cqw, 177.778cqh); position: absolute; width: var(--pw); height: calc(var(--pw) * .5625); left: calc((100cqw - var(--pw)) / 2); top: calc((100cqh - var(--pw) * .5625) / 2); transform-origin: 50% 62%; pointer-events: none; }
.photo img { position: absolute; }
.room { left: 29.8%; top: 0; width: 40.4%; height: 100%; }   /* the phone's crop is columns 29.8 to 70.2% of the same photograph */
.object { left: 41%; top: 6%; width: 18%; height: auto; }
.shadow { left: 41%; top: 78%; width: 18%; height: auto; }
.lift-copy { position: absolute; z-index: 2; left: 24px; bottom: 32px; max-width: min(26rem, 100% - 48px); padding: 24px; background: #f3f1ea; }
.lift-copy h1 { margin: 0; font-size: clamp(2.25rem, 1.8rem + 2vw, 3.5rem); line-height: 1.04; }
.lift-copy a { color: inherit; }
.lift-after { padding: 24px; position: absolute; z-index: 2; right: 24px; top: 80px; }
@media (min-width: 600px) { .room { left: 0; width: 100%; } .object, .shadow { left: 39%; width: 22%; } }
.live .lift { height: calc(100vh + 220vh); height: calc(100svh + 220svh); }
.live .lift-stage { position: sticky; top: 0; }
.live .lift-after { opacity: 0; }
.live :is(.photo, .object) { will-change: transform; }
```
```js
const root = document.documentElement, lift = document.querySelector('.lift'), [stage, photo, object, shadow, copy, afterwards] = ['.lift-stage', '.photo', '.object', '.shadow', '.lift-copy', '.lift-after'].map(s => lift.querySelector(s));
const moving = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 35em)'), part = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
let waiting = false;
function draw() {
  waiting = false;
  if (!root.classList.contains('live')) return;
  const box = lift.getBoundingClientRect(), p = part(-box.top, 0, box.height - stage.offsetHeight), up = part(p, 0.12, 0.6), near = part(p, 0.55, 0.9);
  object.style.transform = `translateY(${(-up * 62).toFixed(2)}%)`;                         // of its own height: the same path on every screen
  shadow.style.transform = `scale(${(1 + up * 0.35).toFixed(3)})`; shadow.style.opacity = (1 - up * 0.7).toFixed(3);   // higher means wider and fainter
  photo.style.transform = `scale(${(1.35 ** near).toFixed(4)})`;                            // a power, not a sum: the camera keeps one speed
  copy.style.opacity = (1 - part(p, 0.06, 0.2)).toFixed(3); copy.inert = p > 0.2;
  afterwards.style.opacity = part(p, 0.62, 0.74).toFixed(3);
}
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
const setup = () => { root.classList.toggle('live', moving.matches); if (!moving.matches) { [photo, object, shadow, copy, afterwards].forEach(e => e.removeAttribute('style')); copy.inert = false; } ask(); };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); moving.addEventListener('change', setup);
setup();
```

## Make the layers
1. Generate or shoot the full scene once. It fixes light, lens and shadow.
2. Take the object out and fill the hole, so the empty room is the same photograph. Cut the object out with soft edges. Save the shadow alone, dark on transparent.
3. Put all three back at their shares of the original. At rest it must be the photograph again.
4. Cut the portrait crop **from the same photograph** and place it as a window on it. Object and shadow then need no second set of numbers.

## Gotchas: the LCP on phones
- The hero picture is visible in the first HTML. No `opacity: 0`, no `visibility: hidden` and no class from a script on it or its parents: the paint then waits for the script.
- Preload the `<picture>` source of the phone with its `media`. A preload without `media` loads the desktop file as well.
- Inline the CSS of the first screen, or keep the one stylesheet under about 15 KB compressed.
- A second pinned picture under or over this one stays `display: none` until the page has loaded and painted. Behind a full-bleed picture the LCP is often the headline: [asset-pipeline.md](../references/asset-pipeline.md), "When the headline is the LCP".

## Phone
Portrait crop, object in the middle third, words in the calm part of the picture. Check 390 x 664 too.

## Still version
The assembled photograph with its words. Set the object to the position that tells more.

## Check
- Put the assembled scene next to the original photograph. If you can tell which is which, fix the shadow first.
- LCP element = `.room`. On a phone only `room-p.webp` loads.
- One request per preload, no "preloaded but not used" line in the console.

## Make it yours
The object, its path and the reason it moves come from the product. Let the words stand in the picture, on a wall or in the water, instead of in a box.
