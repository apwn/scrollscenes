---
name: scrollscenes
description: "Designs and builds landing pages that tell a story as you scroll, start from the real brand, and still sell, load fast on phones and stay readable for Google and AI search. Works in four modes: Polish (one hero, section or set of micro-animations), Upgrade (key pages within the existing brand), Overhaul (new story and design) and New (from scratch, brand included). Shows three visual directions before any code, builds the page around one centerpiece that changes with the scroll, and picks an immersion level (L1 Clear to L5 Art piece), a numbered style and one signature move only that brand could own. Use when the user asks to improve, redesign or build a landing page, homepage or hero; for an immersive, cinematic, scroll-driven, scrollytelling, 3D or \"award-winning style\" website; for a launch or product page that should feel like an experience; or for a personal, portfolio, newsletter or brand page with a narrative."
license: MIT
compatibility: "Check scripts need Node.js 18+ and Playwright. Recording and media compression need ffmpeg; compression also needs bash and python3."
metadata:
  author: Thomas Kanze
  version: "0.3.2"
---

# ScrollScenes

Every page must do three things, in this order: **sell clearly**, **feel like this brand and no other**, and **tell a story worth sharing**. Spectacle without a story is a template. A story that hides the offer does not convert. And a page that passes every check and is forgotten a minute later has failed too: **from L2 up, aim for a page people would send to a friend.**

## Rules that always apply
1. **Brand first.** If a brand exists, use its real colors, fonts, mascot and voice. References inspire structure and motion only.
2. **Clear in 3 seconds.** Headline and offer are readable within 3 seconds, and the one CTA stays in reach from first paint to the footer. **Ask once:** the main ask is a button or form in ONE clear place, plus at most one quiet repeat, such as a text link in the sticky header. Never a header pill, a hero button, a finale and a FAQ button for the same thing. See [copywriting.md](references/copywriting.md), "One ask, one quiet repeat".
3. **Measure, don't guess.** Every reference gets a teardown with real values. Every build gets the checks. Never invent numbers, quotes, customers or results.
4. **Story in HTML.** All copy is real HTML in the initial response. The page works with JavaScript off and with reduced motion on.
5. **Magnific for generated visuals.** Use no other generator. For L3 to L5 pages, and for any product, food or place subject, plan generated imagery by default; use flat SVG illustration only when the brand already uses it. See [asset-pipeline.md](references/asset-pipeline.md), "Imagery default".
6. **Show, don't explain.** Every L2 to L5 page is built around ONE monumental element or world that the scroll transforms 3 to 5 times. Stacks of explanatory sections (heading, text, cards, repeat) are banned. See [story-framework.md](references/story-framework.md), "The centerpiece".
7. **No generation without a credit cap.** `intake.md` states a Magnific cap or `0, do not generate`. Before the first image, write the credit plan: how many images, the cost of each, and one image (about 65) kept for fixes. Log every generation with the running total. Reaching the cap means stop and ask: over it, `qa.mjs` fails. Stop and report rather than start another redesign.
8. **Ask before it leaves the machine.** Never publish, deploy, push, spend money or contact anyone without the user's explicit approval.
9. **Phone first.** Concept frames, storyboard, CSS and review start at 390 px. The desktop is the adaptation. Desktop first only when the ICP data shows mostly desktop traffic, with the share and the reason in `intake.md`.
10. **No AI labels on images.** No "Illustrative AI image", "AI-generated" or similar label, badge, caption or watermark on a generated picture. Illustrative *data* is still labelled as an example.
11. **Promise only what is set up.** No "check your inbox" before the mail is wired and arrived in a real inbox. No "free with signup" for what is already public. A missing page answers 404.

## Step 0. Intake: pick the mode

| Mode | Scope |
|---|---|
| **Polish** | One hero, section or set of micro-animations, inside the existing code and brand |
| **Upgrade** | Key pages redesigned within the existing brand |
| **Overhaul** | New story and new design, keeping the brand's core |
| **New** | From scratch, including the brand |

**Polish: read [polish.md](references/polish.md) now and follow it instead of the steps below.** It is the whole job on one page.

Other modes: read [modes-and-intake.md](references/modes-and-intake.md) now. It says how deep each step goes, what to ask, and where approval is needed.

Keep working files in `scrollscenes/` at the project root, outside the published build: `intake.md`, `brand.md`, `brand-kit.md` (no brand or no logo), `teardowns/`, `story.md`, `copy.md`, `kept.md`, `design-plan.md`, `storyboard/`. An untouched copy of an existing page goes to `before/`. Start `intake.md` from [intake-template.md](assets/intake-template.md) and `qa-notes.md` from [qa-notes-template.md](assets/qa-notes-template.md).

