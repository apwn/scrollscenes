---
name: scrollscenes
description: "Designs and builds landing pages that tell a story as you scroll, start from the real brand, and still sell, load fast on phones and stay readable for Google and AI search. Works in four modes: Polish (one hero, section or set of micro-animations), Upgrade (key pages within the existing brand), Overhaul (new story and design) and New (from scratch, brand included). Picks an immersion level from L1 Clear to L5 Art piece, a style from a numbered library, and one signature move only that brand could own. Use when the user asks to improve, redesign or build a landing page, homepage or hero; for an immersive, cinematic, scroll-driven, scrollytelling, 3D or \"award-winning style\" website; for a launch or product page that should feel like an experience; or for a personal, portfolio, newsletter or brand page with a narrative."
license: MIT
compatibility: "Check scripts need Node.js 18+ and Playwright. Recording and media compression need ffmpeg; compression also needs bash and python3."
metadata:
  author: Thomas Kanze
  version: "0.2.1"
---

# ScrollScenes

Every page must do three things, in this order: **sell clearly**, **feel like this brand and no other**, and **tell a story worth sharing**. Spectacle without a story is a template. A story that hides the offer does not convert.

## Rules that always apply
1. **Brand first.** If a brand exists, use its real colors, fonts, mascot and voice. References inspire structure and motion only.
2. **Clear in 3 seconds.** Headline and offer are readable within 3 seconds, and the one CTA stays visible from first paint to the footer.
3. **Measure, don't guess.** Every reference gets a teardown with real values. Every build gets the checks. Never invent numbers, quotes, customers or results.
4. **Story in HTML.** All copy is real HTML in the initial response. The page works with JavaScript off and with reduced motion on.
5. **Magnific for generated visuals.** Use no other generator. For L3 to L5 pages, and for any product, food or place subject, plan generated imagery by default; use flat SVG illustration only when the brand already uses it. See [asset-pipeline.md](references/asset-pipeline.md), "Imagery default".
6. **Ask before it leaves the machine.** Never publish, deploy, push, spend money or contact anyone without the user's explicit approval.

## Step 0. Intake: pick the mode

| Mode | Scope |
|---|---|
| **Polish** | One hero, section or set of micro-animations, inside the existing code and brand |
| **Upgrade** | Key pages redesigned within the existing brand |
| **Overhaul** | New story and new design, keeping the brand's core |
| **New** | From scratch, including the brand |

**Polish: read [polish.md](references/polish.md) now and follow it instead of the steps below.** It is the whole job on one page.

Other modes: read [modes-and-intake.md](references/modes-and-intake.md) now. It says how deep each step goes, what to ask, and where approval is needed.

Keep working files in `scrollscenes/` at the project root, outside the published build: `intake.md`, `brand.md`, `teardowns/`, `story.md`, `copy.md`, `kept.md`, `design-plan.md`, `storyboard/`. An untouched copy of an existing page goes to `before/`. Start `intake.md` from [intake-template.md](assets/intake-template.md) and `qa-notes.md` from [qa-notes-template.md](assets/qa-notes-template.md).

`<skill>` below is this skill's folder. Run scripts from the project root. They need Playwright in the project, or `NODE_PATH` pointing to a `node_modules` that has it. Treat them as black boxes: run one with `--help`, do not read its source.

## The workflow

Copy this list and tick it off. A step is done when its gate is true.

- [ ] **0 Intake.** Gate: mode and the ONE conversion action are fixed.
- [ ] **1 ICP and job.** Gate: you can finish "They came because..., they doubt..., they act now because..."
- [ ] **2 Brand audit.** Gate: `brand.md` has sourced values.
- [ ] **3 Reference hunt.** Gate: every kept reference has measured values.
- [ ] **4 Story and copy.** Gate: the user approved both.
- [ ] **5 Level, style, signature move, design plan.** Gate: `plan-check.mjs` has no FAIL and the generic-default review is answered.
- [ ] **6 Storyboard.** Gate: approved **before any page code**.
- [ ] **7 Build.** Hero first, alone, then the rest. Gate: the hero checkpoint passed before a second section was built, and the production build runs locally.
- [ ] **8 QA, polish, uniqueness.** Gate: `qa.mjs` says `GATE: PASS` with no open warning, one look-and-fix pass and the fresh review done, uniqueness gate passed.
- [ ] **9 Record and ship.** Gate: clips saved; shipped only with approval.

### 1. ICP and job
Write in `intake.md`: who it is for, what they feel when they arrive, their top three objections, and why now. Use words from real reviews, posts or the user. The objections must be answered on the page.

### 2. Brand audit
Follow [brand-audit.md](references/brand-audit.md). `brand-audit.mjs` measures the page and drafts `brand.md`; you add the judgment. In New mode, define the brand here with [brand-template.md](assets/brand-template.md).

