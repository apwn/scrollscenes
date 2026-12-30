# QA and polish (Step 8)

The order matters: machine checks, fixes, looking, a fresh reviewer, polish, then the uniqueness gate. Keep your answers in `scrollscenes/qa-notes.md`, started from [qa-notes-template.md](../assets/qa-notes-template.md). The lists to tick off are in [checklists.md](checklists.md).

## 0. The hero checkpoint (during Step 7)
Everything below the hero copies its type, spacing, color and motion. A weak hero repeats itself six times. So build it alone, and review it before a second section exists:
```bash
node <skill>/scripts/visual-qa.mjs dist --hero --cta "Book your stay" --out qa/hero
```
It takes the first screen at 1440x900, 1280x800, 390x844 and 390x664 and joins them in `hero-sheet.jpg`.

| Screen | Must be visible (fails) | Should be visible (warns) |
|---|---|---|
| 1440x900 and 1280x800 | Headline, lede, main action, the marked focal point | |
| 390x844 and 390x664 | Headline, main action | Lede, focal point |

- **Mark the focal point** with `data-focal` on the part of the visual the hero is about: the stone, not the whole painting. In a drawing or photo with one flat file, put an empty, `aria-hidden` box over the spot. Without a mark the script only guesses, and then you must check the picture yourself.
- The lede is the first paragraph after the h1. If yours is another element, mark it with `data-lede`.
- 1280x800 is a common small laptop, and the size where a hero designed at 1440x900 loses its button.

Then look at the sheet and answer in `scrollscenes/qa-notes.md`:
1. Is it clear in three seconds what this is, and for whom?
2. Does one thing lead on each of the four screens?
3. Does it look like this brand, or like a first screen you have seen before?
4. Is the type right: size, line breaks, line height, the step from headline to lede?
5. Would you stop scrolling for it?

Fix what is wrong with exact values and run it again. Go on only when no check fails and none of the five answers is "no". The full run repeats the 1280x800 check, because later work can push things down.

## 1. Run the checks
```bash
node <skill>/scripts/qa.mjs dist --level L3 --cta "Book your stay" --project scrollscenes
```
A run takes 1 to 4 minutes, so start it in the background. `qa.mjs` serves a folder itself, or takes a URL. It runs weight-check, seo-copy-check, visual-qa, craft-lint, brand-match, kept-check and anti-slop-check, and ends with a tier count and one line: `GATE: PASS` or `GATE: FAIL`. Everything lands in `qa/`: `report.md`, one text and JSON file per check, and the screenshots. Useful options:
- `--before <old page>` adds a before/after image and runs kept-check, which fails when a link, form field, heading or tracking tag is gone without a reason in `kept.md`. A `before/` folder next to `scrollscenes/` is found by itself when `--mode` is given. In Polish mode it is required, together with `--mode polish`: faults the page already had become warnings, and the added weight is limited.
- `--demo` for a page that is not public yet: domain-related checks become warnings.
- `--only visual` (or `weight,seo,visual,craft,brand,kept,slop`) to repeat one check while fixing.

### Three tiers

| Tier | In the report | What it means |
|---|---|---|
| **Must-pass** | `FAIL` | The page is broken, dishonest or over budget. One is enough for `GATE: FAIL`. It cannot be overruled |
| **Warn** | `WARN`, or `WAIVED` once overruled | Usually a fault, sometimes right for this page. Fix it, or write down why it stays |
| **Note** | `NOTE` | Worth knowing. Never blocks |

To overrule a warning, add one line to `scrollscenes/qa-notes.md`: the start of the check's name, then a real reason.
```
waive: text covered while scrolling at 390 | The sail crosses the last line on purpose, the line can be read again at 40%
```
- A pattern on the `Allowed patterns:` line of `brand.md` is already a written waiver. The brand wins.
- `qa.mjs` refuses a waiver without a reason, and any waiver of a must-pass check.
- `GATE: PASS` means that no must-pass check failed. Step 8 is done when no warning is open either.

