---
name: floating-chapter-dock
description: A small pill at the bottom of the screen names the chapter you are in, shows how far you are, jumps to the others, and steps aside when it would cover something. Pick it for pages with 3 to 5 chapters or pinned worlds.
style: any
levels: [L2, L3, L4, L5]
beat: guide
pinned: false
needs: 3 to 5 chapters with short names, 1 KB script
weight: under 2 KB
---
# Floating chapter dock

## Use it when / Not when
- Use it when chapters are long or pinned and the visitor needs to know where they are. It can also carry the story: here a light, there a label.
- Not on a page of three screens, and not next to a sticky bottom button. One thing owns the bottom edge.

## Build
```html
<nav class="dock" aria-label="Chapters">
  <ol><li><a href="#ridge">Ridge</a></li><li><a href="#river">River</a></li><li><a href="#night">Night</a></li><li><a href="#book">Book</a></li></ol>
  <span class="dock-bar" aria-hidden="true"><i></i></span>
</nav>
<section id="ridge"><h2>Up on the ridge</h2></section>
<section id="river"><h2>Down to the river</h2></section>
<section id="night"><h2>Night in the hut</h2></section>
<section id="book" data-dock-clear><h2>Book the hut</h2><a href="/book">Book a night</a></section>
```
```css
.dock ol { display: flex; gap: 4px; margin: 0; padding: 0; list-style: none; }
.dock a { display: grid; place-items: center; min-height: 44px; padding: 0 16px; border-radius: 999px; color: inherit; text-decoration: none; white-space: nowrap; }
.dock-bar { display: none; }
.dock.live { position: fixed; z-index: 6; left: 50%; bottom: calc(16px + env(safe-area-inset-bottom)); translate: -50% 0; max-width: calc(100vw - 32px); padding: 4px; border-radius: 999px; overflow: clip; background: #14202b; color: #fff; }
.dock.live .dock-bar { display: block; position: absolute; inset: auto 20px 4px; height: 2px; background: rgb(255 255 255 / .2); }
.dock-bar i { display: block; height: 100%; background: currentColor; transform: scaleX(0); transform-origin: 0 50%; }
.dock.live a[aria-current] { background: #fff; color: #14202b; }
.dock a:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }
.dock.away { opacity: 0; visibility: hidden; }
@media (prefers-reduced-motion: no-preference) { .dock.live { transition: opacity 200ms ease-out, visibility 200ms; } }
@media (hover: hover) and (pointer: fine) { .dock.live a:not([aria-current]):hover { background: rgb(255 255 255 / .12); } }
.dock.live a:not([aria-current]) { width: 44px; padding: 0; font-size: 0; }                    /* on a phone a dot stands for the name, which stays for screen readers */
.dock.live a:not([aria-current])::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
@media (min-width: 600px) {
  .dock.live a:not([aria-current]) { width: auto; padding: 0 16px; font-size: inherit; }
  .dock.live a:not([aria-current])::before { content: none; }
}
```
```js
const dock = document.querySelector('.dock'), links = [...dock.querySelectorAll('a')], bar = dock.querySelector('.dock-bar i');
const chapters = links.map(a => document.querySelector(a.hash)), clear = [...document.querySelectorAll('[data-dock-clear], footer')], clamp = n => Math.min(1, Math.max(0, n));
let waiting = false, current = -1;
function draw() {
  waiting = false;
  const at = chapters.map(c => c.getBoundingClientRect().top), me = dock.getBoundingClientRect(), VH = innerHeight;   // read first, then write
  const covers = clear.some(e => { const b = e.getBoundingClientRect(); return b.top < me.bottom + 8 && b.bottom > me.top - 8; });
  const now = Math.max(0, at.findLastIndex(top => top <= VH * 0.4));
  if (now !== current) { current = now; links.forEach((a, i) => (i === now ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'))); }
  bar.style.transform = `scaleX(${clamp((VH * 0.4 - at[0]) / (at.at(-1) - at[0])).toFixed(4)})`;
  const away = covers && !dock.contains(document.activeElement);                    // never take a control away from the keyboard
  dock.classList.toggle('away', away); dock.inert = away;
}
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
dock.classList.add('live'); links.forEach(a => a.addEventListener('click', () => a.blur()));
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();
```
**Chapters inside a pinned stage** all start at the same place, so `#dusk` cannot scroll there. Put empty marks into the stage and link to those:
```html extra
<div class="worlds" style="position: relative"><i class="mark" id="dusk" style="position: absolute; top: calc(100% / 3)"></i> ... </div>
```

## Gotchas
- Put `data-dock-clear` on every form, final button and vault. A dock over the button that sells is the worst bug this card can cause.
- `inert` when away, or keyboard users tab through an invisible dock.
- A glass pill is a cliche. A solid one in the brand's ink reads better over photographs.

## Phone
Only the current chapter shows its name. At 360 px four chapters need about 250 px. Every target stays 44 px. `env(safe-area-inset-bottom)` needs `viewport-fit=cover` in the viewport tag.

## Still version
Without the script it is a plain row of links where it stands in the HTML, for example under the hero. With reduced motion it works the same and appears and leaves at once. Do not add smooth scrolling to the jump.

## Check
- At 360 and 390 px it covers no button, form field or line of text that cannot be scrolled free.
- Press every link, also inside a pinned stage. The right chapter is current after the jump.
- Contrast on the lightest and the darkest chapter.

## Make it yours
Name the chapters in the page's own words. Let the dock take part: its color can become the ground of the last scene, as in [full-bleed-color-finale](full-bleed-color-finale.md).
