# Frame-sequence scrub (L4 and L5)

A short film that plays forward and back with the scroll: a product turns, a door opens, a camera flies through a place. The frames are separate WebP or AVIF files, drawn on a `<canvas>`. Setting `video.currentTime` from the scroll looks simpler, but seeking is slow and jumpy on many phones.

It is the heaviest move in this skill. Use it once per page at most, and only when it **is** the signature move.

## Is it the right tool?
| The scene needs | Use |
|---|---|
| Mist, water, a slow drift that needs no control | A muted video loop, [asset-pipeline.md](asset-pipeline.md) |
| Depth while scrolling | Two to four still layers that move, no frames |
| A sketch that becomes a finished picture | A matched pair and a mask, SS-06 |
| One object or place that changes **shape or view** as the visitor scrolls | A frame sequence |

L1 to L3: no. Their caps have no room for it.

## 1. Estimate before you make anything
Frames multiply every mistake. Know the weight before you generate or encode the whole film.

1. **Write the budget down.** L4 and L5 allow 3 MB for a mobile full scroll and 6 MB on desktop, for the **whole** page ([immersion-levels.md](immersion-levels.md)). Take what the rest of the page needs away first. Then stay under about half the cap: 1.5 MB on phones, 3 MB on desktop.
2. **Trial-encode 5 frames** spread over the clip, at the real size. Include the busiest one:
   ```bash
   bash <skill>/scripts/frames.sh trial raw/turn.mp4 --width 1280 --count 72
   bash <skill>/scripts/frames.sh trial raw/turn-portrait.mp4 --width 540 --count 48
   ```
   It prints the average, the largest and the estimate for the full count, and stops with an error above `--max-kb` (default 3072). `encode` runs the same trial first.
3. **Over budget?** In this order: fewer frames, smaller width, lower quality, plainer background. Blending hides missing frames better than a viewer forgives blur. Flat, dark or softly lit grounds compress far better than foliage, grain and water. In our own trial, a detailed forest scene at 1280 px came to 90 KB per frame: 72 frames would weigh 6.5 MB, more than a whole L5 page may.
4. Tell the user the estimate **and** the cost of generating the film, and get a yes. Then make it.

| | Phone, 9:16 | Desktop, 16:9 |
|---|---|---|
| Size | 540 x 960 | 1280 x 720, 1600 wide only if it fits |
| Frames | 32 to 48 | 48 to 90 |
| Room per frame | 1.5 MB / 48 = 32 KB | 3 MB / 72 = 42 KB |