`<skill>` below is this skill's folder. Run scripts from the project root. They need Playwright in the project, or `NODE_PATH` pointing to a `node_modules` that has it. Run a script with `--help` first; you may read its source.

## The workflow

Copy this list and tick it off. A step is done when its gate is true.

- [ ] **0 Intake.** Gate: mode, the ONE conversion action and the Magnific credit cap are fixed.
- [ ] **1 ICP and job.** Gate: **STOP. The user confirmed the reader, the offer, the contents and the objections, in their own words.**
- [ ] **2 Brand.** Gate: `brand.md` has sourced values. **No brand, or no logo: STOP until the user confirmed the brand kit, in their own words.**
- [ ] **3 Reference hunt.** Gate: every kept reference has measured values.
- [ ] **4 Story and copy.** Gate: the user approved both, and `story.md` names the centerpiece (L2 to L5).
- [ ] **5 Three directions, then level, style, signature move, design plan.** Gate: the user chose one direction, its key references are torn down, `plan-check.mjs` has no FAIL and the generic-default review is answered.
- [ ] **6 Storyboard.** Gate: approved **before any page code**.
- [ ] **7 Build.** Hero first, alone, then the rest. Gate: the hero checkpoint passed before a second section was built, and the production build runs locally.
- [ ] **8 QA, polish, uniqueness.** Gate: `qa.mjs` says `GATE: PASS` with no open warning, one look-and-fix pass and **the polish round done and the checks run again**, then the fresh review, **ambition review PASS** within 2 rounds, uniqueness gate passed.
- [ ] **9 Record and ship.** Gate: clips saved; shipped only with approval.

**Feedback in the middle that changes the direction?** Stop coding. Compare it with `intake.md` and `brand.md`, name the conflicts, change the files first, run `plan-check.mjs`, then build. See [modes-and-intake.md](references/modes-and-intake.md), "When feedback changes the direction".

### 1. ICP and job
Write in `intake.md`: who it is for, what they feel when they arrive, their top three objections, and why now. Use words from real reviews, posts or the user. Add the offer, and what the product contains, such as a newsletter's sections. The objections must be answered on the page.

**Then stop, in every mode but Polish.** Show the user four things in one message: the **ICP lines** (who, what they feel, the job), the **offer**, **what the product contains**, the **top objections**. Ask "Is this right?" and end your turn. Start no brand, reference, concept or direction work before they confirm. Your own guess, silence and "looks fine" from an agent are not a confirmation, and "work without check-ins" does not skip this stop. Put their words and the date in `intake.md`. See [modes-and-intake.md](references/modes-and-intake.md), "The ICP stop".

### 2. Brand audit, or the brand kit
Follow [brand-audit.md](references/brand-audit.md) and write the `Brand status` in `brand.md`.

**A brand exists:** `brand-audit.mjs` measures the page and drafts `brand.md`; you add the judgment. Take its real fonts, logo files, favicon and colors from the live site and reuse them. Never invent a new logo or palette for a brand that has one.

**No brand, or no logo:** make the brand kit from [brand-kit-template.md](assets/brand-kit-template.md):
- **3 font pairings,** each a real specimen (headline, text, UI at real sizes) in a self-hosted licensed font, with one reason from the ICP and the level.
- **3 logos** from those fonts (wordmark, monogram, or symbol and wordmark) as clean SVG, looked at as favicon, in the header and on a social card, on light and dark. Magnific gives mood or texture references only, never the logo.
- **A palette** with measured contrast ratios.

A brand that only lacks the logo keeps its own fonts and colors: they are pairing A and the palette.

**Then stop, like after Step 1.** Show all of it, ask which fonts and logo, and end your turn. No reference, story or direction work before the user's explicit choice. A guess, silence, "looks fine" from an agent and "work without check-ins" do not count.

### 3. Reference hunt and craft teardowns
Follow [reference-teardowns.md](references/reference-teardowns.md). **Look in the ScrollScenes directory first**, by MCP or as JSON: 55 measured pages, filtered by level, style and niche. No connection: go on without it.

