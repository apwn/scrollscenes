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
- Keep the logo, icons and UI drawn in SVG. Replace the scene art: hero, product and ingredient details, process or place scenes, step stills, and the closing scene.

**Prompt guidance**
1. Write one art direction before generating: palette taken from the brand tokens (name the hex colors), light (direction, time of day, softness), lens and camera height, texture (photographic, film grain, matte), and what must stay out of frame. Reuse that paragraph word for word in every prompt.
2. Generate the hero first. Pass it as a style reference (`references: [{ "type": "image", "identifier": "<hero creation id>" }]`) to every later image so the set looks like one hand.
3. **Generate each hero, story step and product image on its own, at full resolution.** No grid crops for these: they come out soft. A grid (for example 2x2) that you crop afterwards is only acceptable for small decorative details.
4. **One distinct image per scroll step**, matched to that step's copy, including the closing scene. Never reuse one photo for several steps, and never darken a day photo to make the night scene: generate the night scene.
5. **Minimum resolution.** Hero: the highest resolution the model allows that the budget covers, at least 2048 px wide, 16:9 for desktop. Other story images: at least 2048 px wide when shown full-bleed. Make a portrait crop or a separate portrait variant for phones when the landscape composition does not fit.
6. **Give the product one large product moment**, not a row of thumbnails or a small picture in a big empty block. Give each product detail its own image. A detail crop of the same product shot still repeats the product: if the budget does not allow separate shots, tell the user so.
7. Leave calm, low-detail space where the headline and CTA sit, and name that side in the prompt ("open sky and pale water on the left third"). How to set the text over it is under "Text over photos".
8. No text, labels, logos or watermarks in the image. No people's faces unless the story needs a person; hands and a figure seen from behind are safer.
9. Keep the product identical across images (see "Lock the product").
10. **Quote the total before generating.** Check the cost of each resolution first (for example with Magnific's cost estimate), multiply by the number of images, and tell the user the number of generations and the total credits. On `imagen-nano-banana-3` a 4K generation cost about 145 credits and a 2K generation about 65 (30 Dec 2026). If the total is over budget, a 2K hero is the first saving. Never buy credits without approval.

**Text over photos**
- Use a soft gradient scrim that fades into the photo, never a solid or white panel.
- Check the contrast at 390 and 1440: at least 4.5:1 against the part of the photo behind the text.
- On phones, do not push the photo down and fill the gap with a flat color. That reads as a banner again. Keep the photo behind the text, with a portrait crop or variant if needed.

**Delivery**
- Export AVIF with a WebP fallback in `<picture>`, at two or more widths each. Export the hero at least as wide as its largest displayed size: 1440 px for a 1440 CSS px screen at 1x, more for 2x screens. Never upscale a smaller file in the browser.
- Set `sizes` to the real displayed width, not `100vw` by habit, and pin the phone file with a `media` query (section 4). The weight caps still apply.
- Lazy-load everything below the fold. The hero loads eagerly. If you preload it, keep the preload in sync with the source the browser picks (same format, `imagesrcset`, `imagesizes` and `media`), or the phone downloads two heroes. Check the network panel at 390 and 1440.
- Give every image width and height, a real alt text, and a focal point (`object-position`) checked at 390 and 1440.
- Put images inside `dt` or `dd` only through their content, never as a direct child of a `div` inside a `dl`. On phones, stack a photo above its label instead of squeezing it into a narrow column.
- Rerun the gate, craft lint and Lighthouse mobile after the swap, and compare weights with the drawn version.

## 0. Storyboard before code (Step 6)
- Make one keyframe per key scene, and always one for the screenshot moment and one for the signature move. Use the brand's real palette and characters.
- Make the phone version of the hero and the screenshot moment too.
- Show the keyframes in story order with their headlines, and get approval before writing page code.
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
- **Portrait versions** for phones: generate or crop a 9:16 hero when the desktop frame is wide.
- **Illustrated styles:** one illustration per panel, same character sheet, generous empty space where captions will go.
- **Explorable worlds:** one background plate plus separate object layers (transparent PNG/WebP) for parallax and clickable objects.
- **Cutouts** for foreground parallax: transparent background, simple edges.
- **Real product UI:** screenshot the real product. Do not invent UI that the product does not have.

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


## 5. Matched pairs and delivered art (Fresco and other sketch-to-finish effects)
- Lock the product first if one appears in more than one panel (section 1). Then generate the sketch, then the color pass with the sketch as the `image` reference, asking for the same composition and every object in place. In the ScrollScenes test of 30 Dec 2026, Magnific `imagen-nano-banana-3` at 2k kept all four pairs aligned at 0 px shift (edge correlation 0.69 to 0.83), for 65 credits per image.
- Check the lock with `python3 <skill>/scripts/lock-check.py sketch color [...]`.
- Check continuity across panels, not only inside a pair. A product in several panels needs the product sheet from "Lock the product" above, passed to every prompt, and `product-check.mjs`.
- Ask for empty space where the copy goes, and check shadows: a dark shadow at one edge can look like a stain on the page.
- Compress with `compress-media.sh image`. It names files `OUT-<width>.webp`; rename to the style's scheme if the style uses one (`-sm` for 720w).
- If the client delivers finished art, check it with the style's checklist before writing the story.
