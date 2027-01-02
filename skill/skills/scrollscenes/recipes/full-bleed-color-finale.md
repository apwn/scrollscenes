---
name: full-bleed-color-finale
description: The brand's strongest color floods the whole screen from one point, and only the offer and one button are left on it. After the click, the next steps open right there. Pick it for the ending of any page with a brand color worth remembering.
style: any
levels: [L2, L3, L4, L5]
beat: cta
pinned: false
needs: one strong brand color, 1 KB script
weight: under 2 KB
---
# Full-bleed color finale

## Use it when / Not when
- Use it when the page has held this color back until now. It works because it is new, and because there is nothing else.
- Not when the color already covers half the page. Then end on the opening scene, changed.

## Build
```html
<section class="finale" id="start">
  <div class="flood" aria-hidden="true"></div>
  <div class="finale-in">
    <h2>Take the route home</h2>
    <p>The map, the hut list and the train times. Free, in one file.</p>
    <a class="finale-cta" href="#vault">Get the route</a>
    <p class="finale-status" role="status"></p>
    <div class="vault" id="vault">
      <h3 tabindex="-1">Three steps and you are there</h3>
      <ol><li>Take the 7:12 to the last stop.</li><li>Follow the red marks for two hours.</li><li>The key is under the third stone.</li></ol>
    </div>
  </div>
</section>
```
```css
.finale { position: relative; z-index: 1; --flood: #2b4bff; --on-flood: #f4f1ea; --on-cta: #111215; color: var(--on-flood); }
.flood { position: absolute; inset: 0; z-index: -1; background: var(--flood); pointer-events: none; }
.finale-in { display: grid; align-content: center; justify-items: center; gap: 24px; min-height: 100vh; min-height: 100svh; padding: 96px 28px; text-align: center; }
.finale h2 { margin: 0; font-size: clamp(3rem, 9vw, 9rem); line-height: .95; }
.finale p { margin: 0; max-width: 40ch; }
.finale-cta { padding: 20px 32px; border-radius: 999px; background: var(--on-flood); color: var(--on-cta); font-weight: 600; text-decoration: none; }
.finale-cta:active { scale: .97; }
.finale-cta:focus-visible { outline: 3px solid var(--on-flood); outline-offset: 4px; }
.vault { width: min(100%, 40rem); padding: 32px; background: var(--on-flood); color: var(--on-cta); text-align: left; }
.vault h3 { margin: 0 0 16px; outline: 0; }
.locked .vault { display: none; }
.finale.live .flood { top: -100vh; top: -100lvh; clip-path: circle(0 at 50% 100%); }          /* it reaches one screen up, over the end of the last section */
@media (prefers-reduced-motion: no-preference) {
  .opened .vault { animation: vault-open 700ms cubic-bezier(.77, 0, .18, 1) both; }
}
@keyframes vault-open { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0 0 0 0); } }
```
```js
const finale = document.querySelector('.finale'), flood = finale.querySelector('.flood'), inside = finale.querySelector('.finale-in'), vault = finale.querySelector('.vault');
const moving = matchMedia('(prefers-reduced-motion: no-preference)'), clamp = n => Math.min(1, Math.max(0, n));
let waiting = false;
function draw() {
  waiting = false;
  if (!finale.classList.contains('live')) return;
  const top = finale.getBoundingClientRect().top, above = flood.offsetHeight - finale.offsetHeight, VH = innerHeight, f = clamp((VH - top) / (VH * 0.85));
  const r = f * f * Math.hypot(innerWidth / 2, VH) * 1.05, y = VH - 40 - top + above;          // from the bottom edge of the screen, where a dock or button sits
  flood.style.clipPath = f < 1 ? `circle(${r.toFixed(0)}px at 50% ${y.toFixed(0)}px)` : 'none';
  inside.style.opacity = clamp((f - 0.65) / 0.3).toFixed(3);                                   // no light words before the color is behind them
}
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
const setup = () => { finale.classList.toggle('live', moving.matches); if (!moving.matches) [flood, inside].forEach(e => e.removeAttribute('style')); ask(); };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); moving.addEventListener('change', setup);
setup();

// The vault is open in the HTML. The script closes it, so nothing is lost without it.
if (location.hash !== '#vault') finale.classList.add('locked');
finale.querySelector('.finale-cta').addEventListener('click', e => {
  e.preventDefault();
  // TODO: a real sign-up or check belongs on the server. Never put keys or secrets in this file.
  finale.classList.replace('locked', 'opened');
  finale.querySelector('.finale-status').textContent = 'The route is open below.';
  vault.querySelector('h3').focus({ preventScroll: true }); vault.scrollIntoView({ block: 'nearest' });
});
```

## Gotchas
- **The button must not have the flood color.** Turn it around: light button, dark words. Body text on the color needs 4.5:1, so check it before you fall for the color.
- **No `content-visibility: auto` on the finale or the vault.** Both open with `clip-path`.
- Say only what is true. If nothing is sent or checked, the status line must not claim it.
- The flood covers the end of the section above. Leave a screen of calm there: no button, no form in its last 20%.
- A sticky header needs its on-color version while the flood is under it.

## Phone
The same. The circle starts at the thumb, which is where the button is.

## Still version
A plain section in the full color, with the vault open below the button when there is no script.

## Check
- Half-way: a clean circle, no headline on the wrong ground.
- Click, then look for the focus: it is on the vault's heading. With a screen reader the status line is read once.
- Without JavaScript the three steps are on the page. Search engines read them too.

## Make it yours
The point where the color comes from is the idea: the lamp of the hero, the dock, a seal, the product's power light. The vault should open like something the brand owns.
