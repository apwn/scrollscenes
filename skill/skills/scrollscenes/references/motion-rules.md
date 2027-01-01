# Motion rules (Steps 5, 7 and 8)

Which product moments to animate is in [animation-patterns.md](animation-patterns.md). This file is about whether something should move, and how.

## Decide first
For each moving thing, answer in this order. Stop at the first "no".
1. **Does it have a job?** Explain a change, show cause and effect, guide the eye to the next beat, or answer an action. "It looks nice" is a job only for the signature move.
2. **Will people see it rarely enough?** What visitors trigger constantly (menus, tabs, typing) needs little or no motion.
3. **Is the text still readable while it happens?** Copy rests while it is being read. Motion happens between rests or beside the text.
4. **Does it survive a phone and reduced motion?** Plan both now.

**The brand's own easing and durations win.** Use these values when the brand has none:

| Use | Enter | Exit | Easing |
|---|---|---|---|
| Press, colour, tick | 100 to 150 ms | the same | `--ease-out` |
| Hover, focus, tooltip | 150 to 200 ms | the same or shorter | `--ease-out` or `--ease-ui` |
| Menu, popover, small state change | 150 to 250 ms | 60 to 75% of the entrance | `--ease-out` |
| Dialog, drawer, panel | 250 to 400 ms | 60 to 75% of the entrance | `--ease-out`, or `--ease-move` if it crosses the screen |
| Content that appears in view | 400 to 700 ms, once | none | `--ease-out-strong` |
| Reveal of a scene or picture, L4 and L5 | 800 to 1600 ms, once | none | `--ease-scene` |
| Cut from one scene or style to the next | 700 to 1200 ms | none | `--ease-draw`, or the style's own curve |
| Tied to scroll position | follows the scroll | | `linear` |

| Curve | Value | For |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Press, hover, focus, small entrances |
| `--ease-out-strong` | `cubic-bezier(0.16, 1, 0.3, 1)` | Content that appears |
| `--ease-ui` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Controls in SS-02, SS-05 and SS-06 |
| `--ease-move` | `cubic-bezier(0.77, 0, 0.175, 1)` | Something that crosses the screen or changes place |
| `--ease-camera` | `cubic-bezier(0.22, 1, 0.36, 1)` | Camera moves in SS-03 and SS-04 |
| `--ease-scene` | `cubic-bezier(0.19, 1, 0.22, 1)` | Slow reveals at L4 and L5 |
| `--ease-editorial` | `cubic-bezier(0.165, 0.84, 0.44, 1)` | State changes and moves at L3 |
| `--ease-draw` | `cubic-bezier(0.65, 0, 0.35, 1)` | Lines that draw, wipes, highlights |
| `--ease-pop` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | One playful pop, SS-04 only |
| `linear` | | Scroll, marquees, spinners, progress. Never a hover |

Define only the curves you use, two or three per page. `cubic-bezier(0.4, 0, 0.2, 1)` is fine for a change of color, but looks weak on movement.

**By level.** Use these for everything that changes state or place inside a scene, when the brand has no values of its own. Measured on the 55 pages of the directory:

| Level | Duration | Easing | Scrolling | Seen on |
|---|---|---|---|---|
| L1, L2 | **150 to 200 ms** | `cubic-bezier(0.2, 0.8, 0.2, 1)` for movement, `cubic-bezier(0.4, 0, 0.2, 1)` for color | Native. **Never Lenis** | `linear`, `raycast`, `resend`, `dub`, `family`, `cal`, `subframe` |
| L3 | **300 to 350 ms** | `cubic-bezier(0.165, 0.84, 0.44, 1)` | Native | `basement-studio`, `locomotive`, `dennis-snellenberg`, `koto` |
| L4, L5 | **300 to 500 ms** | `cubic-bezier(0.19, 1, 0.22, 1)` or `cubic-bezier(0.23, 1, 0.32, 1)` | Native. Lenis only as described below | `lightship`, `white-desert`, `rivian`, `lando-norris`, `polestar`, `apple-vision-pro` |