What is in each tier:

| Suite | Must-pass | Warn | Note |
|---|---|---|---|
| weight | Hard caps, CLS, sound before a click, autoplay with reduced motion, CTA at the top and through the scroll | Targets, fonts over the soft cap, LCP, page errors in the weight run, budgets looser than the level | LCP on a busy machine |
| visual | Errors, failed requests, overflow, headline and CTA on the first screen, **first screen complete at 1280x800** (headline, lede, main action, marked focal point), covered or cut-off text, fonts that do not load, contrast, copy hidden with reduced motion, **content hidden at rest that waits for JavaScript**, also when a script file does not load, endless loops with reduced motion, visible focus, dead #links, an empty form that says nothing, **a form that reports success without sending anything**, **two sticky bars on the same line**, **a hero sized in plain vh**, **a canvas without `aria-hidden` or a name**, blocked zoom | Headline after the first frame, text covered during a scene, repeated ids, small form text, small tap targets, images without size, focus under a bar, an unmarked focal point that seems to be off screen, a form that vanishes or stays silent | A stack of sticky cards, a form the test values could not fill |
| seo | Copy in the raw HTML, one h1, h2 headings, title, og:title and og:description, canonical, viewport, alt attributes, accidental noindex, video with sound that starts by itself, text only in a canvas | Meta description, og:image, card tags, JSON-LD, `lang`, skipped heading levels, llms.txt, sitemap, robots, video posters, text that only JavaScript adds; canonical with `--demo` | |
| craft | Four or more font families, `@font-face` without `font-display`, text under 12 px, display line height under 0.90 (1.0 in capitals), `transition: all` in New mode, hover or focus over 500 ms, motion without a `prefers-reduced-motion` rule | The other 18 checks on fonts, type, spacing, radii and motion, listed below | |
| brand | Display font and accent color that are not the brand's | Body font, other colors, radii, button color, name in the header | |
| kept | A link, field, form action, heading or tracking tag gone without a reason | No old page given in Polish, Upgrade or Overhaul | What went on purpose |
| slop | Placeholder copy | Every other tell in [anti-slop.md](anti-slop.md) | |
| review | | | The fresh review is not in `qa-notes.md` |

How to fix the ones that are easy to misread:
- **Hidden until a script shows it.** The hidden state must come from the script that also removes it. An inline line that adds a `js` class, with the reveal in an external file, leaves an empty page when that file does not arrive. Add the class in the same file, or reset it: `<script src="page.js" defer onerror="document.documentElement.className=''">`. Simple reveals need no script at all: see [motion-rules.md](motion-rules.md). The second state of something visible, such as an old and a new line in one place, is not counted.
- **A form that only pretends.** Submitting shows "Thank you" but no request, mail link or page change happened. Connect it, or say on the page that nothing is sent yet. This also fails in a demo, because visitors of a demo type real addresses.
- **Sticky on the same line.** Two bars with the same `top` cover each other. Give the second one the height of the first as its `top`. A header over a pinned scene is fine.
- **Hero in vh.** On phones `100vh` is taller than the visible screen, so the button drops out. Write `height: 100vh; height: 100svh;`.
- **Canvas.** Decoration gets `aria-hidden="true"`. A canvas with meaning gets `role="img"` and an `aria-label`.

### The craft lint
`craft-lint.mjs` measures the finished page at 390 and 1440 and prints the values it found, so you can see what to change. **The brand wins:** fonts, spacing, radii and easing that stand in `brand.md` with their values are accepted. Everything else is compared with the defaults in [design-plan.md](design-plan.md), [build-recipes.md](build-recipes.md) and [motion-rules.md](motion-rules.md).

