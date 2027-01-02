# Asset pipeline

Goal: a consistent set of scenes that compress well.

**Sources, in this order**
1. The brand's own photos, footage, mascot and illustrations.
2. Visuals drawn in code: HTML, CSS and SVG. For L1 and L2 this is usually enough, and it can carry L3 and L4. How to draw them well: [build-recipes.md](build-recipes.md).
3. Generated images and video, made with **Magnific** only (for stills, `imagen-nano-banana-3`). Do not switch to another generator.

If Magnific is not available, say so and use sources 1 and 2, or licensed stock the user approves. Tell the user the expected number of generations first, and never buy credits or upgrade a plan without approval.

## Imagery default: generated images for story pages and for product, food and place subjects

- **Plan generated imagery (Magnific, stills with `imagen-nano-banana-3`) by default** when the page is **L3, L4 or L5**, and for **any product, food or place subject** at any level. A drawn SVG scene is a fallback there, not the default.
- **Use flat SVG illustration only when the brand already uses it**: its site, packaging or social posts are illustrated in that style, or the user asks for illustration. Say in the plan which case applies.
- **L1 and L2 software pages** can stay in HTML, CSS and SVG, unless the subject is a physical product or place.
- The brand's own photos still come first (source 1). Generated images fill the scenes the brand has no photos for.
- **Large flat scenery in SVG is a warning** (`svg-scenery` in anti-slop-check): an inline drawing of 300 x 200 px or more that is neither a chart nor a mock-up. On L3 to L5 replace it with photography or a generated image. A real chart or diagram gets `role="img"`, a label and `data-diagram`.
- Keep the logo, icons and UI drawn in SVG. For a new logo, generated pictures are mood or texture references only. Replace the scene art: hero, product and ingredient details, process or place scenes, step stills, and the closing scene.

