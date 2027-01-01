---
name: comic-panel-beat
description: Comic panels land one after the other as they come into view, and at the turn one prop breaks out of its frame. Pick it for a funny or warm story told in short beats by a creator, a family brand or a playful product.
style: SS-04
levels: [L2, L3]
beat: tension
pinned: false
needs: one drawing per panel (SVG or WebP), about 1 KB of script
weight: 10 to 60 KB per panel
---
# Comic panel beat

## Use it when / Not when
- Use it when the story has a character, a clock and a small disaster.
- Not when the brand is formal, or when the drawings do not share one hand. Two panels inside an L2 page are fine.

## Build
```html
<ol class="strip">
  <li class="panel"><figure><img src="/media/p1.svg" width="640" height="480" alt="A parent opens a laptop at a dark kitchen table"><figcaption>5:12 AM. Everybody sleeps.</figcaption></figure></li>
  <li class="panel"><figure><img src="/media/p2.svg" width="640" height="480" alt="A small hand appears on the table edge"><figcaption>5:13 AM. Almost everybody.</figcaption></figure></li>
  <li class="panel panel-turn"><figure><img src="/media/p3.svg" width="640" height="480" alt="A child climbs onto the parent's lap"><figcaption>5:14 AM. New co-founder.</figcaption></figure><img class="prop" src="/media/bear.svg" width="160" height="160" alt=""></li>
</ol>
```
```css
.strip { list-style: none; margin: 0; padding: 48px 20px; display: grid; gap: 32px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); overflow: clip; }
.panel { position: relative; }
.panel figure { margin: 0; border: 3px solid var(--brand-ink, #1d1b19); border-radius: 12px; overflow: clip; background: var(--brand-bg-alt, #fff); }
.panel figure img { display: block; width: 100%; height: auto; }
.panel figcaption { padding: 12px 16px; border-top: 3px solid var(--brand-ink, #1d1b19); font-weight: 600; }
.prop { position: absolute; right: -8px; top: -24px; width: 28%; height: auto; rotate: 8deg; }
.strip.live .panel:not(.in) figure { opacity: 0; transform: translateY(20px) rotate(-1.5deg) scale(.96); }
.strip.live .panel:not(.in) .prop { opacity: 0; transform: translate(-60%, 60%) scale(.94); }
.strip.live .panel figure, .strip.live .prop { transition: transform 500ms cubic-bezier(.34, 1.56, .64, 1), opacity 150ms linear; }
.strip.live .prop { transition-delay: 350ms; }                /* the frame first, then the joke */
```
```js
const strip = document.querySelector('.strip'), calm = matchMedia('(prefers-reduced-motion: reduce)');
if (!calm.matches && 'IntersectionObserver' in window) {
  strip.classList.add('live');
  // One screen can hold a whole row: let it land in reading order.
  const seen = new IntersectionObserver(list => list.filter(e => e.isIntersecting || e.boundingClientRect.top < 0).forEach((e, i) => {
    seen.unobserve(e.target); setTimeout(() => e.target.classList.add('in'), e.isIntersecting ? i * 80 : 0);
  }), { threshold: 0.25 });
  strip.querySelectorAll('.panel').forEach(p => seen.observe(p));
  calm.addEventListener('change', () => { if (calm.matches) strip.classList.remove('live'); });
}
```
- Panels land once. A comic that hops again on every scroll is tiring.
- The overshoot belongs to this style only. Do not carry it into the buttons.

## Phone
One panel per row. The caption is at least 14 px, and the prop stays inside the screen edge.

## Still version
The finished strip, with the prop already out of its frame.

## Check
- Jump to the end and scroll back up: no panel stays empty.
- All words are captions in HTML, none is drawn into a panel.
- Put all panels side by side: same face, clothes and line weight.

## Make it yours
Choose the prop so that it matters later: the bear that climbs out in panel 3 holds the signup letter at the end. Let the clock in the captions run through the whole page.
