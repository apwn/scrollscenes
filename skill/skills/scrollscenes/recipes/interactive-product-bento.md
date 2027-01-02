---
name: interactive-product-bento
description: Two or three small pieces of the real product that work on the page, such as an API reply to switch, a command list to search and a time slot to pick. Pick it for the middle of an L1 to L3 software page, in place of a grid of feature cards.
style: any
levels: [L1, L2, L3]
beat: guide
pinned: false
needs: real states and wording from the product, HTML and CSS, 1 KB script
weight: under 6 KB, no pictures and no video
---
# Interactive product bento

## Use it when / Not when
- Use it between 40% and 80% of the scroll, when the product can be tried in one press. `raycast`, `resend`, `family`, `rive`, `subframe` and `cal` in the directory run small live demos there.
- Not as decoration. A cell that does nothing when pressed is a feature card, and a demo the real product cannot do is a false claim. Two cells that work beat six that do not.

## Build
```html
<section class="bento" aria-labelledby="bento-h">
  <h2 id="bento-h">So try it here first</h2>
  <div class="bento-grid">
    <article class="cell cell-wide" data-reply>
      <h3>Every reply says what to do next</h3>
      <div class="reply"><h4>Booked</h4><pre tabindex="0"><code>POST /v1/nights        201
{
  "hut": "fernway",
  "bed": 3,
  "stove_lit": "14:30"
}</code></pre></div>
      <div class="reply reply-no"><h4>Hut is full</h4><pre tabindex="0"><code>POST /v1/nights        409
{
  "error": "hut_full",
  "next_free": "2027-10-12",
  "waitlist": "/v1/waitlist"
}</code></pre></div>
    </article>
    <article class="cell" data-find>
      <h3>Any job in a few letters</h3>
      <form action="/docs/search"><label>Find a command <input type="search" name="q" autocomplete="off"></label></form>
      <ul><li>Book a bed</li><li>Move a booking</li><li>Light the stove</li><li>Close the hut</li></ul>
      <p class="found" role="status"></p>
    </article>
    <article class="cell slots">
      <h3>One tap to arrive</h3>
      <fieldset><legend>Arrival</legend>
        <label><input type="radio" name="slot" value="0" checked> 15:00, stove lit 14:30</label>
        <label><input type="radio" name="slot" value="1"> 17:00, stove lit 16:30</label>
        <label><input type="radio" name="slot" value="2"> 19:00, lamp left on</label>
      </fieldset>
      <div class="day" aria-hidden="true"><i></i></div>
    </article>
  </div>
  <p class="bento-note">Illustrative data</p>
</section>
```
```css
.bento { padding: 96px 28px; }
.bento-grid { display: grid; gap: 16px; margin-top: 32px; }
.cell { display: grid; gap: 16px; align-content: start; min-width: 0; padding: 24px; border: 1px solid var(--brand-line, #c9cfd6); border-radius: 16px; background: var(--brand-card, #fff); }
.cell h3, .cell h4, .cell p, .cell ul, .cell pre, .cell fieldset { margin: 0; }
.keys { display: flex; flex-wrap: wrap; gap: 8px; }
.keys button { min-height: 44px; padding: 0 16px; border: 1px solid currentColor; border-radius: 10px; background: none; color: inherit; font: inherit; }
.keys [aria-pressed="true"] { background: var(--brand-ink, #14202b); color: var(--brand-card, #fff); }
.keys button:active { transform: scale(.98); }
.reply pre { min-height: 15rem; box-sizing: border-box; padding: 20px; border-radius: 10px; overflow: auto; background: #e4efe9; color: #123524; font-size: 1rem; line-height: 1.6; }
.reply-no pre { background: #3a1d14; color: #ffe9cf; }
.cell input[type="search"] { display: block; box-sizing: border-box; width: 100%; min-height: 44px; margin-top: 8px; padding: 0 12px; border: 1px solid currentColor; border-radius: 10px; font: inherit; }
.cell ul { min-height: 11rem; padding: 0; list-style: none; }
.cell li { padding: 8px 0; }
.slots fieldset { display: grid; padding: 0; border: 0; }
.slots label { display: flex; gap: 12px; align-items: center; min-height: 44px; }
.day { height: 48px; border-radius: 10px; overflow: clip; background: linear-gradient(90deg, #8fb7d8, #d98a5b, #131a26); }
.day i { display: block; width: 33.34%; height: 100%; box-sizing: border-box; border: 3px solid #fff; border-radius: 10px; }
.slots:has([value="1"]:checked) .day i { transform: translateX(100%); }
.slots:has([value="2"]:checked) .day i { transform: translateX(200%); }
@media (prefers-reduced-motion: no-preference) { .day i { transition: transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1); } }
@media (min-width: 800px) { .bento-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .cell-wide { grid-column: 1 / -1; } }
```
```js
// Replies: the headings become buttons. Without this script both replies stand below each other, and no button is dead.
const cell = document.querySelector('[data-reply]'), replies = [...cell.querySelectorAll('.reply')], keys = document.createElement('div'); let touched = false;
keys.className = 'keys'; keys.role = 'group'; keys.ariaLabel = 'Show a reply';
const show = n => replies.forEach((r, i) => { r.hidden = i !== n; keys.children[i].ariaPressed = String(i === n); });
replies.forEach((r, i) => { const h = r.querySelector('h4'), b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent; h.hidden = true; b.onclick = () => { touched = true; show(i); }; keys.append(b); });
replies[0].before(keys); show(0);
// It shows once that it works, then it waits for the visitor.
new IntersectionObserver((list, io) => { if (!list[0].isIntersecting) return; io.disconnect(); if (matchMedia('(prefers-reduced-motion: no-preference)').matches) setTimeout(() => touched || show(1), 900); }, { threshold: 0.6 }).observe(cell);
// Commands: filters as you type. Without the script the form searches the docs.
const find = document.querySelector('[data-find]'), rows = [...find.querySelectorAll('li')], found = find.querySelector('.found');
find.addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); rows.forEach(r => (r.hidden = !r.textContent.toLowerCase().includes(q))); const n = rows.filter(r => !r.hidden).length; found.textContent = q ? `${n} of ${rows.length} commands` : ''; });
```

## Phone
One column, the strongest cell first. Targets stay 44 px. Code scrolls inside its own box, never the page.

## Still version
The states are instant, and the controls keep working. Without JavaScript both replies are visible, the search goes to the docs, and the slots still answer: they are CSS only.

## Gotchas
- Give every panel the same `min-height`. A cell that changes its size moves the page under the finger.
- Do not loop the demo. It plays one step, once. Anything that runs longer than five seconds needs a pause button.
- Nothing typed here is sent. Say so if the field looks like it takes real data.

## Check
- `ambition-check.mjs` names the control that changed the screen. Alone it is a thin second act: put another scene before or after it.
- Use every cell with the keyboard alone. The status line says how many commands are left.
- Compare each label, field and error with the real product.

## Make it yours
Take the three moments a customer would show a colleague, in the product's own colors, type and wording. Let one cell keep what the visitor did: the slot they picked can return beside the final action.