## 2. Make the film
- **Magnific only** for generated stills and clips. Some public scroll skills use Higgsfield or other generators. Take their technique, not their generator.
- Approve the keyframes first (Step 6): start, end, and each rest between them. Lock the product before that ([asset-pipeline.md](asset-pipeline.md), "Lock the product").
- Generate one clip per move, from approved start frame to approved end frame. The last frame of a clip is the first frame of the next. Otherwise the scene jumps at the joint.
- Ask for one slow, even camera move, fixed light, no cuts, no motion blur, and calm space where the copy goes.
- **Phones get their own film, in 9:16.** Make a separate portrait chain, with its own keyframes and the subject large. [Scroll World](https://github.com/oso95/scroll-world) does the same. The middle of a wide film is a crop, not a composition.
- Look at frames at full size before encoding: hands, edges and the product drift most in the middle of a clip.

## 3. Encode
```bash
bash <skill>/scripts/frames.sh encode raw/turn.mp4          public/frames/wide --width 1280 --count 72
bash <skill>/scripts/frames.sh encode raw/turn-portrait.mp4 public/frames/tall --width 540  --count 48
```
Files are called `000.webp`, `001.webp` and so on. WebP decodes fast everywhere, so it is the default. `--format avif` is often smaller but decodes more slowly: compare both in the trial, then scroll fast on a real phone before you choose it.

Also export 2 to 4 **keyframes** as normal responsive images with `compress-media.sh image`. They are the poster and the reduced-motion version.

## 4. Build
The still version comes first, in HTML. It is also what search engines, no-JS visitors and reduced motion get.

```html
<section class="scrub" style="--len: 300">
  <div class="scrub-stage">
    <picture>
      <source media="(max-aspect-ratio: 3/4)" srcset="/media/turn-tall.webp" width="540" height="960">
      <img src="/media/turn-wide.webp" width="1280" height="720" alt="The lamp folded flat, then open">
    </picture>
    <canvas aria-hidden="true"></canvas>
    <div class="scrub-copy"><h2>Opens with one hand</h2><p>Real text, never inside a frame.</p></div>
  </div>
</section>
<script type="module" src="/scrub.js"></script>
```
```css
.scrub-stage { position: relative; min-height: 100svh; overflow: clip; }
.scrub-stage img, .scrub-stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.scrub-stage canvas { opacity: 0; }
.scrub-copy { position: relative; }
.scrub.live { height: calc(var(--len) * 1svh); }
.scrub.live .scrub-stage { position: sticky; top: 0; height: 100svh; }
.scrub.drawn canvas { opacity: 1; }
```
```js
// scrub.js - frames on a canvas, tied to the scroll position
const SETS = {
  wide: { path: '/frames/wide/', count: 72, w: 1280, h: 720 },
  tall: { path: '/frames/tall/', count: 48, w: 540, h: 960 },
};
const AHEAD = 6;          // decoded frames kept on each side of the current one
const REST = 0.12;        // the first and last part of the scroll hold still
const still = matchMedia('(prefers-reduced-motion: reduce)');

for (const scene of document.querySelectorAll('.scrub')) if (!still.matches && !navigator.connection?.saveData) scrub(scene);

function scrub(scene) {
  const set = matchMedia('(max-aspect-ratio: 3/4)').matches ? SETS.tall : SETS.wide, last = set.count - 1;
  const canvas = scene.querySelector('canvas'), ctx = canvas.getContext('2d', { alpha: false });
  const files = [], ready = new Map(), decoding = new Set(), stop = new AbortController();
  let now = 0, queued = false, near = false;
  canvas.width = set.w; canvas.height = set.h;
  scene.classList.add('live');

  // Coarse first: every 16th frame, then every 8th, 4th, 2nd, all. The scrub works early and gets finer.
  const order = [0, last];
  for (let step = 16; step >= 1; step /= 2) for (let i = 0; i < last; i += step) if (!order.includes(i)) order.push(i);
  async function load() {
    while (order.length) {
      const i = order.shift();
      try {
        const r = await fetch(set.path + String(i).padStart(3, '0') + '.webp', { signal: stop.signal });
        if (r.ok) { files[i] = await r.blob(); ask(); } else if (i === 0) return end();
      } catch { if (stop.signal.aborted) return; if (i === 0) return end(); }
    }
  }

  // Files are small, decoded frames are not: 1280 x 720 is 3.7 MB. Only the ones near the current frame stay.
  async function decode(i) {
    if (!files[i] || ready.has(i) || decoding.has(i)) return;
    decoding.add(i);
    try { ready.set(i, await createImageBitmap(files[i])); } catch { delete files[i]; }
    decoding.delete(i);
    const keep = nearest(now, k => ready.has(k));
    for (const [k, bitmap] of ready) if (Math.abs(k - now) > AHEAD * 2 && k !== keep) { bitmap.close(); ready.delete(k); }
    ask();
  }
  function nearest(i, has) {
    for (let d = 0; d <= last; d++) { if (has(i - d)) return i - d; if (has(i + d)) return i + d; }
    return -1;
  }

  function draw() {
    queued = false;
    if (stop.signal.aborted) return;
    const box = scene.getBoundingClientRect(), raw = -box.top / (box.height - innerHeight);
    const p = Math.min(1, Math.max(0, (raw - REST) / (1 - 2 * REST))), at = p * last;
    now = Math.floor(at);
    decode(nearest(now, k => files[k]));
    for (let k = now - 1; k <= now + AHEAD; k++) decode(k);
    const base = nearest(now, k => ready.has(k)); if (base < 0) return;
    ctx.globalAlpha = 1; ctx.drawImage(ready.get(base), 0, 0, set.w, set.h);
    // Blend the next frame over this one, so 72 frames do not look like 72 steps.
    const next = ready.get(now + 1), mix = at - now;
    if (base === now && next && mix > 0.02) { ctx.globalAlpha = mix; ctx.drawImage(next, 0, 0, set.w, set.h); }
    scene.classList.add('drawn');
  }
  const ask = () => { if (near && !queued) { queued = true; requestAnimationFrame(draw); } };

  // Nothing is downloaded until the scene is one screen away.
  let started = false;
  const watch = new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    if (near && !started) { started = true; for (let i = 0; i < 4; i++) load(); }
    ask();
  }, { rootMargin: '100% 0px' });
  watch.observe(scene);
  addEventListener('scroll', ask, { passive: true, signal: stop.signal });
  addEventListener('resize', ask, { signal: stop.signal });
  // Back to the still version: the first frame does not load, or the visitor turns on reduced motion.
  function end() {
    stop.abort(); watch.disconnect(); ready.forEach(b => b.close()); ready.clear();
    scene.classList.remove('live', 'drawn');
  }
  still.addEventListener('change', end, { once: true });
}
```

- **Why the position, not events:** progress comes from the scroll position every time, so a jump, a reload half-way and scrolling back all land on the right frame.
- **`--len`** is the height of the scene in percent of the screen. 250 to 350 is enough. Each rest has its line of copy, and the copy holds still while it is read ([motion-rules.md](motion-rules.md)).
- **Blending** suits slow, even moves. When something small crosses the frame fast, it shows double edges. Then add frames there, or set `mix` to 0.
- **In the hero:** the poster is the LCP image, preloaded. The first frame must look the same as the poster, or the picture jumps when the canvas takes over. Frames that load at once count toward the 1.5 MB first load.
- The canvas is decoration (`aria-hidden`). The `alt` of the picture and the copy tell the whole story.

## 5. Reduced motion, data saver, no JavaScript
All three see the still version: a normal section with the poster and the text. No frame is downloaded. If the film carries information, such as steps of a mechanism, show the 2 to 4 keyframes below each other with their captions, and hide the extra ones with `.scrub.live`.

## 6. Check
- `weight-check.mjs --level L4`: it scrolls the whole page, so every frame counts.
- `inp-check.mjs`: decoding must not make the buttons slow.
- `motion-sheet.mjs`: the rests rest, no black frame, no jump at a joint between clips.
- By hand: scroll fast, jump to the end with the End key, reload in the middle, scroll back. On a real phone too.
- Turn on reduced motion and block the frame folder. In both cases the poster and the text are still there.

Technique after [Scroll Video Website](https://github.com/musoyangrigor/scroll-video-website-skill) (trial encodes, progressive loading, blended frames) and [Scroll World](https://github.com/oso95/scroll-world) (portrait chain). The code here is our own.
