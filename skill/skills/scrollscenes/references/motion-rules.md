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
| `--ease-draw` | `cubic-bezier(0.65, 0, 0.35, 1)` | Lines that draw, wipes, highlights |
| `--ease-pop` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | One playful pop, SS-04 only |
| `linear` | | Scroll, marquees, spinners, progress. Never a hover |

Define only the curves you use, two or three per page. `cubic-bezier(0.4, 0, 0.2, 1)` is fine for a change of color, but looks weak on movement.

By level: L1 moves its controls and has at most one kind of reveal. L2 adds content reveals. L3 adds one signature scene. L4 and L5 may use long reveals and scrubbed scenes. Controls stay at 200 ms or less on every level.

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
- Hover effects sit inside `@media (hover: hover) and (pointer: fine)`. Give touch a pressed state instead.
- Interactions can be interrupted: use transitions for states, keyframes for one-off scenes. For an entrance on something the visitor can also control, use a transition with `@starting-style`.
- One kind of reveal does not fit every section. If each block fades and slides up, remove most of them and keep the ones with a job.
- Nothing essential loops. Loops pause when offscreen, and anything that moves for more than 5 seconds can be paused.

## Reduced motion
Gentler, not empty. Every element shows its final state. Short opacity changes, up to 200 ms, may stay. Movement, parallax, scrubbing and autoplay go. A pinned scene becomes a normal section, without the extra scroll length.

## Build order
1. The page in its final state, without motion. This is also the no-JS version.
2. Simple reveals and progress in CSS, as below. Pinned and scrubbed scenes behind a class that the scene's own script sets. If the script fails, nothing stays hidden.
3. The phone gets its own arrangement: shorter pins, fewer layers, no hover-only content.

## Which tool

| Motion | Use |
|---|---|
| Something appears when it comes into view | **CSS `view()`** (default) |
| Progress bar, reading position, a line that grows with the page, light parallax | **CSS `scroll()` or `view()`** (default) |
| Pinned scenes, several steps, swapped texts, anything that must hold and rest | `position: sticky` plus JavaScript, or GSAP ScrollTrigger |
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

If you use GSAP ScrollTrigger:
- Register the plugin once. Put the trigger on the timeline, not on the tweens inside it.
- Create triggers from top to bottom of the page. Call `ScrollTrigger.refresh()` after fonts and images are ready.
- Use `scrub` or `toggleActions`, not both.
- Horizontal scenes that use `containerAnimation` need `ease: "none"`.
- Use `gsap.matchMedia()` for phone, desktop and reduced motion. Kill triggers when the component goes away.
- No markers in production.

## Review it
In Polish mode, start by listing the motion that is already there and mark each **keep**, **fix** or **remove**. Removing is often the best improvement.

Then check by hand: play it at a quarter of the speed in the browser's animation panel, scroll fast, scroll back up, reload in the middle, turn on reduced motion, and try it with touch.
