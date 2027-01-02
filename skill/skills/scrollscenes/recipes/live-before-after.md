---
name: live-before-after
description: Two real pages side by side as prints, the old one small and the new one large, and the new one opens as a live page you can scroll. Pick it as proof for anyone who changes things, such as designers, builders and tools.
style: any
levels: [L1, L2, L3, L4, L5]
beat: proof
pinned: false
needs: screenshots of both pages at the same size, the finished page on its own address, no script
weight: 30 to 60 KB per print, only when it comes near the screen
---
# Live before and after

## Use it when / Not when
- Use it when the result can be visited. A live page is the strongest proof there is.
- Not with invented "before" pages or a client who did not agree. A test project is fine if the caption says so.

## Build
```html
<section class="proof" aria-labelledby="proof-h">
  <h2 id="proof-h">Same facts, different page</h2>
  <article class="pair">
    <h3>Fernway, a mountain hut</h3>
    <figure class="print">
      <img src="/proof/fernway-before-720.webp" srcset="/proof/fernway-before-720.webp 720w, /proof/fernway-before-1200.webp 1200w" sizes="(max-width: 799px) 100vw, 30vw" width="1200" height="750" loading="lazy" decoding="async" alt="The old Fernway page: a stock photo and three equal boxes">
      <figcaption>Before</figcaption>
    </figure>
    <figure class="print">
      <a href="/demos/fernway/" aria-label="Scroll the live Fernway demo"><img src="/proof/fernway-after-720.webp" srcset="/proof/fernway-after-720.webp 720w, /proof/fernway-after-1200.webp 1200w" sizes="(max-width: 799px) 100vw, 60vw" width="1200" height="750" loading="lazy" decoding="async" alt="The new Fernway page: the hut at dusk, with one window lit"></a>
      <figcaption>After. <a href="/demos/fernway/">Scroll the live Fernway demo</a></figcaption>
    </figure>
    <p>Test project. Mobile first load 251 KB transferred, measured on 31 December with <code>weight-check.mjs</code>.</p>
  </article>
</section>
```
```css
.proof { padding: 80px 28px; }
.pair { display: grid; gap: 24px; }
.pair > * { margin: 0; }
.print img { display: block; width: 100%; height: auto; aspect-ratio: 8 / 5; object-fit: cover; object-position: top; background: #ddd8cc; }
.print > a { display: block; }
.print a:focus-visible { outline: 3px solid currentColor; outline-offset: 4px; }
.print figcaption { padding-top: 12px; }
.print a { color: inherit; }
@media (min-width: 800px) {
  .pair { grid-template-columns: 1fr 1.98fr; align-items: end; }        /* the old one small, the new one large */
  .pair > h3, .pair > p { grid-column: 1 / -1; }
}
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .print > a { overflow: clip; }
  .print > a img { transition: scale 200ms ease-out; }
  .print > a:hover img { scale: 1.015; }
}
```
On the demo page, so that it never competes with the real page in search:
```html extra
<meta name="robots" content="noindex, follow">
```

## Gotchas
- **Name the link after where it goes.** A link around a picture takes its name from the alt text, which describes the picture. `aria-label` on that link says the action, and starts with the same words as the visible link in the caption.
- Do not list `noindex` pages in the sitemap, and do not block them in `robots.txt`: a crawler that may not open the page never sees the tag.
- Both shots at the same width, at the top of the page, with cookie banners closed.
- Every number under a print comes from the same quiet run of the checks as the verdict, with date and method. See "Numbers you publish" in [qa-and-polish.md](../references/qa-and-polish.md).

## Phone
One column, before first. Use phone screenshots in `<picture>` if the change is about the phone.

## Still version
It is one already. Without a script everything works.

## Check
- No print is loaded before it comes near the screen, and nothing moves when it arrives (`width`, `height` and `aspect-ratio`).
- Tab through: each pair has a visible ring, and a screen reader says the demo's name.
- Open every demo from the built site, not from your machine. It needs its own way back.

## Make it yours
Hang the prints the way the brand would: pinned to a board, on a contact sheet, as two stamps. Two or three pairs are enough. Say what changed in one line the client would sign.
