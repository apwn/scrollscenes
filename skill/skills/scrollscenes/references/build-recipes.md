# Build recipes (Step 7)

Read the part you need: stack, phone first, forms, pinned scenes, drawn scenes, fonts. Film that follows the scroll: [frame-sequence-scrub.md](frame-sequence-scrub.md). Smooth scrolling and transitions between pages: [motion-rules.md](motion-rules.md).

## Stack: static first
For a story page the default is static HTML with a little vanilla JavaScript: Astro, or Vite with plain HTML. The reason is measured. [@illyism moved 14 sites](https://x.com/illyism/status/2130939162333479304) from Next.js to Astro with vanilla JS and reported, for mobile on slow 4G:

| | Next.js | Astro + vanilla JS |
|---|---|---|
| LCP | 1,912 ms | 686 ms |
| Total weight | 466 KB | 99 KB |
| External JavaScript | 224 KB | 0 KB |

These are one developer's sites, not a law. But 224 KB of framework is most of an L1 page's whole budget (300 KB), spent before the first picture.

- **The user already has a stack:** stay in it. In Polish and Upgrade never migrate without being asked. Get close to static inside it: static export or server components, no client component for a scene that CSS can do, no animation library for a fade.
- **One interactive part** (a form, a slider) is a small script or an island, not a reason for a framework on the whole page.

## Phone first
Write the page for 390 px, without a single width query, until it is right. Then add what more room makes possible:
```css
.scene { display: grid; gap: 24px; padding: 64px 28px; }                 /* the phone: no query */
.scene-art { min-height: 60svh; }
@media (min-width: 800px)  { .scene { grid-template-columns: 5fr 7fr; gap: 64px; padding: 128px 48px; } }
@media (min-width: 1200px) { .scene-art { min-height: 88svh; } }
```
- **Only `min-width` for layout.** A `max-width` query that undoes columns, sizes or positions means that the desktop was the base. One small correction for a very narrow phone is fine. `hover`, `pointer`, height and reduced-motion queries are something else, and so is `media="(max-width: 767px)"` on a `<source>` or preload that pins the phone's file.
- **The phone is a design, not the stacked columns.** Hero, climax, second act and CTA each do at 390 px what the storyboard shows: held stage, portrait picture, the change on scroll. Look at 390x664 too.
- **Build scene by scene:** phone right, then desktop, then the next scene. Not the whole desktop page first and the phone at the end.
- **An existing desktop-first stylesheet** (Polish, Upgrade): stay in its system for Polish. In Upgrade, write new scenes phone first and say what is left.
- `craft-lint.mjs` warns when more rules sit in `max-width` than in `min-width` queries (craft-30). It cannot see which screen you designed first. With "desktop first" in `intake.md`, waive it with that reason.

## Forms
Most pages end in a form, and a form nobody tried is the most expensive bug on the page.
- **Without JavaScript** it still does something: a real `action`, or a `mailto:` link beside it. Never a dead button.
- **No backend yet?** Keep the front end complete, mark the place with one `TODO:`, tell the user, and do not claim that something was sent or stored. Say on the page that it is a preview. visual-qa fills the form in and fails when the page says "Thank you" without a request.
- **Third-party list or form service?** Call its API from your server with a restricted key, do not post to its embed. Test with a real inbox: [newsletters.md](newsletters.md), "The form".
- Real `<label>`s, `type` and `autocomplete` set, 16 px text or more, no placeholder as the label.
- Five states, all designed:

  | State | What the visitor sees |
  |---|---|
  | Empty | Which field is missing, next to it. Focus moves there |
  | Invalid | What is wrong and how to fix it. The input is kept |
  | Sending | The button says so and cannot be pressed twice |
  | Failed | The input is kept, and there is another way to reach you |
  | Success | What happens next and when. Focus or `role="status"` announces it |

- Errors use text and `aria-invalid`, not only color. Check on submit first, then while the visitor corrects.
- The success state is a small stage for the story's ending. Use it.

## Pinned scenes
```html
<section class="scene" style="--steps: 3"><div class="stage">...</div></section>
```
```css
.stage { min-height: 100svh; }                       /* final state: a normal section */
.live .scene { height: calc(100svh + var(--steps) * 80svh); }
.live .stage { position: sticky; top: 0; height: 100svh; overflow: clip; }
```
- **Length:** count the scroll distance per step, not the whole section. A step takes 60 to 100% of a screen, with about 60% change and 40% rest. Up to three steps on a phone. More steps need a second scene.
- **Progress:** `p = clamp((scrollY - top) / (height - innerHeight), 0, 1)`, computed on every frame while the scene is visible. Each step gets a slice of `p`. This makes scrolling back, jumping and reloading work for free.
- **The still version** (reduced motion, no JS) is a design of its own: a normal section with the final picture and all texts below each other. Add the `live` class only when motion is allowed, **in the same file that drives the scene**, so a file that does not load leaves the still version. If the class must be set early to avoid a flash, reset it with `onerror` on the script tag. Grid columns need `minmax(0, 1fr)`, or a wide drawing pushes the text off a phone.
- **Swapping texts** share one grid cell. Fade the old one out completely before the next one comes in, and give both the same alignment.
- **Short phones:** with browser bars, a 390 px phone shows about 664 px. Let the drawing take the space under the text (`grid-template-rows: auto minmax(0, 1fr)`) instead of a fixed height.
- **Header:** a see-through header needs a check over every scene, also while one scene leaves and the next arrives.

## Drawn scenes
SVG and CSS can carry L1 to L4 without a single photo, at 20 to 100 KB. The difference between charming and cheap is care:
- **One geometry, several states.** Draw the place once as groups and change its light through CSS variables or stacked palettes. Day, dusk and night then match by themselves.
- **Decide five things first:** line weight (one or two), corner style, light direction, level of detail, four to six tints mixed from the brand's colors.
- **Three depths:** a pale simple background, the subject with the most detail and contrast, a dark simple foreground.
- **Detail where people look:** a door, a sign, a cat on a wall. Two or three true things from the brand's world beat fifty generic shapes.
- **Avoid even repetition.** Vary height, spacing and state in rows of windows, trees or people.
- **Two compositions:** first a tall one for phones with the subject large, then a wide one. Build both from the same `<symbol>`s. Never shrink the wide one.
- **Shadows and contact:** everything stands on something. A missing ground shadow makes objects float.
- Generate repeated parts with a small script, round coordinates to one decimal, reuse with `<use>`.
- Prefix ids inside SVG (`art-house`). An SVG id that equals a section id breaks the menu link.
- Keep the text zone empty, and look at the crop at 360, 390x664, 768, 1024 and 1440.
- The storyboard frames become the page's art. Draw them properly once.

## Fonts
- Use a font whose license allows web embedding. OFL fonts do. Keep the license file next to the font and name the source in `brand.md`.
- **The brand's own font wins, whatever it is.** The table and the lists below are for pages without one. There the user chooses between three pairings: [brand-audit.md](brand-audit.md), "When there is no brand, or no logo".
- Two families at most, one display and one text, plus one mono if code or figures need it. Choose the display font for the brand's world, then test the real headline in it at phone size.

| Style | Display | Text | One extra role, if needed |
|---|---|---|---|
| SS-01 Canopy | Newsreader or Gambetta | Hanken Grotesk or Switzer | Geist Mono for figures |
| SS-02 Premiere | Bricolage Grotesque, 600 to 800 | The same, or Switzer | Geist Mono |
| SS-03 World | Newsreader or Source Serif 4 | Switzer or General Sans | None |
| SS-04 Comic | Shantell Sans | Nunito Sans or Hanken Grotesk | A hand face for bubbles |
| SS-05 Light SaaS | Switzer or General Sans | The same | Geist Mono for code |
| SS-06 Fresco | EB Garamond, or Cormorant Garamond 500 | Hanken Grotesk or Geist | Geist Mono for labels |

  These are starting points, not a house look. Used unchanged on every page, they become the next default. Gambetta, Switzer and General Sans come from Fontshare, the others from Google Fonts. Host the files yourself.
- **Fonts that read as unchosen** (craft-lint warns when the headline uses one that `brand.md` does not name):
  - never a choice by themselves: Inter, Roboto, Open Sans, Lato, Poppins, Source Sans, Nunito, Montserrat, Raleway, Work Sans, DM Sans, Plus Jakarta Sans, the system font, Arial, Helvetica, and Merriweather, Lora or Georgia for text;
  - worn out: Playfair Display, Cormorant Garamond, DM Serif Display, Fraunces, Instrument Serif, Space Grotesk, Bebas Neue, Unbounded, and Geist, Instrument Sans or Mona Sans for text. Take one only for a reason that belongs to the brand, and write it down.
- Subset to the characters you need. With fonttools (`pip install fonttools brotli`):
  ```bash
  pyftsubset Font.ttf --unicodes="U+20-7E,U+A0-FF,U+2013-2014,U+2018-201D,U+2026,U+20AC" --flavor=woff2 --layout-features='*' --output-file=font.woff2
  ```
  Expect 15 to 45 KB per file. Budget for all fonts on the mobile first load:

  | Level | Files | Total | Weights |
  |---|---|---|---|
  | L1 | 1 to 2 | 60 KB | 2 |
  | L2 | 1 to 3 | 90 KB | 2 to 3 |
  | L3 | 1 to 3 | 120 KB | 2 to 3 |
  | L4, L5 | 1 to 4 | 150 KB | 2 to 3, plus one display cut |

  craft-lint warns above this. weight-check warns later, at 120 KB (L1, L2) or 200 KB (L3 to L5): that is the outer line. Two static weights are often lighter than one variable font with several axes. Changed files may need a new name under the license (reserved font names).
- Preload **one** font, the file that draws the hero headline: `<link rel="preload" as="font" type="font/woff2" href="..." crossorigin>`. A second one only if it is on the first screen too. A preload that is not used there delays the headline.
- Every `@font-face` has `font-display: swap`. Give the fallback `size-adjust`, `ascent-override` and `descent-override` so the headline does not jump.
- Declare only the weights you use and set `font-synthesis: none`. Do not change the weight on hover, because the text moves. Buttons and inputs need `font: inherit`, or they fall back to Arial.

## Copy-a-command action
When the one conversion action is copying an install command:
- Show the command as real text that can be selected, with a button beside it. Without JavaScript the text is still there to copy by hand.
- After a click, the button says "Copied" for about 2 seconds and a `role="status"` line announces it. If the clipboard is refused, select the command and say "Press Ctrl+C to copy".
- If the same button appears in the header and in the hero, rank them: the hero one is filled, the header one is an outline.
- Try it: click, check the clipboard text, and check the no-JS view.

## Reused SVG and CSS
A shape reused with `<use>` does not see the ancestors around the `<use>`. A descendant selector such as `.art .fill { ... }` does not reach inside it, and every copy can turn black. Style the copies with plain class selectors (`.fill { ... }`) or CSS variables, which do inherit into `<use>` copies. Check the first render of every reused figure.

## When the brief gives no domain, form provider or contact address
- Domain unknown: put the site address in one build variable, use `https://example.com` behind it, and add a TODO. Do not invent a domain.
- No form provider: the form is a front-end stub with a TODO. The success text says what will happen once it is connected, and never that something was sent.
- No contact address: do not invent one. Leave the "another way to reach you" line out and list it as an open question for the client.