### 3. Reference hunt and craft teardowns
Follow [reference-teardowns.md](references/reference-teardowns.md). Collect 8 to 12 examples matched to the niche and likely level (4 to 6 in Upgrade, fewer if you cannot browse). `teardown.mjs` measures fonts, type scale, spacing, surfaces, motion and weight. You add what to borrow and what to avoid.

### 4. Story and copy
1. Fill in [story-template.md](assets/story-template.md) using [story-framework.md](references/story-framework.md): one-line promise, protagonist, stakes, turn, payoff, one **screenshot moment**, a rewarding ending. Write the headlines as a **spine** joined by so, but, then or until, and carry one **thread** from the hero to the ending.
2. Write `copy.md` with [copywriting.md](references/copywriting.md). One idea per scene. The checks read this file later.
3. List the questions people ask search engines and AI assistants about this offer. Answer them on the page.

### 5. Level, style, ONE signature move, design plan
1. **Level:** pick it from the niche with [immersion-levels.md](references/immersion-levels.md). It also sets the weight budget.

   L1 Clear (SaaS, dev tools) · L2 Lively (SaaS with personality) · L3 Story (founders, creators, newsletters) · L4 Cinematic (hotels, hospitality, consumer) · L5 Art piece (luxury, culture, launches)

2. **Style:** recommend one from [styles/index.md](styles/index.md), then read only that style's file.

   | Style | Best for | Level |
   |---|---|---|
   | [SS-01 Canopy](styles/ss-01-canopy/STYLE.md) | Places, travel, hospitality | L4 (L5) |
   | [SS-02 Premiere](styles/ss-02-premiere/STYLE.md) | Products with one dramatic moment | L2 to L3 |
   | [SS-03 World](styles/ss-03-world/STYLE.md) | Founders, portfolios, newsletters with a place to show | L3 (L4) |
   | [SS-04 Comic](styles/ss-04-comic/STYLE.md) | Playful newsletters, creators and brands | L3 |
   | [SS-05 Light SaaS](styles/ss-05-light-saas/STYLE.md) | Most SaaS, search-led pages | L2 (L1) |
   | [SS-06 Fresco](styles/ss-06-fresco/STYLE.md) | Luxury, culture, flagship launches | L5 |

3. **Signature move:** one interaction or image that comes from a true fact about this brand. Write it as "Only <brand> could do this, because...". If a competitor could finish the sentence, find another. Put it where the story turns. Everything else on the page stays quieter.

4. **Design plan:** follow [design-plan.md](references/design-plan.md) and fill in [design-plan-template.md](assets/design-plan-template.md): named colors, type roles, wireframes, motion table, weights. Then answer its review: "Would I produce this for any similar brief?" Change what gets a yes. Use [anti-slop.md](references/anti-slop.md) for the usual tells.

```bash
node <skill>/scripts/plan-check.mjs scrollscenes
```

### 6. Storyboard
Make keyframes for the key scenes, the screenshot moment and the signature move, on desktop and phone: in Magnific if the page will use generated images, in SVG or HTML if it will be drawn in code. Follow [asset-pipeline.md](references/asset-pipeline.md). **Write no page code until they are approved.**

### 7. Build
**Build the hero alone first.** Header, headline, lede, main action and the hero visual, in the final fonts and colors, and nothing below them. Then look at it on a desktop, a small laptop, a phone and a short phone:
```bash
node <skill>/scripts/visual-qa.mjs dist --hero --cta "Book your stay" --out qa/hero
```
Open `qa/hero/hero-sheet.jpg` and review it with the hero checkpoint in [qa-and-polish.md](references/qa-and-polish.md). **No other section exists until the hero passes.** At 1280x800 the headline, lede, main action and the visual's focal point (mark it with `data-focal`) are all on screen. In Polish mode this applies only if the hero is in scope.

Then the rest:
- Use the existing stack, or a lean static or server-rendered one (Vite with plain HTML, Astro, a static export).
- Build every scene in its final state first. That is also the reduced-motion and no-JS version. Then add motion.
- Load `--brand-*` variables first, then the style's `tokens.css`. Its sizes, spacing, radii and curves are defaults: the brand's own values replace them.
- Animate `transform`, `opacity` and `clip-path` (plus `stroke-dashoffset` for line drawing). Simple reveals and progress indicators use CSS scroll-driven animations (`animation-timeline: view()` or `scroll()`). Pinned and scrubbed scenes use sticky plus JavaScript or GSAP ScrollTrigger. No scroll-jacking. Read [motion-rules.md](references/motion-rules.md) before adding motion. Product moments worth animating: [animation-patterns.md](references/animation-patterns.md).
- Hero: poster first, preloaded with `fetchpriority="high"`, then a muted loop. Later media loads near the viewport and pauses offscreen.
- Forms, pinned scenes, drawn scenes and fonts: [build-recipes.md](references/build-recipes.md).
- WebGL only if the story needs it and the budget holds. Sound is off, and not downloaded until asked for.
- Metadata, JSON-LD, FAQ, `llms.txt`, sitemap and robots: [seo-and-ai-agents.md](references/seo-and-ai-agents.md).
- Compress all media with `scripts/compress-media.sh`.

