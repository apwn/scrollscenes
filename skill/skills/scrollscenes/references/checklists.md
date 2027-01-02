# Checklists (Step 8)

How to run the checks, what to fix first, the polish round and the uniqueness gate are in [qa-and-polish.md](qa-and-polish.md). Tick these off by eye on the phone (390x844) **first**, then on the desktop (1440x900), after the scripts pass.

- [ ] No must-pass check fails, and every open warning is fixed or waived with a reason in `qa-notes.md`.
- [ ] **The polish round is done and `qa.mjs` ran in full after it,** before any review. See below.
- [ ] **Ambition review: PASS**, from screenshots, by someone who did not build the page (not in Polish). See below.
- [ ] The fresh review is answered from the screenshots only: Seen before, Clean, Carried, and what the old page did better.

In Polish mode, apply the lists to the changed scope and compare the rest with the baseline.

## Polish round, every mode
After the checks are green, before a reviewer or the user sees the page. Phone first, then the desktop. Each area has a line in `qa-notes.md`. What to look for: [qa-and-polish.md](qa-and-polish.md), "Polish round".
- [ ] **Easing:** every movement has the curve and time of its level.
- [ ] **Type:** headline breaks, lonely last words, line height, tracking, real quotes.
- [ ] **Spacing:** same gap for the same job, optical alignment, nothing stuck to an edge.
- [ ] **Crops:** every subject whole and off the text at 390, 768 and 1440 px.
- [ ] **Copy:** read aloud once, shortened, no typing errors, messages included.
- [ ] **Small details:** hover, press, focus, borders, favicon, messages, last screen, footer.
- [ ] Built again, and the whole `qa.mjs` run once more.

## Every review, every mode
Three scores, each PASS or FAIL with the picture named in `qa-notes.md`. One FAIL fails the review. Definitions: [qa-and-polish.md](qa-and-polish.md), "The three scores of every review".
- [ ] **Clarity:** after 5 seconds on the first screen a first-time visitor can say the offer, who it is for and the CTA. What the reviewer said matches `intake.md`.
- [ ] **Simplicity:** one idea per section. Nothing extra that is not needed.
- [ ] **Visual enough:** imagery and motion match what the chosen direction and level promised. No text walls where the storyboard had scenes.

## Phone first
The 390 px phone counts most. A strong desktop does not make up for a miss here.
- [ ] **Mobile first: PASS** in the review, with a picture of the phone. Hero, climax, second act and CTA each work as designed there, not as a stacked fallback.
- [ ] `intake.md` says "phone first", or "desktop first, because" with the share of desktop visits and its source.
- [ ] Concept frames, storyboard and wireframes were made in portrait first. The desktop was adapted from them.
- [ ] Base CSS is the phone. Larger screens are added with `min-width` (craft-30).
- [ ] The phone was looked at first in the hero checkpoint and in look-and-fix, and its scores were fixed first.

## Ambition
A page that explains instead of showing fails here, even when every check above is green.
- [ ] Would this make Godly or Awwwards? Answered with the one thing that decides it.
- [ ] It performs and shows. No stack of explanatory sections, at most one scene in four that is mainly text.
- [ ] The centerpiece is unmistakable in the first 3 seconds **and** at the mid-scroll climax, on desktop and phone.
- [ ] The climax is made like the scenes before it (photo, film, real product), not line art or text on a color. It is the strongest frame of the page, on desktop and phone.
- [ ] On a phone, every section that is a scene on the desktop stays one down to its last screen. FAQ included.
- [ ] **No empty scene** on a phone: no caption stands on mostly empty background without a subject, product or chart. The reviewer answered it with YES and a picture.
- [ ] It changes 3 to 5 times on the way down, as planned in design-plan.md.
- [ ] Between 50% and 85% of the scroll something is held, changes or can be used, on desktop and phone.
- [ ] Next to the strips of the chosen references it does not look timid.
- [ ] The verdict is in `qa-notes.md` with all seven answers, the review round, the three scores and the phone verdict, without "narrowly", and `qa.mjs` was run after it.