| Checks | About |
|---|---|
| craft-01 to 05 | Families, `font-display`, font weight for the level, preloads, a display font nobody chose |
| craft-06 to 10 | Body size, tiny text, line length, display line height and tracking |
| craft-11 to 14 | Values off the spacing scale, section padding, space around headings, radii |
| craft-15 to 19 | `transition: all`, linear or slow hover, ease-in entrances, exits longer than entrances |
| craft-20 to 24 | Stagger, overshoot, animated layout properties, reduced motion, `scale(0)` |

- Waive by number: `waive: craft-11 | <why these values belong to this page>`. A waiver covers the whole check, so read every value in the list first.
- Not measured: motion made by a script frame by frame, and stylesheets on another host. Fluid spacing (`clamp()`, `vw`) is not held against the scale. Text drawn inside an SVG is not counted as body text.
- Stagger is counted from the first start to the last start, without the length of each item's own movement.

In Polish mode, a must-pass fault that the old page already had becomes a warning, and an old warning becomes a note. The craft lint compares value by value: if one radius or duration in the list is new, the check counts in full and names it.

Lighthouse is separate:
```bash
npx lighthouse <url> --output=json --output-path=mobile.json --chrome-flags="--headless=new"
npx lighthouse <url> --preset=desktop --output=json --output-path=desktop.json --chrome-flags="--headless=new"
```
On a busy machine, LCP and the performance score are unreliable. Repeat them later or report "not measured". Never report a guess.

## 2. Fix in this order
1. **Broken or blocked:** errors, dead links, a CTA that is covered or does nothing, missing content without JS.
2. **Missing states:** focus, pressed, error, empty, loading, success.
3. **Hierarchy, small screens, brand drift.**
4. **Visual and motion inconsistencies:** spacing, radii, easing.
5. **Cleanup:** unused code and files.

The scripts catch text that is covered, cut off or too pale, dead links and dead forms. They do not catch a scene that looks wrong.

"Text covered while scrolling" is a warning because scenes may overlap on purpose. Look at the named position in the scroll sheet.

A warning nobody explained is a FAIL nobody noticed: fix it or waive it with a reason.

## 3. Look and fix
Scripts do not see ugly. Open the images:
- `390-top.png` and `1440-top.png`: the first impression.
- `390x664-top.png` and `390x664-scroll.jpg`: a phone with its browser bars. Pinned scenes break here first.
- `1280x800-top.png`: a small laptop. Headline, lede, button and focal point together.
- `768-top.png` and `1024-top.png`: the widths between phone and desktop.
- `390-early.png`: what a visitor sees just after the first paint.
- `390-scroll.jpg` and `1440-scroll.jpg`: the rhythm of the page, and scenes caught half-way.
- `390-full.png` and `1440-full.png`: density and dead space. They show the reduced-motion version, because a pinned scene leaves a gap in a full-page image.
- `before-after.jpg`: is it still the same brand?

**Then the motion.** If anything on the page moves with the scroll, make the motion sheet and read it with the table in [recording.md](recording.md):
```bash
node <skill>/scripts/motion-sheet.mjs dist --out qa
```
Check four things and write one line about each in `qa-notes.md`: every scene **rests** long enough to be read, there is no **dead scroll**, no **jump** that is not a cut on purpose, and the page looks the same after a **reload** half-way and on the way back up. Its warnings do not touch the gate, but they are faults until you have a reason.

Fix anything blocking first: overlapping text, cut-off words, an empty screen, a hidden CTA. Then score 1 to 10, with one sentence of evidence each:

| Question | Desktop | Phone |
|---|---|---|
| Clear in three seconds | | |
| Hierarchy: one thing leads in each view | | |
| Looks like this brand | | |
| Type and spacing | | |
| Signature move | | |
| Phone arrangement, not a squeezed desktop | (skip) | |

Take the **two weakest** and fix them with exact values ("h1 from 44 to 56 px, 24 px less above the image"), not intentions ("improve the hero"). Remove one thing. Take new screenshots, score again and run the checks again. Do one more round if a score is under 7. Stop there and tell the user what is left.