### 8. QA, polish and uniqueness gate
```bash
node <skill>/scripts/qa.mjs dist --mode upgrade --level L3 --cta "Book your stay"
```
It serves the build, runs every check, saves screenshots and a report in `qa/`, and ends with `GATE: PASS` or `GATE: FAIL`. **Must-pass** checks decide the gate. A **warning** is fixed, or overruled with a written reason in `scrollscenes/qa-notes.md`. A **note** never blocks. It takes 1 to 4 minutes, so run it in the background.

Then follow [qa-and-polish.md](references/qa-and-polish.md): fix order, look-and-fix loop on the screenshots and the **motion sheet** (`motion-sheet.mjs`), a **fresh review** by a subagent that did not build the page and sees only the screenshots, conversion checks, and the **uniqueness gate**: "Could this be mistaken for a template or a clone of a reference?" If yes, push the signature move further and check again. Tick off [checklists.md](references/checklists.md). Lighthouse runs separately.

Show the user nothing until this step passes. Then report measured weights, LCP, anything not measured, and an image of the screenshot moment.

### 9. Record and ship
Follow [recording.md](references/recording.md): a scroll video on desktop and mobile, 15 to 25 seconds each, plus a before/after if a page existed. Then ask for approval to ship.

## Budgets

Mobile first load, hard cap: **L1 300 KB · L2 500 KB · L3 1 MB · L4 1.5 MB · L5 1.5 MB**. LCP under 2.5 s, CLS under 0.1. Targets, full-scroll and desktop limits are in [immersion-levels.md](references/immersion-levels.md), and `weight-check.mjs --level` enforces them. Never raise a budget to fit a design.

## Scripts

| Step | Script | Use it for |
|---|---|---|
| 2 | `scripts/brand-audit.mjs <url> --out scrollscenes` | Measure an existing brand, draft `brand.md` |
| 3 | `scripts/teardown.mjs <url...> --out scrollscenes/teardowns` | Measure reference sites |
| 5 | `scripts/plan-check.mjs scrollscenes` | Missing or unfilled parts of the plan |
| 7 | `scripts/visual-qa.mjs dist --hero --cta` | Hero checkpoint: the first screen on four devices, before anything else is built |
| 7 | `scripts/serve.mjs dist` | Preview a build locally, with gzip |
| 7 | `scripts/compress-media.sh video\|poster\|image\|audio <in> <out>` | Web-ready loops, posters, stills and audio |
| 8 | `scripts/qa.mjs <url or folder> --level --cta` | Everything below, one gate line |
| 8 | `scripts/weight-check.mjs <url> --level --cta` | Real download weight, LCP, CLS, sound, CTA visible through the scroll |
| 8 | `scripts/seo-copy-check.mjs <url> --copy <file>` | Copy in raw HTML, headings, metadata, JSON-LD, llms.txt |
| 8 | `scripts/visual-qa.mjs <url> --cta` | Screenshots at 7 sizes, overflow, contrast, covered or cut-off text, dead links, forms, reduced motion, no JS, scripts that fail to load |
| 8 | `scripts/craft-lint.mjs <url or folder> --level --brand` | 24 checks on fonts, type, spacing, radii and motion, with the values found |
| 8 | `scripts/brand-match.mjs <url> --brand scrollscenes/brand.md` | Fonts, colors and radii against the brand sheet; before/after image |
| 8 | `scripts/kept-check.mjs <url or folder> --before before` | Links, form fields, headings and tracking that the old page had and the new one lost |
| 6, 8 | `scripts/product-check.mjs <panel@crop...>` | One product shown in several generated pictures: crops side by side, to compare with the fixed details |
| 6, 8 | `scripts/lock-check.py sketch color [...]` | Sketch and color pass of a matched pair line up (SS-06) |
| 8 | `scripts/anti-slop-check.mjs <url> --brand scrollscenes/brand.md` | Generic-design tells, as warnings |
| 8 | `scripts/motion-sheet.mjs <url or folder>` | Dense labelled frames of the scroll: rests, dead scroll, jumps, reload half-way |
| 9 | `scripts/record.mjs <url or folder>` | Scroll videos and before/after clips |