**"Inspired by dir-NN", or any entry the user names,** makes that entry the main reference. Call `get_entry` if the ScrollScenes MCP is connected, or fetch `https://scrollscenes.com/directory/<slug>.json` (find the slug by `id` in `index.json`). Use it for **structure, rhythm and motion only**. Brand, words, images, footage, licensed fonts and colors stay the user's own. Never copy the reference's logo, text, images, code or exact palette.

Collect 8 to 12 examples matched to the niche and likely level (4 to 6 in Upgrade, fewer if you cannot browse). `teardown.mjs` measures fonts, type scale, spacing, surfaces, motion, scroll mechanics (pinned scenes, what moves with the scroll, canvas, libraries) and weight, with screenshots of the top and the middle. You add what to borrow and what to avoid. It runs **again** in Step 5 on the references of the chosen direction.

### 4. Story and copy
1. Fill in [story-template.md](assets/story-template.md) using [story-framework.md](references/story-framework.md): one-line promise, protagonist, stakes, turn, payoff, the **centerpiece and its 3 to 5 transformations**, one **screenshot moment**, a rewarding ending. Plan the **second act**: on most of the way from 50% to 85% of the scroll something is held, changes or can be used. One late moment is not enough. Static stacked sections there are the most common way to lose a good page. Write the headlines as a **spine** joined by so, but, then or until, and carry one **thread** from the hero to the ending.
2. Write `copy.md` with [copywriting.md](references/copywriting.md). One idea per scene. **The h1 is a promise:** who it is for and what they get, never only the brand name. The main ask stands in one place, with at most one quiet repeat. The checks read this file later. Answer its **six questions** first, then run `scripts/copy-check.mjs scrollscenes` before you ask for approval. **A newsletter, blog or other content site?** Read [newsletters.md](references/newsletters.md) first: open with one specific hook, say the point in every item headline, sum up in 3 or 4 bullets, give each item your own take in 2 to 4 sentences, which a quote or a number supports and never replaces, show real pictures and live charts, and keep the sample under 3 phone screens.
3. List the questions people ask search engines and AI assistants about this offer. Answer them on the page.

### 5. Three directions, level, style, ONE signature move, design plan
1. **Concept first.** For Overhaul, New and a major Upgrade: make **3 genuinely different visual directions**, each with a one-line story and key frames of the **hero, the mid-scroll climax and the conversion moment**, in Magnific, **in portrait for the phone**. The winner gets its desktop frames afterwards. **At least one is a lighter L2 "Lively" option,** and each says why its level fits, judged by conversion and readability, not ambition. The user picks one. About 65 credits per 2K image: nine frames are about 585, three hero frames about 195. That counts against the cap before anything is generated. Quote it, stay under the cap, log it. Follow [design-plan.md](references/design-plan.md) and "Concept frames" in [asset-pipeline.md](references/asset-pipeline.md).
2. **Tear down the winner's references,** the 2 or 3 that do its key move best:
   ```bash
   node <skill>/scripts/teardown.mjs <url> <url> --chosen "B, the paper wall" --out scrollscenes/teardowns
   ```
   Then bring `story.md` in line with the choice.
3. **Level:** it comes with the chosen direction. Confirm it with [immersion-levels.md](references/immersion-levels.md). Newsletters, docs and content-heavy offers stay at L2 or L3 unless there is a stated reason. It also sets the weight budget.

   L1 Clear (SaaS, dev tools) · L2 Lively (SaaS with personality, newsletters, docs) · L3 Story (founders, creators, newsletters with a story) · L4 Cinematic (hotels, hospitality, consumer) · L5 Art piece (luxury, culture, launches)

4. **Style:** recommend one from [styles/index.md](styles/index.md), then read only that style's file.

   | Style | Best for | Level |
   |---|---|---|
   | [SS-01 Canopy](styles/ss-01-canopy/STYLE.md) | Places, travel, hospitality | L4 (L5) |
   | [SS-02 Premiere](styles/ss-02-premiere/STYLE.md) | Products with one dramatic moment | L2 to L3 |
   | [SS-03 World](styles/ss-03-world/STYLE.md) | Founders, portfolios, newsletters with a place to show | L3 (L4) |
   | [SS-04 Comic](styles/ss-04-comic/STYLE.md) | Playful newsletters, creators and brands | L3 |
   | [SS-05 Light SaaS](styles/ss-05-light-saas/STYLE.md) | Most SaaS, search-led pages | L2 (L1) |
   | [SS-06 Fresco](styles/ss-06-fresco/STYLE.md) | Luxury, culture, flagship launches | L5 |