- [ ] **At most 2 review rounds.** After the second, the best passing version shipped, or the user got both verdicts and the open issues.
- [ ] Elapsed time is in `qa-notes.md`. About one image (65 credits) was still unspent when the review passed.

## Before brand, references and concepts (after Step 1, not in Polish)
- [ ] The user was shown the ICP lines (who, what they feel, the job), the offer, what the product contains, and the top objections.
- [ ] They confirmed them explicitly. Not a guess, not silence, not "looks fine" from an agent. Date and their words are in `intake.md`.
- [ ] Nothing of Step 2 or later was started before that.

## Before references, story and directions (Step 2, not in Polish)
- [ ] `brand.md` states the brand status: existing with a logo, existing without a logo, or new.
- [ ] **Brand with a logo:** fonts, logo files, favicon and colors come from the live site and are reused. No new logo, no new palette.
- [ ] **No brand, or no logo:** `brand-kit.md` has
  - [ ] 3 font pairings, each with a specimen of the real headline, text and UI on desktop and phone, in a self-hosted font whose license allows web use and a logo, and with its reason,
  - [ ] 3 logos as clean SVG paths, none of them generated or traced from a generated picture,
  - [ ] each logo looked at as favicon, in the header and on a social card, on light and dark,
  - [ ] a palette with calculated contrast ratios.
- [ ] The user saw all of it and chose fonts and logo explicitly. Not a guess, not silence, not "looks fine" from an agent, not the yes to the ICP. Date and their words are in `brand-kit.md`.
- [ ] Nothing of Step 3 or later was started before that.

## Before code (Steps 0 to 6)
- [ ] `intake.md` states a Magnific credit cap, or `0, do not generate`. Under it stands the plan: images x cost, concept frames included, and about 65 in reserve.
- [ ] Three different directions were shown, at least one of them a lighter L2, each with the reason why its level fits. One was chosen. Its 2 or 3 key references were torn down with `--chosen`.
- [ ] Full-screen plates have an approved portrait picture and a wide version made from it, the portrait stretched at most 2.0 times on a phone with 3 pixels per point.
- [ ] Feedback that changed the direction went into the files first: "Feedback during the build" in `intake.md`.

## Performance
Budgets per level are in [immersion-levels.md](immersion-levels.md).
- [ ] weight-check passes with the project's `--level` and no looser overrides.
- [ ] inp-check passes: no press over 200 ms, at most 5 long tasks after loading, none over 150 ms. The signature move's own control was pressed too (`--control`).
- [ ] Hero poster is preloaded with `fetchpriority="high"` and shows before the video. The phone has its own preload with the same `media` as the `<picture>`.
- [ ] The hero picture and headline are painted without a script: no `opacity: 0`, hidden class or closed clip at first paint.
- [ ] The later plates of a pinned hero are `display: none` until the page has loaded and painted once.
- [ ] You know which element the LCP is. The headline is readable in the first paint with scripts and web fonts blocked.
- [ ] Lighthouse mobile, three runs, the middle LCP under 2.5 s. A local load without throttling does not count.
- [ ] No `content-visibility: auto` on or inside anything that opens with `clip-path`.
- [ ] Hero video is muted, looping, `playsinline`; mobile gets the smaller or portrait file.
- [ ] Below-the-fold videos and images are lazy: sources assigned near the viewport, posters shown meanwhile, videos paused when offscreen.
- [ ] Decorative layers load at low priority and never cover text or the CTA.
- [ ] Fonts: under the soft cap (120 KB at L1 and L2, 200 KB at L3 to L5), woff2, subset, `font-display: swap`, at most 2 families unless the brand itself uses more.
- [ ] No heavy framework or 3D library unless the story needs it and the budget holds.