**Prompt guidance**
1. Write one art direction before generating: palette taken from the brand tokens (name the hex colors), light (direction, time of day, softness), lens and camera height, texture (photographic, film grain, matte), and what must stay out of frame. Reuse that paragraph word for word in every prompt.
2. Generate the hero first. Pass it as a style reference (`references: [{ "type": "image", "identifier": "<hero creation id>" }]`) to every later image so the set looks like one hand.
3. **Generate each hero, story step and product image on its own, at full resolution.** No grid crops for these: they come out soft. A grid (for example 2x2) that you crop afterwards is only acceptable for small decorative details.
4. **One distinct image per scroll step**, matched to that step's copy, including the closing scene. Never reuse one photo for several steps, and never darken a day photo to make the night scene: generate the night scene.
5. **Portrait first, then wide.** Compose every full-screen picture in 9:16 for the phone, and approve that one. The wide version follows with the portrait as its reference (or by extending it), for 16:9 on a desktop. **Minimum resolution:** the portrait at least 585x1266, better 1080 px wide or more. The wide hero as large as the model allows and the budget covers, at least 2048 px wide, like other full-bleed images.
6. **Give the product one large product moment**, not a row of thumbnails or a small picture in a big empty block. Give each product detail its own image. A detail crop of the same product shot still repeats the product: if the budget does not allow separate shots, tell the user so.
7. Leave calm, low-detail space where the headline and CTA sit, and name that side in the prompt ("open sky and pale water on the left third"). How to set the text over it is under "Text over photos".
8. No text, labels, logos or watermarks in the image, and **no AI label on it** (see "No AI labels"). No people's faces unless the story needs a person; hands and a figure seen from behind are safer.
9. Keep the product identical across images (see "Lock the product").
10. **Quote the total before generating.** Check the cost of each resolution first (for example with Magnific's cost estimate), multiply by the number of images, and tell the user the number of generations and the total credits. On `imagen-nano-banana-3` a 4K generation cost about 145 credits and a 2K generation about 65 (30 Dec 2026). If the total is over budget, a 2K hero is the first saving. Never buy credits without approval.

**No AI labels**
- A generated picture on the page carries no "Illustrative AI image", "AI-generated", "AI image" or "Made with Magnific": not as a label, badge, caption, tooltip or watermark. A caption says what the picture shows, or there is none.
- The alt text describes the picture, not how it was made.
- Illustrative **data** is different: example figures, a made-up inbox or chart keep their "Illustrative example".
- Honesty comes from the choice of picture. Never pass a generated image off as the real room, dish, customer or result. If visitors would take it for one, use a real photo.
- `content-check.mjs` fails on such a label (`image-label`). A page that sells AI images puts its sample output in `data-exhibit`.

**Text over photos**
- Use a soft gradient scrim that fades into the photo, never a solid or white panel.
- Check the contrast at 390 and 1440: at least 4.5:1 against the part of the photo behind the text.
- On phones, do not push the photo down and fill the gap with a flat color. That reads as a banner again. Keep the portrait picture behind the text.

**Delivery**
- Export AVIF with a WebP fallback in `<picture>`, at two or more widths each. Export the hero at least as wide as its largest displayed size: 1440 px for a 1440 CSS px screen at 1x, more for 2x screens. Never upscale a smaller file in the browser.
- Set `sizes` to the real displayed width, not `100vw` by habit, and pin the phone file with a `media` query (section 4). The weight caps still apply.
- Lazy-load everything below the fold. The hero loads eagerly. If you preload it, keep the preload in sync with the source the browser picks (same format, `imagesrcset`, `imagesizes` and `media`), or the phone downloads two heroes. Check the network panel at 390 and 1440.
- Give every image width and height, a real alt text, and a focal point (`object-position`) checked at 390 and 1440.
- Put images inside `dt` or `dd` only through their content, never as a direct child of a `div` inside a `dl`. On phones, stack a photo above its label instead of squeezing it into a narrow column.
- Rerun the gate, craft lint and Lighthouse mobile after the swap, and compare weights with the drawn version.

## Concept frames: three directions before any code (Step 5)
For Overhaul, New and a major Upgrade. What makes a direction, and how to choose: [design-plan.md](design-plan.md).

1. **Read the cap** in `intake.md`: `- Magnific credit cap: <number>`. No line, no generation. Then write the **credit plan** under it, for the whole project:
   ```
   - Magnific credits planned: 520, 3 concept frames x 65 and 5 page images x 65
   - Magnific credit reserve: 65
   ```
   Planned plus reserve stays within the cap. The reserve is one image, unspent, for the fix that always comes. Only the user can give it up. `plan-check.mjs` compares the numbers.
2. **Quote the round**, then generate. `imagen-nano-banana-3` at 2K is about 65 credits per image:
   - **Full:** 3 directions x 3 portrait frames (hero, mid-scroll climax, conversion moment) = 9 images, **about 585 credits**.
   - **Tight:** 3 directions x 1 portrait hero frame = 3 images, **about 195 credits**. Make the other two frames only for the winner, about 130 more.
   - Keep enough for the page itself: 5 to 9 images, about 325 to 585. If the cap does not cover both, take the tight round.
3. **Portrait, 9:16, for a 390 px phone.** That is the picture the user judges. Only the winner gets its desktop frames, made from its portrait ones: 1 to 3 more images, about 65 to 195 credits. With "desktop first" and its reason in `intake.md`, turn the two around.
4. **One art direction per direction**, written before its first frame (see "Prompt guidance"). Generate its hero first and pass it as the reference for its climax and conversion frame. Never pass one direction's hero to another: they grow alike.
5. **Ask for the monument.** Name the centerpiece, how much of the frame it fills, the camera height and the light: "a torn paper wall fills the frame from edge to edge, seen from the front, low evening sun through the tear from the right". Generic mood words give a generic picture.
6. **Climax frames show a changed state** of the same thing, not a second subject.
7. Save them as `scrollscenes/storyboard/directions/a-hero.png`, `a-climax.png`, `a-convert.png`, and so on, the desktop ones as `b-hero-desktop.png`. `plan-check.mjs` looks for portrait pictures there. Set headline and button over them in HTML, in the brand's font: nobody can judge a page from a bare picture.
8. **Log every generation** in `qa-notes.md` under "Credit log", right after it ran, failed images included: one row with the cost and the running total. Then update `- Magnific credits spent: 195`.
   ```
   | # | What | Credits | Running total |
   |---|---|---|---|
   | 1 | A hero, portrait | 65 | 65 |
   | 2 | B hero, portrait | 65 | 130 |
   ```
   Look at the running total before the next one. Would it pass the cap? Stop and ask.

The frames of the winner become the first storyboard frames. Do not pay for them twice.

## 0. Storyboard before code (Step 6)
- Make one keyframe per key scene, and always one for the screenshot moment and one for the signature move. Use the brand's real palette and characters.
- **Every frame is drawn for the phone first,** 9:16 at 390 px, with the headline and the button set over it. Then adapt it: what does the desktop do with the extra width? Hero, climax, second act and conversion always get both.
- **Every full-screen plate gets both pictures here**, not during the build: the portrait one that was approved, and the wide one made from it. Count both in the credits. One wide file can serve both only if its 9:16 middle **is** the approved phone frame and stays sharp there. A 16:9 picture on a 390x844 screen shows about a quarter of its width, so that is rare.
- Show the keyframes in story order with their headlines, the phone row on top, and get approval before writing page code.
- Keep them in `scrollscenes/storyboard/`. If the page will be drawn in code, draw the frames in SVG or HTML instead of Magnific. They become the page's art.

## 1. Lock the look
- Write a short style sheet: palette, lighting, lens/camera feel, texture (photo, illustration, 3D), characters and their fixed features.
- Generate one reference still per scene first. Approve the stills with the user before making video.

- **One hand made it all.** Before you use a set of generated images, put them next to each other at the same size and check: light from one direction and of one color, the same materials and textures, the same line or lens, the same grain, the same faces and objects in every scene. Remake the odd one out. One image that does not belong looks worse than one image fewer.
- Look closely at hands, text, logos and repeated patterns. Never put words into a generated image: text is HTML.

### Lock the product
When the same product (a ring, a bottle, a shoe, a building) appears in more than one generated picture, words alone do not hold its design. In the ScrollScenes test of 30 Dec 2026 every sketch and color pair lined up to the pixel, yet the ring was a plain band with four prongs in one panel and an ornate one with scrollwork in the next. Lock the design first:

1. **Write the fixed details** in `scrollscenes/product.md`, one per line, with counts and with what is absent. Leave nothing to taste:
   ```
   - Stone: emerald cut, long side 1.4 times the short side, eight corners, flat table
   - Setting: four single claw prongs, one at each corner, open gallery
   - Band: plain, round profile, same width all the way, no engraving, no scrollwork, no side stones
   - Metal: yellow gold, polished
   ```
   If the product exists, take the details from it or from its photos, never from a prompt.
2. **Make one product sheet:** a single image with the front, three-quarter and side views of the same design, on a plain ground, in the page's art style. Put the whole list in the prompt. If the three views disagree with each other or with the list, make it again.
3. **Get the sheet approved** before any panel exists. Save it as `scrollscenes/storyboard/product-sheet.png`.
4. **Pass the sheet to every panel** as a reference of type `image` in Magnific (`references: [{ "type": "image", "identifier": "<creation id of the sheet>" }]`), **and** paste the full list into every prompt. Not "the same ring as before": the model does not see the panel before. For a color pass, give both references, the sketch for the composition and the sheet for the product, and say which is which.
5. **States that differ on purpose** (a rough stone, a ring without its stone) are named in the prompt, together with what stays the same: "the stone is not set yet; band, gallery and four prongs exactly as on the sheet". A half-finished product shows the finished product's shape as far as it goes.
6. **Compare every panel with the sheet**, side by side, before you compress anything:
   ```bash
   node <skill>/scripts/product-check.mjs --sheet scrollscenes/storyboard/product-sheet.png --details scrollscenes/product.md \
     --out qa/product-sheet.jpg panel-3.webp@520,380,200,270 panel-4.webp@63%,36%,14%,32%
   ```
   Give each panel a box around the product (`x,y,w,h`). The script builds the picture and prints the questions. You answer them, detail by detail. One "no" means: make that panel again. If you cannot, crop the product out, or tell the client.

**Alignment is not consistency.** `lock-check.py` compares a sketch with its own color pass. It passes a pair that shows the wrong product twice.

## 2. Make scenes
- **Video loops** (cinematic styles): 5-10 s clips with slow, subtle motion (mist, water, light, slight camera drift). Avoid fast cuts and big camera moves; they compress badly and distract from text.
- **Portrait first:** make the 9:16 hero for phones, then the wide one from it. A crop of a wide film is the last resort.
- **Illustrated styles:** one illustration per panel, same character sheet, generous empty space where captions will go.
- **Explorable worlds:** one background plate plus separate object layers (transparent PNG/WebP) for parallax and clickable objects.
- **Cutouts** for foreground parallax: transparent background, simple edges.
- **Real product UI:** screenshot the real product. Do not invent UI that the product does not have.

- **Frames for a scroll scrub** (L4 and L5): not a video file but 32 to 90 stills, with a separate 9:16 film for phones. Estimate the weight with 5 trial frames before you generate the film: [frame-sequence-scrub.md](frame-sequence-scrub.md). Magnific only, like everything else here.

## 3. Compress (scripts/compress-media.sh)
```bash
bash <skill>/scripts/compress-media.sh video  raw/hero.mp4  public/media/hero            # hero-d.mp4 (1920w), hero-m.mp4 (960w)
bash <skill>/scripts/compress-media.sh video  raw/hero-portrait.mp4 public/media/hero-portrait --mobile-width 540
bash <skill>/scripts/compress-media.sh poster raw/hero.mp4  public/media/poster-hero --mobile-width 800
bash <skill>/scripts/compress-media.sh image  raw/panel.png public/media/panel --widths 720,1200
bash <skill>/scripts/compress-media.sh audio  raw/ambience.wav public/media/ambience
```
- Loops get a short crossfade from tail to head so the loop point is invisible (`--loop-fade`, default 0.6 s).
- Audio is stripped from video loops. Ambient sound is a separate file, loaded only after the visitor turns sound on.
- Targets that fit the L4 and L5 budget in [immersion-levels.md](immersion-levels.md):

  | File | Mobile | Desktop |
  |---|---|---|
  | Hero video | ≤ 650 KB | ≤ 2 MB |
  | Hero poster | ≤ 120 KB | ≤ 300 KB |
  | Each chapter video | ≤ 400 KB, three at most | ≤ 800 KB |
  | Each still | ≤ 85 KB at 720w | ≤ 220 KB at 1200w |

  L3 has no room for a hero video: use stills and layered plates. L1 and L2 use code-drawn visuals and a few small images.
- If a file is too big, raise `--crf` (for example 36-38) or reduce width before cutting scenes.
- AV1 or VP9 (`--webm`) can be smaller, but check the result: at similar quality they are not always smaller, and H.264 plays everywhere.

## 4. Deliver
- Use `<picture>` with a `media` query to pin the phone file. A plain `srcset` with `sizes="100vw"` makes a 3x phone download the 1200w file.
- Choose mobile or desktop video sources by viewport.
- Keep originals in `raw/` and web files in `public/media/`.
- Record where each asset came from and its license in a credits note.


### The hero picture must be painted at once
A page can load its hero in 0.4 s and still show it after 3 s. That gap is **render delay**, and on phones it is the usual reason for a bad LCP in immersive pages.

**First find out which element LCP is.** Lighthouse and `weight-check.mjs` name it. A picture that fills the whole screen counts as a background for Chrome, so behind a full-bleed hero the LCP is usually the headline or the paragraph. Then a smaller picture alone does not fix it: read "When the headline is the LCP" below.
1. **Never wait for a script.** No `opacity: 0`, `visibility: hidden`, closed `clip-path` or "ready" class on the hero picture or the headline at first paint. Motion starts from the painted state.
2. **Preload what the phone really uses**, with the same `media`, format and sizes as the `<picture>`:
   ```html
   <link rel="preload" as="image" type="image/avif" href="hero-m.avif" media="(max-width: 767px)" fetchpriority="high">
   <link rel="preload" as="image" type="image/avif" href="hero-d.avif" media="(min-width: 768px)" fetchpriority="high">
   <picture>
     <source type="image/avif" media="(max-width: 767px)" srcset="hero-m.avif">
     <source type="image/avif" srcset="hero-d.avif">
     <img src="hero-d.webp" width="1440" height="900" fetchpriority="high" alt="...">
   </picture>
   ```
3. **Keep the other plates of a pinned stage out of the first paint.** They lie on top of or under the hero, so `loading="lazy"` does not help: they count as visible. Give them `display: none` until the page has loaded **and** the browser has painted once, then show them from the scene's own script. `load` alone is too early: on a fast line it comes before the first paint. Without a script they stand below each other as normal pictures. Code: [pinned-stage-world-morph](../recipes/pinned-stage-world-morph.md).
4. **Little CSS before the picture.** Inline what the first screen needs. Styles for later scenes load afterwards. A 60 KB stylesheet delays everything.
5. **Decode before you swap.** `await img.decode()` before a plate becomes visible, or the scroll stutters.

Lighthouse shows the four parts of LCP. A large "render delay" is points 1, 3 or 4. A large "load delay" is point 2.

#### When the headline is the LCP
Text has no file of its own, so the breakdown shows load delay 0, load time 0 and everything after the first byte as render delay. A share of 80% is normal and proves nothing: a page with 1,954 ms had 77%, one with 2,854 ms had 84%. Do not conclude from it that an animation hides the headline. Check three things in the report:
1. **Simulated or observed?** Lighthouse loads the page at full speed and then *calculates* the slow phone (`throttlingMethod: simulate`). The 2,854 ms was such a result: in the recording, the headline was painted after 101 ms (`observedLargestContentfulPaint` in the `metrics` audit).
2. **What finished before that observed paint?** The `network-requests` audit lists it with size and priority. The calculation charges the headline for those files, above all the ones with high priority.
3. **Is the headline really hidden?** Look at the HTML and CSS with scripts blocked. Only then blame an intro.

**Measured on one page** (31 Dec 2026: full-bleed photo hero, pinned stage with three more plates, styles inline, headline visible in the HTML, Lighthouse 12.8.2 mobile, simulated, three runs each on a busy machine):

| Version | LCP | Downloaded before the first paint |
|---|---|---|
| As built: the other plates start at `load` | 3,235 / 3,013 / 2,914 ms | 11 files, 340 KB |
| Same page, the other plates start after the first paint | 2,006 / 1,990 / 2,106 ms | 8 files, 143 KB |
| Same page, the other plates start one frame after `load` | 2,526 / 1,888 / 3,161 ms | 7 to 11 files, 142 to 340 KB |

On the fast local line `load` fired before the first paint, so three plates (203 KB, high priority) were finished before the headline was painted, and the calculation charged it for them. The headline itself was never hidden. **What this proves is the score.** On a line that was really slowed down, the headline came after 1.3 to 2.0 s as built and after 1.1 to 1.5 s with the change (six runs each): the ranges overlap, so a gain for visitors is likely but not proven. One frame of waiting is not enough. Wait for the browser's own paint entry:
```js
const painted = () => { setTimeout(ready, 3000); new PerformanceObserver(l => l.getEntriesByName('first-contentful-paint').length && setTimeout(ready)).observe({ type: 'paint', buffered: true }); };
if (document.readyState === 'complete') painted(); else addEventListener('load', painted);   // ready() may run twice
```

**General rules, not measured one by one on that page:**
- **The headline is in the first HTML paint**, in its final place, readable with scripts and web fonts blocked. No kinetic type that starts at `opacity: 0`, behind a mask or split into letters by a script. The opening move belongs to something beside it, or starts from the painted headline.
- **The font never holds the words back.** `font-display: swap` (or `optional` when a late swap would show), a subset, and a fallback with `size-adjust`, `ascent-override` and `descent-override`. A swap that makes the headline larger or breaks its lines counts as a new, later LCP.
- **Few things at high priority.** Every preload shares the line with the HTML. Preload the hero picture and one font for the headline, nothing else. Pictures further down and textures get `loading="lazy"` or `fetchpriority="low"`, and big pictures `decoding="async"`.
- **Little work before the first paint.** Scripts with `defer`, one line in the head at most. Measuring the layout, building SVG and starting the scroll engine can wait until the page is painted.
- **Text files compressed.** Test on a server that sends gzip or brotli, like the host will.

## 5. Matched pairs and delivered art (Fresco and other sketch-to-finish effects)
- Lock the product first if one appears in more than one panel (section 1). Then generate the sketch, then the color pass with the sketch as the `image` reference, asking for the same composition and every object in place. In the ScrollScenes test of 30 Dec 2026, Magnific `imagen-nano-banana-3` at 2k kept all four pairs aligned at 0 px shift (edge correlation 0.69 to 0.83), for 65 credits per image.
- Check the lock with `python3 <skill>/scripts/lock-check.py sketch color [...]`.
- Check continuity across panels, not only inside a pair. A product in several panels needs the product sheet from "Lock the product" above, passed to every prompt, and `product-check.mjs`.
- Ask for empty space where the copy goes, and check shadows: a dark shadow at one edge can look like a stain on the page.
- Compress with `compress-media.sh image`. It names files `OUT-<width>.webp`; rename to the style's scheme if the style uses one (`-sm` for 720w).
- If the client delivers finished art, check it with the style's checklist before writing the story.