5. **Signature move:** one interaction or image that comes from a true fact about this brand. Write it as "Only <brand> could do this, because...". If a competitor could finish the sentence, find another. Put it where the story turns. Everything else on the page stays quieter. Tested moves to start from: [recipes/README.md](recipes/README.md).

6. **Design plan:** follow [design-plan.md](references/design-plan.md) and fill in [design-plan-template.md](assets/design-plan-template.md): the three directions and the choice, the centerpiece with its transformations, named colors, type roles, wireframes, motion table, weights. Then answer its review: "Would I produce this for any similar brief?" Change what gets a yes. Use [anti-slop.md](references/anti-slop.md) for the usual tells.

```bash
node <skill>/scripts/plan-check.mjs scrollscenes
```

### 6. Storyboard
Make keyframes for the key scenes, the screenshot moment and the signature move, **portrait for the phone first**, then the desktop adapted from them: in Magnific if the page will use generated images, in SVG or HTML if it will be drawn in code. The frames of the chosen direction are the first ones. Every full-screen plate is composed in portrait first and gets its wide version here. Follow [asset-pipeline.md](references/asset-pipeline.md). **Write no page code until they are approved.**

### 7. Build
**Build the hero alone first.** Header, headline, lede, main action and the hero visual, in the final fonts and colors, and nothing below them. Little text and one specific scene, not a mood. Then look at it on a phone, a short phone, a desktop and a small laptop:
```bash
node <skill>/scripts/visual-qa.mjs dist --hero --cta "Book your stay" --out qa/hero
```
Open `qa/hero/hero-sheet.jpg` and review it with the hero checkpoint in [qa-and-polish.md](references/qa-and-polish.md). **No other section exists until the hero passes.** At 1280x800 the headline, lede, main action and the visual's focal point (mark it with `data-focal`) are all on screen. In Polish mode this applies only if the hero is in scope.

Then the rest:
- Use the existing stack, or a lean static or server-rendered one (Vite with plain HTML, Astro, a static export).
- **Base CSS is the phone.** Larger screens are added with `min-width` queries ([build-recipes.md](references/build-recipes.md), "Phone first").
- Build every scene in its final state first. That is also the reduced-motion and no-JS version. Then add motion.
- Load `--brand-*` variables first, then the style's `tokens.css`. Its sizes, spacing, radii and curves are defaults: the brand's own values replace them.
- Animate `transform`, `opacity` and `clip-path` (plus `stroke-dashoffset` for line drawing). Simple reveals and progress indicators use CSS scroll-driven animations (`animation-timeline: view()` or `scroll()`). Pinned and scrubbed scenes use sticky plus JavaScript, and GSAP only at L4 and L5 when that is not enough ([gsap-scroll-scenes.md](references/gsap-scroll-scenes.md)). No scroll-jacking, no Lenis at L1 to L3. Timing and easing per level: read [motion-rules.md](references/motion-rules.md) before adding motion, and [interface-feel.md](references/interface-feel.md) for hover, press and focus. Product moments worth animating: [animation-patterns.md](references/animation-patterns.md).
- Hero: poster first, preloaded with `fetchpriority="high"` for the phone's own file, painted without waiting for a script, then a muted loop. The headline is in that first paint too. Later plates of a pinned hero are `display: none` until the page has loaded and painted. Later media loads near the viewport and pauses offscreen.
- Scenes with ready code: [recipes/README.md](recipes/README.md). Signature moves for any style: world morph on a pinned stage, paper tear, kinetic type, chapter dock, color finale, photographic centerpiece, live before/after, and for a light L2 page a scroll companion. For the second act: chapter split, product bento, clip wall. One scene from each style: parallax, curtain, journey, comic panel, product reveal, painted scroll.
- A bad example shown on purpose sits in a container with `data-exhibit`, a real chart in SVG has `data-diagram`.
- **One spacing scale** as tokens, with a side padding of 28 to 32 px on phones ([design-plan.md](references/design-plan.md), "Spacing"). Text under 24 px from either edge fails the gate, in full-bleed scenes too. Source links get a tap area of 44 px.
- **A signup form uses the provider's API** from the server, not a post to its embed ([newsletters.md](references/newsletters.md), "The form"). Ship a real `404.html`. Anything still open is marked `TODO:`, and nothing else.
- Forms, pinned scenes, drawn scenes and fonts: [build-recipes.md](references/build-recipes.md). A film that follows the scroll, L4 and L5 only: [frame-sequence-scrub.md](references/frame-sequence-scrub.md).
- WebGL only if the story needs it and the budget holds. Sound is off, and not downloaded until asked for.
- Metadata, JSON-LD, FAQ, `llms.txt`, sitemap and robots: [seo-and-ai-agents.md](references/seo-and-ai-agents.md).
- Compress all media with `scripts/compress-media.sh`.

