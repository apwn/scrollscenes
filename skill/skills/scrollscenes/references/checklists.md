# Checklists (Step 8)

How to run the checks, what to fix first, the polish pass and the uniqueness gate are in [qa-and-polish.md](qa-and-polish.md). Tick these off by eye on desktop (1440x900) and phone (390x844), after the scripts pass.

- [ ] No must-pass check fails, and every open warning is fixed or waived with a reason in `qa-notes.md`.
- [ ] The fresh review is answered from the screenshots only: Seen before, Clean, Carried, and what the old page did better.

In Polish mode, apply the lists to the changed scope and compare the rest with the baseline.

## Performance
Budgets per level are in [immersion-levels.md](immersion-levels.md).
- [ ] weight-check passes with the project's `--level` and no looser overrides.
- [ ] Hero poster is preloaded with `fetchpriority="high"` and shows before the video.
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
- [ ] Spacing comes from one scale, sections breathe, headings sit closer to their own text than to what is above.
- [ ] One radius system, inner radius smaller than outer.
- [ ] Hover and focus 200 ms or less with an ease-out, exits shorter than entrances, stagger 80 ms or less.
- [ ] No `transition: all`, no animated layout properties, no overshoot outside SS-04, nothing from `scale(0)`.

## Clarity and conversion
- [ ] The hero was built and reviewed alone, on all four screens of `hero-sheet.jpg`.
- [ ] At 1280x800 the headline, lede, main action and focal point are on screen together.
- [ ] A person who has never seen the brand can say what it is and who it is for after 3 seconds.
- [ ] One primary action, verb plus object, with the same words everywhere.
- [ ] The CTA works: the link, form and error states were tried.
- [ ] The main objections from Step 1 are answered on the page.
- [ ] Proof is real and sourced. Illustrative data is labelled.

## Experience and accessibility
- [ ] Sound is off by default; no audio file downloads until the visitor turns sound on; toggle has an accessible name and state.
- [ ] `prefers-reduced-motion: reduce`: posters instead of autoplay video, no parallax, no smooth scroll.
- [ ] Sticky CTA visible from first paint to the footer, desktop and mobile (weight check verifies this when `--cta` is given).
- [ ] Real text, sufficient contrast over video (scrim or gradient), visible focus, keyboard access to every interaction.
- [ ] Touch scrolling is never blocked by canvases or doodle layers.
- [ ] Works with JavaScript off: posters and all story text in order, CTA links work.
- [ ] Screenshots at 360, 390, 768 and 1440 px: no horizontal overflow, no console errors, no text over text.

- [ ] The motion sheet was read: rests, no dead scroll, no accidental jump, same picture after a reload half-way.

## Story
- [ ] story.md exists and was approved: protagonist, stakes, turn, payoff, screenshot moment, rewarding ending.
- [ ] Each scene maps to a beat: hook, tension/problem, guide, transformation, proof, CTA.
- [ ] One signature move, unique to this project, and it is the strongest moment on the page.
- [ ] One idea per scene; headline plus optional subline.

## Brand match
Put the page next to the brand's current site, or next to `brand.md` in New mode.
- [ ] Loaded fonts, main colors, radii and button style match the brand sheet.
- [ ] Logo and mascot are the original files, not redrawn or recolored.
- [ ] The copy sounds like the two quoted lines in the brand sheet.
- [ ] The three "recognizable at a glance" items are on the page.
- [ ] Nothing was taken from a reference's brand.

## Kept content (Polish, Upgrade, Overhaul)
- [ ] kept-check passes: no link, form field, heading or tracking tag is gone without a line in `kept.md`.
- [ ] Facts in running text (prices, times, addresses, names) are still there. The script compares headings, not sentences.
- [ ] The old form's destination still works.

## SEO and AI agents
- [ ] All story copy is in the raw HTML response (seo-copy-check passes).
- [ ] One `<h1>`, scene headlines as `<h2>`.
- [ ] Title, meta description, canonical, `lang`.
- [ ] Open Graph and card tags, with the screenshot moment as the share image.
- [ ] JSON-LD that matches the page.
- [ ] Alt text on images; captions or transcript if video carries speech or story.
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
