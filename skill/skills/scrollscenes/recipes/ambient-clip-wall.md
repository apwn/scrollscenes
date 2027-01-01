---
name: ambient-clip-wall
description: A grid of stills in which the clip under the pointer starts to move, and on a phone the two clips nearest to the middle of the screen. No video is in the first load. Pick it to show work, rooms, styles or customers that are better seen in motion.
style: any
levels: [L2, L3, L4, L5]
beat: proof
pinned: false
needs: a still and a short silent loop per tile, 1 KB script
weight: nothing in the first load. Stills when they come near the screen, a clip only when it plays
---
# Ambient clip wall

## Use it when / Not when
- Use it when motion is the proof: recordings of real work, a product in use, a place at different hours. Four to nine tiles.
- Not with stock clips, and not as the only scene of the second act on a desktop: there the wall rests until someone points at it. Put a [chapter split](chapter-sticky-split.md) or another held scene beside it.

## Build
```html
<section class="wall" aria-labelledby="wall-h">
  <h2 id="wall-h">And it never looks the same twice</h2>
  <ul class="wall-grid">
    <li><a class="clip" href="/hours/dawn"><picture><source media="(max-width: 599px)" srcset="/clips/dawn-720.webp" width="720" height="540"><img src="/clips/dawn-1200.webp" width="1200" height="900" loading="lazy" decoding="async" alt="Mist in the valley below the hut"></picture><video src="/clips/dawn.mp4" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video><span>Dawn, mist below</span></a></li>
    <li><a class="clip" href="/hours/noon"><picture><source media="(max-width: 599px)" srcset="/clips/noon-720.webp" width="720" height="540"><img src="/clips/noon-1200.webp" width="1200" height="900" loading="lazy" decoding="async" alt="Washing on the line behind the hut"></picture><video src="/clips/noon.mp4" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video><span>Noon, washing out</span></a></li>
    <li><a class="clip" href="/hours/rain"><picture><source media="(max-width: 599px)" srcset="/clips/rain-720.webp" width="720" height="540"><img src="/clips/rain-1200.webp" width="1200" height="900" loading="lazy" decoding="async" alt="Rain running off the larch roof"></picture><video src="/clips/rain.mp4" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video><span>Four o'clock, rain</span></a></li>
    <li><a class="clip" href="/hours/night"><picture><source media="(max-width: 599px)" srcset="/clips/night-720.webp" width="720" height="540"><img src="/clips/night-1200.webp" width="1200" height="900" loading="lazy" decoding="async" alt="The hut at night, one window lit"></picture><video src="/clips/night.mp4" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video><span>Ten, one lamp</span></a></li>
  </ul>
</section>
```
```css
.wall { padding: 80px 24px; }
.wall-grid { display: grid; gap: 16px; margin: 32px 0 0; padding: 0; list-style: none; }
.clip { position: relative; display: block; aspect-ratio: 4 / 3; overflow: clip; color: #fff; background: #14202b; }
.clip img, .clip video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.clip video { opacity: 0; }
.clip video[data-playing] { opacity: 1; }                                     /* only when there is a frame to show */
.clip span { position: absolute; inset: auto 0 0; padding: 48px 16px 16px; background: linear-gradient(transparent, rgb(8 12 20 / .8)); }
.clip:focus-visible { outline: 3px solid var(--brand-accent, #1746a2); outline-offset: 4px; }
.wall-pause { min-height: 44px; margin-top: 16px; padding: 0 16px; border: 1px solid currentColor; border-radius: 10px; background: none; color: inherit; font: inherit; }
@media (prefers-reduced-motion: no-preference) { .clip video { transition: opacity 200ms cubic-bezier(0.23, 1, 0.32, 1); } }
@media (min-width: 800px) { .wall-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
```
```js
const grid = document.querySelector('.wall-grid'), clips = [...grid.querySelectorAll('.clip')], film = c => c.querySelector('video'), inView = new Set();
const moving = matchMedia('(prefers-reduced-motion: no-preference)'), points = matchMedia('(hover: hover) and (pointer: fine)'); let pointed = null, paused = false;
const pause = document.createElement('button'); pause.type = 'button'; pause.className = 'wall-pause';
const off = c => { const b = c.getBoundingClientRect(); return Math.abs(b.top + b.height / 2 - innerHeight / 2); };
function choose() {
  const auto = moving.matches && !points.matches && !navigator.connection?.saveData, may = moving.matches && !document.hidden;
  const on = pointed && may ? [pointed] : auto && may && !paused ? [...inView].sort((a, b) => off(a) - off(b)).slice(0, 2) : [];   // two at a time
  clips.forEach(c => { const v = film(c); if (on.includes(c)) { if (v.paused) v.play().catch(() => {}); } else { v.pause(); delete v.dataset.playing; } });
  if (auto !== pause.isConnected) auto ? grid.before(pause) : pause.remove();
  pause.textContent = paused ? 'Play clips' : 'Pause clips';
}
const io = new IntersectionObserver(list => { list.forEach(e => (e.intersectionRatio >= 0.6 ? inView.add(e.target) : inView.delete(e.target))); choose(); }, { threshold: [0, 0.6, 1] });
clips.forEach(c => {
  io.observe(c); film(c).addEventListener('playing', e => (e.target.dataset.playing = ''));
  const take = () => { if (points.matches) { pointed = c; choose(); } }, leave = () => { if (pointed === c) { pointed = null; choose(); } };
  c.addEventListener('pointerenter', take); c.addEventListener('focus', take); c.addEventListener('pointerleave', leave); c.addEventListener('blur', leave);
});
pause.onclick = () => { paused = !paused; choose(); };
document.addEventListener('visibilitychange', choose); [moving, points].forEach(m => m.addEventListener('change', choose)); choose();
```

## Phone
One column, two clips at a time, and a pause button above the wall, because they move without being asked. With data saver on, nothing plays.

## Still version
The stills, with their names and links. With reduced motion or without JavaScript no video is requested.

## Gotchas
- No `autoplay` and no `poster`. `autoplay` beats `preload="none"`, and a poster is a second download of the still.
- The still is the clip's own first frame, or the picture jumps when it starts.
- Make the files with `compress-media.sh` and keep them inside "Each chapter video" in [asset-pipeline.md](../references/asset-pipeline.md). All clips together count against the full-scroll cap in [immersion-levels.md](../references/immersion-levels.md).

## Check
- Network panel: no `.mp4` before the wall is on screen, and never more than two playing.
- Tab through on a desktop: the focused tile plays, and its link has a name.
- Block the videos: the wall is complete.

## Make it yours
Hang the tiles the way the brand would: a contact sheet, a window front, a shelf. Give one clip twice the size. Name each tile after what happens in it, not after a category.