### 8. QA, polish and uniqueness gate
```bash
node <skill>/scripts/qa.mjs dist --mode upgrade --level L3 --cta "Book your stay"
```
It serves the build, runs every check, saves screenshots and a report in `qa/`, and ends with `GATE: PASS` or `GATE: FAIL`. **Must-pass** checks decide the gate. A **warning** is fixed, or overruled with a written reason in `scrollscenes/qa-notes.md`. A **note** never blocks. It takes 2 to 5 minutes, so run it in the background.

Then follow [qa-and-polish.md](references/qa-and-polish.md): fix order, look-and-fix loop on the screenshots and the **motion sheet** (`motion-sheet.mjs`), the **polish round**, a **fresh review** by a subagent that did not build the page and sees only the screenshots, the **ambition review**, conversion checks, and the **uniqueness gate**: "Could this be mistaken for a template or a clone of a reference?" If yes, push the signature move further and check again. Tick off [checklists.md](references/checklists.md). Lighthouse runs separately.

**Polish round, always, in every mode.** After the checks are green and before any reviewer or the user sees the page: go through easing, type, spacing, crops, copy and small details, on the phone first. Write one line for each under "Polish round" in `qa-notes.md`, build, and run `qa.mjs` once more. One round, one rerun. `qa.mjs` checks both.

**Generated or batch-written copy?** Tips, listings and meta descriptions made from data get their own check before they ship: `node <skill>/scripts/content-check.mjs <file.json or built folder>`. It flags repeated template openings, measured values sold as advice, and claims such as "No explicit button detected". Then read ten of them in a row. Rewrite each from its own subject. See [qa-and-polish.md](references/qa-and-polish.md), "Generated copy".

**Ambition review, mandatory except in Polish.** A new subagent sees only screenshots of the page, next to the strips of the chosen references, and answers:
1. Would this make Godly or Awwwards?
2. Does the page perform and show, or does it explain in stacked sections?
3. Is the centerpiece unmistakable in the first 3 seconds and at the mid-scroll climax?
4. YES or NO, with the picture named (L2 to L5): does the **climax** keep the photo, film or product treatment? Does **every section** keep its scene down its whole length on a **phone**? Is the settled climax at least as strong as the **hero**? Is there **no empty scene**, a caption on mostly empty background without a subject?

**Every review, in every mode, also scores three things** as PASS or FAIL with the picture named: **clarity**, **simplicity**, **visual enough**. Then the phone verdict, **mobile first**: hero, climax, second act and CTA each work as designed at 390 px, not as a stacked fallback. The phone is judged first and counts most. Pass bars: [qa-and-polish.md](references/qa-and-polish.md), "The three scores of every review".

**A page that explains instead of showing FAILS, even when every technical check passes. One NO or FAIL is a FAIL. There is no narrow pass.** Record the answers and `- Verdict: PASS` or `- Verdict: FAIL` under "Ambition review" in `qa-notes.md` and run `qa.mjs` again. `ambition-check.mjs` measures the first three points of question 4 as must-pass checks, and `visual-qa.mjs` the clear cases of an empty scene. No waiver, marker or written PASS overrules them. It also warns when the second act is static or thin.

**At most 2 independent review rounds.** After the second, ship the best passing version, or show the user both verdicts and the open issues. No third redesign round: `qa.mjs` fails when one is written down.

**Time and credits.** A full new build should be done in one working session. Log the elapsed time in `qa-notes.md`, keep about one image (65 credits) unspent, and stop and report rather than going past the cap.

Show the user nothing until this step passes, or until round 2 is over. Then report measured weights, LCP, the ambition verdict, review rounds, elapsed time, credits spent, anything not measured, and an image of the screenshot moment. Numbers printed on the page itself come from the same quiet run as the verdict.

### 9. Record and ship
Follow [recording.md](references/recording.md): a scroll video on desktop and mobile, 15 to 25 seconds each, plus a before/after if a page existed. Then ask for approval to ship.

## Budgets

Mobile first load, hard cap: **L1 300 KB · L2 500 KB · L3 1 MB · L4 1.5 MB · L5 1.5 MB**. LCP under 2.5 s, CLS under 0.1. Targets, full-scroll and desktop limits are in [immersion-levels.md](references/immersion-levels.md), and `weight-check.mjs --level` enforces them. Never raise a budget to fit a design.