Three things keep their own times from the first table: controls, at 200 ms or less on every level; content and scenes that appear once; and everything tied to the scroll.

L1 moves its controls and has at most one kind of reveal. L2 adds content reveals. L3 adds one signature scene. L4 and L5 may use long reveals and scrubbed scenes.

## Rules
- Animate `transform`, `opacity` and `clip-path`, plus `stroke-dashoffset` for lines. Never width, height, top, margin or blur on large areas.
- Things enter with ease-out. Ease-in at the start of an entrance feels slow.
- Name the properties. Never `transition: all`.
- Nothing grows from `scale(0)`. Start at 0.94 or more, together with opacity.
- Scale from where the thing comes from: set `transform-origin` to its trigger.
- Exits are shorter than entrances, 60 to 75% of their time.
- Only SS-04 overshoots. A bounce anywhere else reads as a toy, unless the brand itself bounces.
- No easing on anything tied to scroll. It makes the picture lag behind the finger.
- Groups: 30 to 80 ms between items, and the whole group done in under half a second.
- Hover effects sit inside `@media (hover: hover) and (pointer: fine)`. Give touch a pressed state instead: [interface-feel.md](interface-feel.md).
- Interactions can be interrupted: use transitions for states, keyframes for one-off scenes. For an entrance on something the visitor can also control, use a transition with `@starting-style`.
- One kind of reveal does not fit every section. If each block fades and slides up, remove most of them and keep the ones with a job.
- Nothing essential loops. Loops pause when offscreen, and anything that moves for more than 5 seconds can be paused.

## Reduced motion
**Every page, every moving thing. No exceptions.** Only 36 of the 55 measured pages have a `prefers-reduced-motion` rule: 10 of 11 at L1, and 6 of 11 at L4 and at L5, where the motion is strongest. This is a place where we are simply better. A scene is not finished before its still version is.

Gentler, not empty. Every element shows its final state. Short opacity changes, up to 200 ms, may stay. Movement, parallax, scrubbing and autoplay go. A pinned scene becomes a normal section, without the extra scroll length.

- **Text that replaces other text** (an old and a new headline, a draft that is crossed out) stands in one place while it moves. In the still version only the final one stays: give the replaced copy `display: none`. Otherwise both are printed over each other, or a screen reader reads both as true. If the old line matters to the story, keep it as its own line above the new one.
- **Layers behind the active one:** `opacity: 0` keeps their text readable for screen readers and find in page. `visibility: hidden` and `display: none` take it away. Copy that exists only in that layer needs `opacity: 0`. A decorative double needs `aria-hidden="true"`. Links and buttons in a layer nobody sees must not take focus: `inert`.

## Build order
1. The page in its final state, without motion. This is also the no-JS version.
2. Simple reveals and progress in CSS, as below. Pinned and scrubbed scenes behind a class that the scene's own script sets. If the script fails, nothing stays hidden.
3. Design the scene on the phone first: short pins, few layers, no hover-only content. The desktop adds length and layers.

## Which tool

| Motion | Use |
|---|---|
| Something appears when it comes into view | **CSS `view()`** (default) |
| Progress bar, reading position, a line that grows with the page, light parallax | **CSS `scroll()` or `view()`** (default) |
| Pinned scenes, several steps, swapped texts, anything that must hold and rest | `position: sticky` plus JavaScript. GSAP ScrollTrigger only for the cases in [gsap-scroll-scenes.md](gsap-scroll-scenes.md) |
| Something that plays once at its own speed, or answers a click | A transition, or a class set by a script |

CSS is the default for the simple ones because it needs no script, cannot leave content hidden when a file fails, runs off the main thread and is right after a reload or a jump. Do not load a library for a fade.