## 4. Fresh review
You built the page, so you see what you meant. Let someone who did not build it look at what is there.

If you can start a subagent, give it the screenshots and nothing else: no story, plan, code, chat or explanation. Use this prompt, with the real paths:
```
You have not seen this page before. Open only these pictures: qa/1440-top.png, qa/390-top.png,
qa/1440-scroll.jpg, qa/390-scroll.jpg, qa/390-full.png [and qa/before-after.jpg]. Read no other file.
Answer each question in one to three sentences and name the picture and place you mean.
1. Seen before: does it look like a template or a site you know? Which one, and what gives it away?
2. Clean: is anything on the page without a job? Name what you would remove.
3. Carried: does the idea of the first screen run through the page, or does it stop at the hero?
4. Old page did better: what did the old page do better than the new one? [only if there is an old page]
Do not be polite and do not guess at intentions. "Nothing" is allowed only with the reason.
```
**No subagent?** Do it yourself, in this order: finish all other work, close the plan and the code, open the screenshots again one by one, write down for each what you see (not what you meant), then answer the same questions from those lines only. Name the reviewer "self, screenshots only", because that is a weaker review.

Write the answers in `qa-notes.md` under **Fresh review**, with what you did about each. `qa.mjs` notes when an answer is missing. Then:
- "Seen before" with a named template or site: go to the uniqueness gate with a yes.
- "Clean" names something: remove it, or write its job in one line.
- "Carried" stops at the hero: bring the thread or the signature idea into at least one later scene. Do not add effects.
- "Old page did better": bring it back, or say why not in `kept.md`.

## 5. Conversion
- The h1 says what it is and for whom, or the line below it does.
- One primary action. Its label is a verb plus an object ("Start free trial", "Check dates") and is the same everywhere. Other links look quieter.
- The label tells the truth about the next step. Say price, time or commitment next to the button if people worry about it.
- Every top objection from Step 1 has an answer on the page, close to where it comes up.
- Proof stands next to the claim it supports, and it is real. No proof yet? Show the product, say it is new, or explain how it works. Never invent proof.
- Try the form: empty, wrong input, success, failed sending, keyboard only. The five states are in [build-recipes.md](build-recipes.md). The script only tries it empty.
- Nothing competes with the CTA in the last screen.

## 6. Interface basics
- Focus is visible on every control, and a sticky bar never covers the focused element (`scroll-padding`).
- Tap targets are at least 44 px high on phones, with space between them.
- Zoom works. Inputs use 16 px text or more, so phones do not zoom in.
- Fixed bars respect `env(safe-area-inset-*)`.
- Images have `width` and `height`. The hero image has `fetchpriority="high"` and is not lazy. The main font is preloaded.
- Buttons are `<button>`, links are `<a>`. Icons without text have a name.
- Long words, long names and 200% text size do not break the layout.

## 7. Uniqueness gate
Cover the logo and answer, with the fresh review in front of you:
1. Could this be mistaken for a template?
2. Could it be mistaken for a clone of one of the references?
3. Could a competitor use it by swapping the name and colors?
4. Do several tells from [anti-slop.md](anti-slop.md) appear together without a reason in the brand?

One "yes" fails the gate. Push the signature move further, or base it on a truer fact about the brand, then run this step again. Do not fix it by adding more effects.

Polish mode has its own short version in [polish.md](polish.md).

## 8. Interactive scenes and forms
The gate does not press buttons. If the signature move or the conversion action is a click (a state button, a copy button, a slider, a form), write a short Playwright script that:
- presses through every state of the signature move, on phone and desktop, and screenshots each state;
- tries the form in all five states (empty, invalid, sending, failed, success), not only empty;
- scrolls back up and reloads half-way through a pinned scene, and checks that the scene is right. The motion sheet does this at 25, 50 and 75% of the page; do it yourself inside each pinned scene.
Look at every state. Put the script and its output in `qa/`.