## Scripts

| Step | Script | Use it for |
|---|---|---|
| 2 | `scripts/brand-audit.mjs <url> --out scrollscenes` | Measure an existing brand, draft `brand.md` |
| 2, 9 | `scripts/export-design-md.mjs scrollscenes/brand.md` | The brand as a `DESIGN.md` that other agents can read |
| 3, 5 | `scripts/teardown.mjs <url...> --out scrollscenes/teardowns [--chosen "<direction>"]` | Measure reference sites. `--chosen`: the closer look at the chosen direction, with scroll strips |
| 3 | `scripts/directory-flags.mjs <entries.json> --level` | What not to borrow: entries over our caps, without reduced motion, or with a blocked first screen |
| 5 | `scripts/plan-check.mjs scrollscenes` | Missing or unfilled parts of the plan: confirmed ICP, confirmed brand kit, credit cap, chosen direction, centerpiece, transformations, phone first and the rest |
| 7 | `scripts/visual-qa.mjs dist --hero --cta` | Hero checkpoint: the first screen on four devices, before anything else is built |
| 7 | `scripts/serve.mjs dist` | Preview a build locally, with gzip |
| 7 | `scripts/compress-media.sh video\|poster\|image\|audio <in> <out>` | Web-ready loops, posters, stills and audio |
| 7 | `scripts/frames.sh trial\|encode <clip> [out]` | Frames for a scroll scrub, with a weight estimate first |
| 8 | `scripts/ambition-check.mjs <url or folder> --level --cta` | L2 to L5: finds the settled climax, compares it with the hero and the conversion, follows every section down a phone, and measures how much of 50% to 85% performs (three of five windows). Makes the sheets for the ambition review |
| 8 | `scripts/qa.mjs <url or folder> --level --cta` | Everything below, one gate line. Reads the ambition verdict |
| 8 | `scripts/weight-check.mjs <url> --level --cta` | Real download weight with method and compression, LCP, CLS, sound, CTA visible through the scroll |
| 8 | `scripts/inp-check.mjs <url or folder> --cta [--control]` | Slowest press and long tasks while the page scrolls, on a slowed-down phone |
| 4, 8 | `scripts/copy-check.mjs scrollscenes --page <url>` | Six questions answered and on the page, problem first, proof near the CTA, a clear action |
| 8 | `scripts/seo-copy-check.mjs <url> --copy <file>` | Copy in raw HTML, headings, metadata, JSON-LD, llms.txt |
| 8 | `scripts/visual-qa.mjs <url> --cta` | Screenshots at 7 sizes, overflow, contrast, covered or cut-off text, phone scenes over text, empty scenes, reveals that open empty, dead links, forms, reduced motion, no JS, scripts that fail to load |
| 8 | `scripts/craft-lint.mjs <url or folder> --level --brand` | 31 checks on fonts, type, spacing, radii, motion, controls and phone-first CSS, with the values found |
| 8 | `scripts/brand-match.mjs <url> --brand scrollscenes/brand.md` | Fonts, colors and radii against the brand sheet; before/after image |
| 8 | `scripts/kept-check.mjs <url or folder> --before before` | Links, form fields, headings and tracking that the old page had and the new one lost |
| 6, 8 | `scripts/product-check.mjs <panel@crop...>` | One product shown in several generated pictures: crops side by side, to compare with the fixed details |
| 6, 8 | `scripts/lock-check.py sketch color [...]` | Sketch and color pass of a matched pair line up (SS-06) |
| 8 | `scripts/anti-slop-check.mjs <url> --brand scrollscenes/brand.md` | Generic-design tells, as warnings |
| 8 | `scripts/content-check.mjs <url, folder or file.json...> --cta` | One loud ask and at most one quiet repeat. Template openings, measured values sold as advice, empty results in the copy. Length of sample content on a phone. AI image labels, leftovers, promises without a form behind them, an h1 that is only the name, items without a take |
| 8 | `scripts/motion-sheet.mjs <url or folder>` | Dense labelled frames of the scroll: rests, dead scroll, jumps, reload half-way |
| 8 | `scripts/cross-browser-check.mjs <url or folder>` | Smoke pass in WebKit and Firefox: hero height, sticky scenes, stuck reveals, overflow, errors |
| 9 | `scripts/record.mjs <url or folder>` | Scroll videos and before/after clips |