```css
/* The normal state is the final state. Nothing is hidden outside these conditions. */
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal {
      animation: rise 1ms linear both;     /* 1ms: Firefox ignores a duration of 0 */
      animation-timeline: view();          /* must come after the shorthand */
      animation-range: entry 10% entry 80%;
    }
    .progress {
      transform-origin: 0 50%;
      animation: grow 1ms linear both;
      animation-timeline: scroll(root);
    }
  }
}
@keyframes rise { from { opacity: 0; transform: translateY(16px); } }
@keyframes grow { from { transform: scaleX(0); } }
```
**Two traps, both silent:**
1. **Order.** The `animation` shorthand resets `animation-timeline` to `auto`. Write `animation-timeline` after it, also in media queries and overrides. In the wrong order the animation simply plays once on load.
2. **Duration.** The scroll sets the pace, so a duration looks unnecessary, but Firefox needs one that is not zero. Write `1ms`. Leaving it out works in Chrome only.

Also:
- Keep the range inside `entry`, so the text is complete before it is read, and so the last element of the page can finish.
- `overflow: hidden` on a parent makes that parent the scroller for `view()`, and nothing moves. Use `overflow: clip`.
- Browsers without support show the final state. That is the fallback. Do not add a JavaScript copy of a fade.
- One kind of reveal on every section is still a generic tell. Being cheap is no reason to use it more.

## Scroll-driven scenes
For pinned and scrubbed scenes:
- Pin with `position: sticky` in a taller parent. Work out progress **from the scroll position every time**, clamped to 0 to 1. Never count events or fire a step once: visitors jump, reload halfway and scroll back.
- Hold the finished state for a while before a scene leaves. A good split is about 60% change and 40% rest.
- In a pinned scene, each step takes 60 to 100% of a screen of scrolling, with at most three steps on a phone. Longer feels stuck. Code and details: [build-recipes.md](build-recipes.md).
- Keep reading order in the HTML the same as on screen.
- `overflow: hidden` on a parent breaks sticky. Use `overflow: clip`.

GSAP ScrollTrigger is for L4 and L5 scenes with many overlapping parts, or sideways travel with events along the way. When it is worth its 46 KB, the code, the cleanup and the rules: [gsap-scroll-scenes.md](gsap-scroll-scenes.md).

### Reveals must have something to reveal
**Never put `content-visibility: auto` on something that opens with `clip-path`, or on anything inside it.** The browser skips painting what it thinks is not visible, and a closed clip counts. The scene opens onto an empty panel, usually only on a phone and only on a fast scroll. `visual-qa.mjs` looks for it ("clip-path reveals are painted before they open"). Use `content-visibility` for plain sections further down, with `contain-intrinsic-size`.

### Motion must not delay the first paint
The hero picture and headline are visible in the first frame, before any script. An entrance on the LCP element is a delay with a curve. Move something beside it, or start from the painted state. This includes kinetic type: letters that start at `opacity: 0` or behind a mask are not a headline yet. Later plates of a pinned hero wait with `display: none` until the page has loaded and painted. The whole list: [asset-pipeline.md](asset-pipeline.md), "The hero picture must be painted at once".

### On a phone, the stage must not cover the words
A sticky stage and text that scrolls past it share a small screen. Put the text in the stage, or give it its own band below, and check 390x844 **and** 390x664. `visual-qa.mjs` fails when a pinned scene covers text that can never be read.

**The stage gets a portrait picture there, not a squeezed landscape one.** Ask for the shape of the window, not only its width, so a phone on its side still gets the wide file:
```html
<picture>
  <source media="(max-width: 767px) and (max-aspect-ratio: 3/4)" srcset="/media/stage-portrait.webp" width="860" height="1520">
  <img src="/media/stage.webp" width="2000" height="1250" alt="...">
</picture>
```
Then check the sharpness: **stretched at most 2.0 times on a phone with 3 pixels per point.** Take the larger of width and height: size on screen in CSS px, times 3, divided by the pixels of the file (for `object-fit: cover`, the part that is cut off counts as shown). A full 390x844 screen needs at least 585x1266. `ambition-check.mjs` prints a note when a main picture is stretched further.

