---
name: light-saas-product-reveal
description: A real piece of product UI, built in HTML, reorders while the page holds still, and one row climbs to its place. Pick it when the product changes a position, a status or an order, such as rankings, inbox priority, queues or tasks.
style: SS-05
levels: [L2, L3]
beat: transformation
pinned: true
needs: HTML and CSS only, about 1 KB of script
weight: under 5 KB
---
# Product reveal: the row that climbs

## Use it when / Not when
- Use it when the result is visible in a list the visitor already knows.
- Not when the real product cannot do it. Label invented data "Illustrative example", next to the list.

## Build
```html
<section class="climb">
  <div class="climb-stage">
    <div class="climb-copy"><h2>From the bottom to the top of the list</h2><p>One fix a week, checked by the tool.</p></div>
    <figure class="climb-ui">
      <ol>
        <li class="yours" style="--from: 4"><span>yourshop.example</span></li>
        <li style="--from: -1"><span>bigstore.example</span></li>
        <li style="--from: -1"><span>oldforum.example</span></li>
        <li style="--from: -1"><span>review-site.example</span></li>
        <li style="--from: -1"><span>directory.example</span></li>
      </ol>
      <figcaption>Illustrative example</figcaption>
    </figure>
  </div>
</section>
```
```css
.climb-stage { display: grid; gap: 32px; align-content: center; padding: 64px 24px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); }
.climb-ui { margin: 0; }
.climb-ui ol { margin: 0; padding: 0 0 0 2.5rem; font-variant-numeric: tabular-nums; }      /* the numbers stay, the names move */
.climb-ui li { height: 56px; line-height: 48px; }
.climb-ui span { display: block; box-sizing: border-box; height: 48px; line-height: 46px; padding: 0 16px; border: 1px solid var(--brand-line, #d9dce3); border-radius: 12px; background: var(--brand-bg, #fff); }
.climb-ui .yours span { position: relative; z-index: 1; border: 2px solid var(--brand-accent, #1746a2); font-weight: 600; }
.climb.live { height: 240svh; }
.climb.live .climb-stage { position: sticky; top: 0; height: 100svh; box-sizing: border-box; overflow: clip; }
.climb.live span { transform: translateY(calc((1 - var(--q, 0)) * var(--from) * 56px)); }
```
```js
const climb = document.querySelector('.climb'), calm = matchMedia('(prefers-reduced-motion: reduce)');
let waiting = false;
function draw() {
  waiting = false;
  const box = climb.getBoundingClientRect(), p = -box.top / (box.height - innerHeight);
  climb.style.setProperty('--q', Math.min(1, Math.max(0, (p - 0.15) / 0.6)).toFixed(4));   // the end state rests longer than the start
}
const ask = () => { if (!waiting && climb.classList.contains('live')) { waiting = true; requestAnimationFrame(draw); } };
const setup = () => { climb.classList.toggle('live', !calm.matches); ask(); };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); calm.addEventListener('change', setup);
setup();
```
- The HTML holds the **end** order. `--from` says how many rows lower (positive) or higher (negative) a row starts. The numbers of all rows add up to 0.
- `56px` appears twice: the row height and the step. Change both, or make it a variable.

## Phone
The list comes under the headline and stays above the browser bar at 390 x 664. Five rows, not ten.

## Still version
The end order, with your row on top.

## Check
- Half-way the rows overlap: the moving row is in front, and the others have a solid background.
- The list matches the real product: names of columns, order of events, wording.
- A screen reader reads the end order, and the text beside it says what changed.

## Make it yours
Use the interface the visitor knows best from the product's own world, and let the climbing row be **theirs**: a field in the hero takes their domain or shop name, and the row shows it (`textContent` only, nothing sent). Then stage what made the row move, not only the movement.