## Type, spacing and motion
craft-lint finds these and prints the values. Look at the page as well: a page can follow every number and still feel wrong.
- [ ] Two families at most, plus one mono, all with `font-display`. At most two preloads, both used on the first screen.
- [ ] Body 16 px or more, nothing under 12 px, paragraphs 45 to 75 characters wide.
- [ ] Display line height 0.90 or more (1.0 in capitals), tracking no tighter than -0.07em.
- [ ] Side padding on a phone is 28 to 32 px and the same in every section. No text is closer than 24 px to either edge, in full-bleed scenes too (craft-31, FAIL). The gaps label, headline, body, source are tokens. Charts and rows of numbers have extra room above.
- [ ] Spacing comes from one scale, sections breathe, headings sit closer to their own text than to what is above.
- [ ] One radius system, inner radius smaller than outer.
- [ ] Hover and focus 200 ms or less with an ease-out, exits shorter than entrances, stagger 80 ms or less.
- [ ] Hover only on fine pointers, every button has a pressed state, no focus outline removed without a replacement, at most 3 durations for controls.
- [ ] No `transition: all`, no animated layout properties, no overshoot outside SS-04, nothing from `scale(0)`.

## Clarity and conversion
- [ ] The hero was built and reviewed alone, on all four screens of `hero-sheet.jpg`.
- [ ] The hero has few words and shows a specific scene: who, where, what happens. Not a mood.
- [ ] The h1 names the reader and what they get. It is not the brand name (content-check, `brand-h1`).
- [ ] At 1280x800 the headline, lede, main action and focal point are on screen together.
- [ ] A person who has never seen the brand can say what it is and who it is for after 3 seconds.
- [ ] One primary action, verb plus object, with the same words everywhere. It is asked loudly in one place, and repeated at most once as a quiet text link (content-check, `single-ask`).
- [ ] The CTA works: the link, form and error states were tried.
- [ ] The form uses the provider's API with a restricted key on the server, and **a mail arrived in a real inbox**. Until then nobody says that it works.
- [ ] Thank-you page and success message promise only what is set up (content-check, `promise`). No "free with signup" for public content.
- [ ] The main objections from Step 1 are answered on the page.
- [ ] Proof is real and sourced. Illustrative data is labelled.
- [ ] No AI label, badge, caption or watermark on a generated image (content-check, `image-label`).
- [ ] Every weight, score or time printed on the page comes from the same quiet QA run as the verdict, with method and compression named.
- [ ] Generated or batch-written copy: content-check has no open finding, and a person read ten of them in a row.
- [ ] Every generation is in the credit log of `qa-notes.md` with the running total, and the sum is within the cap.
- [ ] Placeholders all say `TODO:`, the user knows them, and none is left in what ships (content-check, `leftover` and `example-domain`).

## Newsletters and content sites
Details: [newsletters.md](newsletters.md).
- [ ] It opens with one specific hook, story or quote. Not a topic label.
- [ ] Every item headline states the takeaway. Reading only the bold text gives the whole picture.
- [ ] 3 or 4 bullets under the opener sum it up.
- [ ] Each item has the curator's own take in 2 to 4 sentences: what happened, why it matters, what to do. Quotes and numbers support it, none stands alone (content-check, `curator-take`). No hype.
- [ ] Real pictures, and charts in live HTML or SVG: bars start at zero, source and date stand below, one currency or a sourced rate.
- [ ] At 390 px the sample is under 3 phone screens, shows every recurring part and links to the full one (content-check, `sample-length` and `sample-link`).