Tested scenes with these traps already solved: [recipes](../recipes/README.md).

## Smooth scrolling (Lenis)
Leave it out by default. Native scrolling is faster, feels right on every device and costs nothing.

| Level | Lenis |
|---|---|
| L1, L2 | **Forbidden.** People there compare, search and jump. Of the 22 measured pages, 17 scroll natively and 1 uses Lenis |
| L3 | No. Use `position: sticky` and native scrolling |
| L4, L5 | Allowed on a desktop with a mouse or trackpad, for scrubbed scenes that stutter with the steps of a mouse wheel. 8 of the 22 measured pages use it |

For that one case, [Lenis](https://github.com/darkroomengineering/lenis):


- **Mouse and trackpad only.** Touch keeps its native scrolling: `syncTouch: false`. That is the default; older versions and tutorials call the option `smoothTouch: false`. Do not even load the file on touch devices.
- **Off with `prefers-reduced-motion: reduce`**, also when the visitor turns that on later.
- It eases the scroll of the visitor. It never changes where they land: no snapping, no longer distances, no locked sections. That would be scroll-jacking.
- It is one more script on the main thread. Run `inp-check.mjs` before and after. If you cannot see the difference with a mouse wheel, remove it.

```js
// smooth.js - load only if the page has a scrubbed scene
const fine = matchMedia('(hover: hover) and (pointer: fine)'), still = matchMedia('(prefers-reduced-motion: reduce)');
let lenis = null, frame = 0;

async function start() {
  if (lenis || !fine.matches || still.matches) return;
  const { default: Lenis } = await import('lenis');
  if (lenis || !fine.matches || still.matches) return;      // it may have changed while loading
  lenis = new Lenis({ lerp: 0.12, syncTouch: false, anchors: true });
  const tick = time => { lenis.raf(time); frame = requestAnimationFrame(tick); };
  frame = requestAnimationFrame(tick);
  // With GSAP, one clock for both: see gsap-scroll-scenes.md
}
function stop() { cancelAnimationFrame(frame); lenis?.destroy(); lenis = null; }

const check = () => (fine.matches && !still.matches ? start() : stop());
fine.addEventListener('change', check); still.addEventListener('change', check);
check();
// In a framework: call stop() and remove both listeners when the page component goes away.
```
Import `lenis/dist/lenis.css` too. Put `data-lenis-prevent` on anything that scrolls by itself, such as a dialog or a code block. `anchors: true` keeps the menu links working. Then test the keyboard (space, End, Tab), links to `#sections`, find in page, and the back button.

## From page to page (View Transitions)
For an **Upgrade with several pages**: the browser fades from one page to the next, and an element both pages share, such as a product photo or the logo, moves to its new place. It is CSS only, for normal links on the same origin. For a single landing page it is a low priority: there is no second page.

```css
@media (prefers-reduced-motion: no-preference) {
  @view-transition { navigation: auto; }        /* in the CSS of both pages */
  ::view-transition-old(root), ::view-transition-new(root) { animation-duration: 200ms; }
  .site-logo { view-transition-name: logo; }
  .product-hero img { view-transition-name: product; }
}
```
- All major browsers support it since Firefox 162 (8 Dec 2026). Older ones open the next page as usual, so it needs no fallback.
- A `view-transition-name` is unique on each page. In a list, give each item its own name, or name only the one that was clicked. Two elements with one name cancel the whole transition.
- 150 to 250 ms. The visitor asked for a page, not for a show. Nothing on the new page waits for it.
- It hides nothing from slow pages: the old page stays until the new one is ready to paint. Keep the new page light.

## Review it
In Polish mode, start by listing the motion that is already there and mark each **keep**, **fix** or **remove**. Removing is often the best improvement.

Then check by hand: play it at a quarter of the speed in the browser's animation panel, scroll fast, scroll back up, reload in the middle, turn on reduced motion, and try it with touch.
