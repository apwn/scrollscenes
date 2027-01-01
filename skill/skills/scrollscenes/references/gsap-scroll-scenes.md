# Scroll scenes with GSAP (L4 and L5)

For the few scenes that CSS cannot carry. Read [motion-rules.md](motion-rules.md) first: its rules stay in force here.

## Do you need it?

| The scene | Use |
|---|---|
| Things appear, a bar grows, light parallax | CSS `view()` or `scroll()`. Never GSAP |
| One pinned scene, two or three states | `position: sticky` and 1 KB of script: [build-recipes.md](build-recipes.md), or a card from [recipes/](../recipes/README.md) |
| Sideways travel without events along the way | [world-illustrated-journey](../recipes/world-illustrated-journey.md), no library |
| **Four or more parts that overlap in time, and the timing will be tuned again and again** | GSAP timeline and ScrollTrigger |
| **Sideways travel where things start when they come into view from the side** | GSAP with `containerAnimation` |
| **The page already uses GSAP** | Stay with it, and apply the rules below |

At L1 and L2 the answer is no. GSAP core and ScrollTrigger add about 46 KB gzipped (version 3.15), more than all the script of a typical page here. They count toward the level's budget.

**License:** GSAP is free, also for commercial sites and with all its plugins, but it is not MIT. It has [its own license](https://gsap.com/standard-license/), which rules out tools that let people build animations without code in competition with Webflow. A landing page is fine. Tell the user if the project is such a tool.

## A pinned, scrubbed scene
```html
<section class="scene"><div class="stage">
  <div class="art"><img src="lamp.webp" width="800" height="600" alt="..."></div>
  <div class="lines"><p class="line">First</p><p class="line">Second</p><p class="line">Third</p></div>
</div></section>
```
```css
.stage { min-height: 100svh; }                                    /* final state: a normal section */
.live.scene { height: calc(100svh + 3 * 80svh); }                 /* 80svh for each line */
.live .stage { position: sticky; top: 0; height: 100svh; overflow: clip; }
.driven .lines { display: grid; } .driven .line { grid-area: 1 / 1; }
```
```js
// scene.js, loaded with type="module"
const scene = document.querySelector('.scene'), motion = matchMedia('(prefers-reduced-motion: no-preference)');
const room = () => scene.classList.toggle('live', motion.matches);  // the scroll length is there before any download
room(); motion.addEventListener('change', room);

let mm;
new IntersectionObserver(async ([entry], io) => {
  if (!entry.isIntersecting || !motion.matches) return;
  io.disconnect();
  try {
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
    gsap.registerPlugin(ScrollTrigger);
    mm = gsap.matchMedia(scene);                                    // selectors below only look inside the scene
    mm.add({ move: '(prefers-reduced-motion: no-preference)', phone: '(max-width: 767px)' }, ({ conditions }) => {
      if (!conditions.move) return;
      scene.classList.add('driven');
      const lines = gsap.utils.toArray('.line'), tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: scene, start: 'top top', end: 'bottom bottom', scrub: true },
      });
      tl.fromTo('.art', { scale: conditions.phone ? 1.08 : 1.2 }, { scale: 1, duration: lines.length }, 0);
      lines.slice(1).forEach((line, i) => {                         // each line: 0.6 change, 0.4 rest
        tl.to(lines[i], { opacity: 0, duration: 0.3 }, i + 0.7)
          .fromTo(line, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 }, i + 1);
      });
      return () => scene.classList.remove('driven');                // GSAP undoes its own styles and triggers
    });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  } catch { motion.removeEventListener('change', room); scene.classList.remove('live', 'driven'); }
}, { rootMargin: '100% 0px' }).observe(scene);

// In a framework: when the component goes away, call mm?.revert() and remove the listener.
```
What it takes care of: nothing is downloaded with reduced motion or before the scene is one screen away, a file that fails leaves the still version, turning reduced motion on later undoes everything, and jumping or reloading half-way shows the right state.

## Sideways travel with events along the way
Inside the same `mm.add()`:
```js
const track = scene.querySelector('.track'), distance = () => track.scrollWidth - innerWidth;
const travel = gsap.to(track, {
  x: () => -distance(), ease: 'none',                               // any other ease breaks the link to the scroll
  scrollTrigger: { trigger: scene, pin: true, start: 'top top', end: () => '+=' + distance(), scrub: true, invalidateOnRefresh: true },
});
gsap.from('.stop-2 .note', {
  opacity: 0, y: 24, duration: 0.5, ease: 'power3.out',
  scrollTrigger: { trigger: '.stop-2', containerAnimation: travel, start: 'left 70%', toggleActions: 'play none none reverse' },
});
```
- Here `pin: true` earns its place: the length depends on a measured width. Leave `.live` out for this scene, because GSAP adds the space itself.
- Animate the track inside the pinned element, never the pinned element.
- Phones get a shorter track, or a normal list with sideways swiping.
- Links inside the track need the `focusin` handler from the journey card, or the Tab key leads to something off screen.

## Rules
- **`scrub: true`, not a number.** A number lets the picture arrive later than the finger. With Lenis it would smooth twice.
- **Sticky first, `pin: true` second.** Sticky needs no spacer and cannot lag behind.
- **Never:** `snap`, `normalizeScroll`, ScrollSmoother. They take the scroll away from the visitor. `ScrollTrigger.batch()` for fades is a CSS job.
- **One timeline per scene.** The trigger belongs to the timeline, not to the tweens in it. `scrub` or `toggleActions`, not both.
- **Order:** create triggers from top to bottom. If one is created late, give it a `refreshPriority`: the **higher** number is measured first.
- **Measure again** with `ScrollTrigger.refresh()` when the layout above a trigger changed: fonts, an opened FAQ, late content. Not in a scroll handler. A window resize is handled. Images with `width` and `height` need no refresh.
- **Sizes from the page are functions** (`end: () => ...`) plus `invalidateOnRefresh: true`. Otherwise turning the phone keeps the old numbers.
- **Move `x`, `y`, `scale`, `rotation`, `opacity`.** `will-change` only on the few parts that move, and only in the live state.
- **Hidden lines use `opacity`**, so screen readers still get the text. Use `autoAlpha` when the hidden part holds links or buttons: it takes them out of the Tab order.
- **`from()` twice on one property** starts from the wrong value. Write `fromTo()`.
- **Mouse followers** use `gsap.quickTo()`, only for fine pointers. No new tween on every move.
- **No `markers`** in the build that ships.

## With Lenis
Only if [motion-rules.md](motion-rules.md), "Smooth scrolling (Lenis)", already said yes. Then one clock drives both. In that snippet, replace the `tick` lines in `start()` and `stop()`:
```js
// start()
lenis.on('scroll', ScrollTrigger.update);
tick = time => lenis.raf(time * 1000);                              // GSAP counts in seconds
gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
// stop()
gsap.ticker.remove(tick); gsap.ticker.lagSmoothing(500, 33);        // GSAP's default again
lenis?.destroy(); lenis = null;
```
`tick` moves out of `start()`, next to `lenis`. Do not also run a `requestAnimationFrame` loop, and do not use `scrollerProxy`: Lenis moves the real page.

## Check
1. `motion-sheet.mjs`: every line rests, and a reload half-way looks the same.
2. `inp-check.mjs` with `--control` for the signature move. Compare with the page without GSAP.
3. Turn reduced motion on while you are inside the scene. The still section must appear, with all lines.
4. Block the GSAP file in the network panel and reload. All text must still be there.
5. Turn a phone sideways in the middle of a sideways scene.

Source: [gsap-skills](https://github.com/greensock/gsap-skills) by GreenSock (MIT), checked against the [ScrollTrigger documentation](https://gsap.com/docs/v3/Plugins/ScrollTrigger/). The restrictions and the code here are ours.