## Experience and accessibility
- [ ] Sound is off by default; no audio file downloads until the visitor turns sound on; toggle has an accessible name and state.
- [ ] `prefers-reduced-motion: reduce`: posters instead of autoplay video, no parallax, no smooth scroll.
- [ ] The action is in reach from first paint to the footer, desktop and mobile, as a quiet link in the sticky header (weight check verifies this when `--cta` is given).
- [ ] Real text, sufficient contrast over video (scrim or gradient), visible focus, keyboard access to every interaction.
- [ ] Tap areas are 44 px in both directions and do not overlap. Source links that stand alone must be (visual-qa, `tap-source`), links inside a sentence as far as the lines allow.
- [ ] Touch scrolling is never blocked by canvases or doodle layers.
- [ ] Works with JavaScript off: posters and all story text in order, CTA links work.
- [ ] Screenshots at 360, 390, 768 and 1440 px: no horizontal overflow, no console errors, no text over text.

- [ ] cross-browser-check passes in WebKit and Firefox, or the report says which engine was not tested.
- [ ] The motion sheet was read: rests, no dead scroll, no accidental jump, same picture after a reload half-way.

## Story
- [ ] story.md exists and was approved: protagonist, stakes, turn, payoff, screenshot moment, rewarding ending.
- [ ] Each scene maps to a beat: hook, tension/problem, guide, transformation, proof, CTA.
- [ ] One signature move, unique to this project, and it is the strongest moment on the page.
- [ ] One idea per scene; headline plus optional subline.

## Brand match
Put the page next to the brand's current site, or next to `brand.md` in New mode.
- [ ] Loaded fonts, main colors, radii and button style match the brand sheet.
- [ ] Logo and mascot are the original files, or the logo the user chose in `brand-kit.md`. Not redrawn or recolored.
- [ ] The copy sounds like the two quoted lines in the brand sheet.
- [ ] The three "recognizable at a glance" items are on the page.
- [ ] Nothing was taken from a reference's brand.

## Kept content (Polish, Upgrade, Overhaul)
- [ ] kept-check passes: no link, form field, heading or tracking tag is gone without a line in `kept.md`.
- [ ] Facts in running text (prices, times, addresses, names) are still there. The script compares headings, not sentences.
- [ ] The old form's destination still works.

## SEO and AI agents
- [ ] The six questions are answered on the page (copy-check passes).
- [ ] All story copy is in the raw HTML response (seo-copy-check passes).
- [ ] One `<h1>`, scene headlines as `<h2>`.
- [ ] Title, meta description, canonical, `lang`.
- [ ] Open Graph and card tags, with the screenshot moment as the share image.
- [ ] JSON-LD that matches the page.
- [ ] Alt text on images; captions or transcript if video carries speech or story.
- [ ] A made-up address answers 404 with a page of its own, not the homepage with 200 (seo-copy-check, `missing-page`). Asked again on the real host.
- [ ] sitemap.xml, robots.txt allows crawling, no accidental noindex on live pages.
- [ ] llms.txt at the root; a short plain-text section answering common questions.

## Shareability
The page is worth sharing only if someone would screenshot or screen-record it and post it.
- [ ] **Screenshot moment**: there is one designed frame that looks great as a still, on a phone, with its headline readable and understandable without context.
- [ ] **Motion worth recording**: at least one scroll transition is satisfying to watch in a 5-15 s clip.
- [ ] **A surprise**: one moment people didn't expect (a break and repair, a time-of-day change, a doodle, an unlock).
- [ ] **Rewarding ending**: reaching the bottom pays off with a callback, reveal or easter egg.
- [ ] **Identity**: the page looks like this brand only, not a generic template; the brand is visible in the screenshot moment.
- [ ] **Share preview**: the OG image shows the screenshot moment.
- [ ] **Easy to capture**: no cookie wall, loader or sound gate covers the best frames.
- [ ] **Still sells**: the CTA is visible in the frames people would share, or one scroll away.

If fewer than 6 of these 8 pass, rework the story or the signature move before polishing visuals. In Polish mode, only Identity and Still sells are required.

## Style checks
Run the "Checks for this style" list at the end of the chosen `STYLE.md`, if it has one.
