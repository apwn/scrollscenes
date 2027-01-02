# QA and polish (Step 8)

The order matters: machine checks, fixes, looking, **the polish round and the checks again**, a fresh reviewer, the ambition review, then the uniqueness gate. The checks say that nothing is broken. They say nothing about whether the page is any good: a plain brochure passes them all. Keep your answers in `scrollscenes/qa-notes.md`, started from [qa-notes-template.md](../assets/qa-notes-template.md). The lists to tick off are in [checklists.md](checklists.md).

## 0. The hero checkpoint (during Step 7)
Everything below the hero copies its type, spacing, color and motion. A weak hero repeats itself six times. So build it alone, and review it before a second section exists:
```bash
node <skill>/scripts/visual-qa.mjs dist --hero --cta "Book your stay" --out qa/hero
```
It takes the first screen at 390x844, 390x664, 1440x900 and 1280x800 and joins them in `hero-sheet.jpg`, the phones on top. **Judge the phones first.** A hero that is only right on the desktop has not passed.

| Screen | Must be visible (fails) | Should be visible (warns) |
|---|---|---|
| 390x844 and 390x664 | Headline, main action | Lede, focal point |
| 1440x900 and 1280x800 | Headline, lede, main action, the marked focal point | |

- **Mark the focal point** with `data-focal` on the part of the visual the hero is about: the stone, not the whole painting. In a drawing or photo with one flat file, put an empty, `aria-hidden` box over the spot. Without a mark the script only guesses, and then you must check the picture yourself.
- The lede is the first paragraph after the h1. If yours is another element, mark it with `data-lede`.
- 1280x800 is a common small laptop, and the size where a hero designed at 1440x900 loses its button.

Then look at the sheet and answer in `scrollscenes/qa-notes.md`:
1. Is it clear in three seconds what this is, and for whom?
2. Does one thing lead on each of the four screens?
3. Does it look like this brand, or like a first screen you have seen before?
4. Is the type right: size, line breaks, line height, the step from headline to lede?
5. Would you stop scrolling for it?
6. Is it **one specific scene with few words?** Say who is where and what happens. If "calm", "premium" or "warm" is the best you can say, it is a mood: make the picture again. Then cut text: headline, one line, the action. A badge, a second paragraph and a list belong further down.
7. Does the h1 name the reader and what they get, and not only the brand?

Question 6 has no script. Words can be counted, but not whether a picture shows something.

Fix what is wrong with exact values and run it again. Go on only when no check fails and none of the seven answers is "no". The full run repeats the 1280x800 check, because later work can push things down.

## 1. Run the checks
```bash
node <skill>/scripts/qa.mjs dist --level L3 --cta "Book your stay" --project scrollscenes
```
A run takes 2 to 5 minutes, so start it in the background. `qa.mjs` serves a folder itself, or takes a URL. It runs weight-check, inp-check, seo-copy-check, visual-qa, craft-lint, brand-match, kept-check, anti-slop-check, content-check and, at L2 to L5, ambition-check, and ends with a tier count and one line: `GATE: PASS` or `GATE: FAIL`. Everything lands in `qa/`: `report.md`, one text and JSON file per check, and the screenshots. Useful options:
- `--before <old page>` adds a before/after image and runs kept-check, which fails when a link, form field, heading or tracking tag is gone without a reason in `kept.md`. A `before/` folder next to `scrollscenes/` is found by itself when `--mode` is given. In Polish mode it is required, together with `--mode polish`: faults the page already had become warnings, and the added weight is limited.
- `--demo` for a page that is not public yet: domain-related checks become warnings.
- `--only visual` (or `weight,inp,seo,visual,craft,brand,kept,slop,content,ambition`) to repeat one check while fixing.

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
- **One waiver, one finding.** The check "phone: pinned <scene> covers text in the page at 390x664" needs its full name in the waiver, scene and screen included. A broad line such as `waive: phone` does not reach it, so it cannot hide the next one.
- Overlaps inside a mock-up or a "before" example need no waiver. Mark the container with `data-exhibit` or `data-mockup`: they become a note. Never mark a real scene.
- `GATE: PASS` means that no must-pass check failed. Step 8 is done when no warning is open either.

What is in each tier:

| Suite | Must-pass | Warn | Note |
|---|---|---|---|
| weight | Hard caps, CLS, sound before a click, autoplay with reduced motion, CTA at the top and through the scroll | Targets, fonts over the soft cap, LCP, page errors in the weight run, budgets looser than the level, text files sent without compression | LCP on a busy machine |
| inp | The slowest press takes over 200 ms | Over 5 long tasks, or one over 150 ms, after loading. A slow press on a busy machine. Nothing to press | Long tasks on a busy machine, a control that could not be pressed |
| visual | Errors, failed requests, overflow, headline and CTA on the first screen, **first screen complete at 1280x800** (headline, lede, main action, marked focal point), covered or cut-off text, fonts that do not load, contrast, copy hidden with reduced motion, **content hidden at rest that waits for JavaScript**, also when a script file does not load, endless loops with reduced motion, visible focus, dead #links, an empty form that says nothing, **a form that reports success without sending anything**, **two sticky bars on the same line**, **a hero sized in plain vh**, **a canvas without `aria-hidden` or a name**, **a source link that stands alone with a tap area under 44 px**, **an empty scene on a phone: a caption on an even background and nothing else**, blocked zoom | Headline after the first frame, text covered during a scene, **a pinned scene over text in the page on a phone** (fails if the text can never be read), **a `clip-path` reveal with `content-visibility: auto`** (fails if it opens empty), repeated ids, small form text, controls with a tap area under 44 px, links in a sentence under 44 px, tap areas that overlap, a held scene on a phone that is half empty under a strip of picture, images without size, focus under a bar, an unmarked focal point that seems to be off screen, a form that vanishes or stays silent | A stack of sticky cards, a form the test values could not fill, layers inside an exhibit, hidden layers that screen readers cannot read |
| seo | Copy in the raw HTML, one h1, h2 headings, title, og:title and og:description, canonical, viewport, alt attributes, accidental noindex, video with sound that starts by itself, text only in a canvas, **a missing address that answers 200 or shows the homepage** | Meta description, og:image, card tags, JSON-LD, `lang`, skipped heading levels, llms.txt, sitemap, robots, video posters, text that only JavaScript adds, no 404 page of its own; canonical with `--demo` | |
| craft | Four or more font families, `@font-face` without `font-display`, text under 12 px, display line height under 0.90 (1.0 in capitals), `transition: all` in New mode, hover or focus over 500 ms, motion without a `prefers-reduced-motion` rule, **text under 24 px from the left or right edge of a phone** | The other checks (31 in all) on fonts, type, spacing, radii, motion, controls and phone-first CSS, listed below | |
| brand | Display font and accent color that are not the brand's | Body font, other colors, radii, button color, name in the header | |
| kept | A link, field, form action, heading or tracking tag gone without a reason | No old page given in Polish, Upgrade or Overhaul | What went on purpose |
| slop | Placeholder copy | Every other tell in [anti-slop.md](anti-slop.md) | |
| content | An empty result or an unsupported claim in the copy ("No explicit button detected", "undefined px"). **An AI label on an image. TODO, TBD, FIXME or lorem ipsum left in the page. A promised mail or download behind a placeholder form.** example.com as the address of a live page | The main ask is loud in more than one place, or repeated quietly more than once. Repeated template openings, one description on two pages, measured values sold as advice. A sample over 3 phone screens, or without a link to the full one. An h1 that is only the name. An item that is only a quote or a number. A promise behind a form without an address. TODO in comments. example.com in a preview: replace before launch | No main action found. A sample that holds a scene |
| ambition | L2 to L5: **the climax falls back to a flat drawing**, **a section loses its scene on a phone**, **the climax is weaker than the hero**. The recorded verdict is FAIL, or a PASS that does not hold. See section 4b | No verdict, or a PASS without its first three answers | A picture stretched more than 3 times on a phone |
| review | The polish round is missing or half filled in although a review is written down. At every level: clarity, simplicity, visual enough or mobile first is FAIL, missing or without a picture, in the ambition review or, in Polish, in the fresh review. **A third review round is written down.** **More credits spent than the cap, or any without a cap** | The credit log is missing or does not add up. Less than one image left before a review passed. No polish round yet, or no full run before it or after it. In Polish: no score yet | The fresh review is not in `qa-notes.md`. Credits spent are not logged |

How to fix the ones that are easy to misread:
- **Hidden until a script shows it.** The hidden state must come from the script that also removes it. An inline line that adds a `js` class, with the reveal in an external file, leaves an empty page when that file does not arrive. Add the class in the same file, or reset it: `<script src="page.js" defer onerror="document.documentElement.className=''">`. Simple reveals need no script at all: see [motion-rules.md](motion-rules.md). The second state of something visible, such as an old and a new line in one place, is not counted.
- **A form that only pretends.** Submitting shows "Thank you" but no request, mail link or page change happened. Connect it, or say on the page that nothing is sent yet. This also fails in a demo, because visitors of a demo type real addresses.
- **A promise with nothing behind it.** content-check reads thank-you pages, success messages and the texts in inline scripts. "Check your inbox" fails when the form's action is a placeholder, or a TODO about the form is still open. With an empty action it warns: a script may send it, and only you know. It does not read bundled script files.
- **An AI label.** Take it off, also when it is honest and small. It is not the label for example data, which stays. See [asset-pipeline.md](asset-pipeline.md), "No AI labels".
- **Over the credit cap.** No waiver helps. Stop, tell the user what was spent and why, and change the cap in `intake.md` only after their yes.
- **A missing address that answers 200.** A catch-all rewrite sends everything to the homepage. Search engines then index copies of it, and a visitor with a broken link never learns it. Remove the rewrite (`/* /index.html 200`) and ship a `404.html` with the header, one sentence and a way back. Some hosts serve the homepage with 200 as long as there is no `404.html`. A local folder is served by this skill, so ask the real host again after the deploy: `curl -sI https://<domain>/no-such-page`.
- **Sticky on the same line.** Two bars with the same `top` cover each other. Give the second one the height of the first as its `top`. A header over a pinned scene is fine.
- **Hero in vh.** On phones `100vh` is taller than the visible screen, so the button drops out. Write `height: 100vh; height: 100svh;`.
- **Canvas.** Decoration gets `aria-hidden="true"`. A canvas with meaning gets `role="img"` and an `aria-label`.

### Does it answer while it moves?
INP is the Core Web Vital that immersive pages fail: a scroll script keeps the browser busy, and the button waits. `inp-check.mjs` scrolls the page with real scroll input on a phone (processor slowed 4 times) and on a desktop, presses the main action at the top, half-way and at the end, then up to 5 other controls.
```bash
node <skill>/scripts/inp-check.mjs dist --cta "Book your stay" --control "#light-the-lamp"
```
- Pass `--control` for the button of the signature move. That is where the heavy work usually is.
- **"wait"** is time before your code starts: something else was running. Look at the scroll listeners. **"work"** is your own handler: do the visible change first, and the rest after `await new Promise(r => setTimeout(r))`.
- Usual causes: layout read and written in one scroll handler, a listener for every section instead of one with `requestAnimationFrame`, large pictures decoded during a press (`decoding="async"`, `img.decode()` before use), blur or filters on big areas.
- It is a lab stand-in. It says "this will be slow", not "this is your INP". Real INP comes from visitors. After launch, look at Search Console.

### The craft lint
`craft-lint.mjs` measures the finished page at 390 and 1440 and prints the values it found, so you can see what to change. **The brand wins:** fonts, spacing, radii and easing that stand in `brand.md` with their values are accepted. Everything else is compared with the defaults in [design-plan.md](design-plan.md), [build-recipes.md](build-recipes.md) and [motion-rules.md](motion-rules.md).

| Checks | About |
|---|---|
| craft-01 to 05 | Families, `font-display`, font weight for the level, preloads, a display font nobody chose |
| craft-06 to 10 | Body size, tiny text, line length, display line height and tracking |
| craft-11 to 14 | Values off the spacing scale, section padding, space around headings, radii |
| craft-15 to 19 | `transition: all`, linear or slow hover, ease-in entrances, exits longer than entrances |
| craft-20 to 24 | Stagger, overshoot, animated layout properties, reduced motion, `scale(0)` |
| craft-25 to 29 | Hover that sticks on touch, buttons without a pressed state, removed focus outlines, transitions that miss their property, too many durations. See [interface-feel.md](interface-feel.md) |
| craft-30 | More layout rules in `max-width` than in `min-width` queries: the phone is the exception instead of the base. See "Phone first" in [build-recipes.md](build-recipes.md) |
| craft-31 | The side padding on a phone. **Text under 24 px from the left or right edge is a FAIL.** 24 to 27 px, over 40 px, or values a few pixels apart are a warning. Aim for 28 to 32 |

- Waive by number: `waive: craft-11 | <why these values belong to this page>`. A waiver covers the whole check, so read every value in the list first.
- Scroll runways (heights and margins in `vh`, `svh`, `lvh`) are not spacing and are left out. SS-05 pages have their own section range, 80 to 144 px on desktop and 48 to 80 on a phone.
- Not measured: motion made by a script frame by frame, and stylesheets on another host. Fluid spacing (`clamp()`, `vw`) is not held against the scale. Text drawn inside an SVG is not counted as body text.
- craft-31 measures every line of a section's headlines, paragraphs, lists and captions at 390 px, against both edges. **Full-bleed scenes count too:** the picture may touch the edge, the text in it may not. Brand spacing does not excuse a value under 24, and a FAIL cannot be waived. Skipped: cards that stand clear of the edge, sideways rows, fixed bars, `data-exhibit`, and text drawn in an SVG. A page without sections is not measured.
- 24 to 27 px only warns, because the text is readable there and many brands have 24 on their scale. If `brand.md` lists the value, there is no warning.
- The gaps between label, headline, body and source are not checked one by one: a script cannot tell a label from a short paragraph.
- Stagger is counted from the first start to the last start, without the length of each item's own movement.

In Polish mode, a must-pass fault that the old page already had becomes a warning, and an old warning becomes a note. The craft lint compares value by value: if one radius or duration in the list is new, the check counts in full and names it.

Lighthouse is separate:
```bash
npx lighthouse <url> --output=json --output-path=mobile.json --chrome-flags="--headless=new"
npx lighthouse <url> --preset=desktop --output=json --output-path=desktop.json --chrome-flags="--headless=new"
```
On a busy machine, LCP and the performance score are unreliable. Repeat them later or report "not measured". Never report a guess.

**The LCP in `weight-check.mjs` is not a phone.** It is a local load without throttling. One page showed 336 ms there and about 2,900 ms in Lighthouse mobile. From L2, run Lighthouse mobile **three times** (it slows the network and the processor down), report all three and the middle one, and stay under 2.5 s with the middle one. Name the version: 12.8.2 gave that page 2,900 to 3,200 ms, and 13.9.1 gave it about 800 ms in two runs, because they calculate a text LCP differently. All of these are calculated from a fast load, not timed on a slow one. For a timed value add `--throttling-method=devtools`. Compare only runs of the same version on the same server.

**LCP late although the picture is small?** First look which element it is. If it is the headline or a paragraph, something else is downloaded or done before the first paint, often the other plates of a pinned stage. If it is the picture, open the LCP breakdown. "Render delay" means the picture was there and not painted: a hero hidden until a script runs, a big stylesheet, or the other plates of a pinned scene decoding first. "Load delay" means the phone's picture was not preloaded. Fixes: [asset-pipeline.md](asset-pipeline.md), "The hero picture must be painted at once" and "When the headline is the LCP".

### Generated copy
Tips, listings, summaries and meta descriptions written in one batch, by a script or a model, pass every other check and still read like a form. In one directory of landing pages, 35 entries got the same three "tips": the H1 size, the number of sticky elements, and a list of the buttons. Some said "No explicit button detected". One gave an H1 size for a page without an H1.

Check the batch **before** it is published, and the built site after:
```bash
node <skill>/scripts/content-check.mjs data/entries.json --fields tips,description
node <skill>/scripts/content-check.mjs dist --cta "Book your stay"
```

| It flags | Write instead |
|---|---|
| **The same opening again and again:** "Type ratio: ...", "Discover the best ..." | A line that could stand on this one page only |
| **A measurement sold as advice:** "Scroll mechanics: Native browser scroll with 2 sticky elements" | What to do, and why it works there: "Keep the order box in view while the photos scroll past, so the price is never a search" |
| **An empty result:** "No explicit button detected" | Look at the page and say what is true, or leave the line out |
| **A claim the data does not hold:** an H1 size where none was measured, or another size | The real value, or no value |
| **One description on several pages** | What this page answers |

The script finds patterns, not dull writing. Read ten entries in a row, aloud: if you can guess the next one, rewrite them. Fix the source or the prompt too, or the next batch brings it back.

### Numbers you publish
A page that prints its own weight, score or load time makes a claim that anyone can check.
- **Same run as the verdict.** Every number on the page comes from the `qa/` folder that says `GATE: PASS`, from the build that ships. Not from an earlier build, a design plan or the best of five runs. Changed the page? Measure and print again.
- **Quiet machine.** Nothing else running: no other build, browser test or video. `report.md` says when the machine was busy. Then the times are not for publishing.
- **Say what was measured.** `weight-check.mjs` prints the method and the compression with every weight. "Transferred" is what came over the wire (Chrome's `encodedDataLength`, after gzip or brotli). "Unpacked" is the raw file size, often three times as much for text. Publish transferred, and write it like this: "251 KB on a phone, first load, transferred with brotli, measured 30 Dec 2026".
- **Same conditions for comparisons.** Two pages, one tool, one day, one phone profile. A local gzip server and a live site with brotli are not the same condition.
- Lighthouse: the median of three runs, with its version, phone or desktop named.
- Write each number and its source into `qa-notes.md`, "Numbers printed on the page". No source, no number.

## 1b. The other browsers
All checks above run in Chromium. Visitors on iPhones come with Safari's engine, WebKit. Once the gate passes, run:
```bash
node <skill>/scripts/cross-browser-check.mjs dist --out qa
```
It opens the page in Chromium, Firefox and WebKit and checks what differs between them: `100svh` and the hero height, sticky scenes half-way through, text that never appears, sideways scroll, and errors. The pictures stand side by side in `browsers.jpg`.
- **An engine is missing?** It is skipped, and the report names the command: `npx playwright install firefox webkit`. That downloads a few hundred MB, so ask first on someone else's machine. Say in your report which engines were tested. "Skipped" is not "passed".
- **"Visible in Chromium, hidden here"** is the worst one: a reader sees a hole. The final state must be the default, and motion an addition inside `@supports`. See [motion-rules.md](motion-rules.md).
- It is not part of `qa.mjs`, because the engines are often not installed. A FAIL here is still a must-pass fault.
- WebKit on a desktop is not Safari on an iPhone. Look at the page once on a real phone before launch: toolbars, video autoplay, momentum scrolling.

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
Scripts do not see ugly. Open the images, **the phone ones first**:
- `390-top.png`, then `1440-top.png`: the first impression.
- `390x664-top.png` and `390x664-scroll.jpg`: a phone with its browser bars. Pinned scenes break here first.
- `1280x800-top.png`: a small laptop. Headline, lede, button and focal point together.
- `768-top.png` and `1024-top.png`: the widths between phone and desktop.
- `390-early.png`: what a visitor sees just after the first paint.
- `390-scroll.jpg` and `1440-scroll.jpg`: the rhythm of the page, and scenes caught half-way.
- `390-full.png` and `1440-full.png`: density and dead space. They show the reduced-motion version, because a pinned scene leaves a gap in a full-page image.
- `moments-desktop.jpg`, `moments-mobile.jpg`, `sections-phone.jpg` (L2 to L5): hero against climax, and every section over its whole phone length.
- `before-after.jpg`: is it still the same brand?

**Then the motion.** If anything on the page moves with the scroll, make the motion sheet and read it with the table in [recording.md](recording.md):
```bash
node <skill>/scripts/motion-sheet.mjs dist --out qa
```
Check four things and write one line about each in `qa-notes.md`: every scene **rests** long enough to be read, there is no **dead scroll**, no **jump** that is not a cut on purpose, and the page looks the same after a **reload** half-way and on the way back up. Its warnings do not touch the gate, but they are faults until you have a reason.

Fix anything blocking first: overlapping text, cut-off words, an empty screen, a hidden CTA. Then score 1 to 10, with one sentence of evidence each:

| Question | Phone | Desktop |
|---|---|---|
| Clear in three seconds | | |
| Hierarchy: one thing leads in each view | | |
| Looks like this brand | | |
| Type and spacing | | |
| Signature move | | |
| Phone arrangement, not a squeezed desktop | | (skip) |

**The phone counts most.** A phone score under 7 is fixed before any desktop score, and a tie goes to the phone. Take the **two weakest** and fix them with exact values ("h1 from 44 to 56 px, 24 px less above the image"), not intentions ("improve the hero"). Remove one thing. Take new screenshots, score again and run the checks again. Do one more round if a score is under 7. Stop there and tell the user what is left.

## 3b. Polish round
**Always, in every mode,** also when everything is green and the page already looks good. It comes after look and fix and **before any reviewer or the user sees the page**. Look and fix repairs the two weakest things. This round goes over everything once, for the small things that separate finished from nearly finished.

Look at the phone first, `390-scroll.jpg` and `390-full.png`, then use the page there with your own hands or a script. Then the desktop. Take the areas one by one:

| Area | Look for | For example |
|---|---|---|
| **Easing** | Every moving thing has the curve and time of its level ([motion-rules.md](motion-rules.md)). Nothing starts late, stops hard or outlasts its job | Entrance from `ease` 600 ms to the brand curve, 320 ms |
| **Type** | Line breaks of every headline on the phone, a last word alone on its line, line height and tracking of the big sizes, real quotes and apostrophes | `text-wrap: balance`, h2 from 34 to 32 px so that it breaks after "harbour" |
| **Spacing** | The same gap for the same job, headings closer to their own text, optical centering of icons and labels, nothing stuck to an edge | 40 px above and 16 px below each h2 |
| **Crops** | The subject of every picture is whole and off the text at 390, 768 and 1440 px. No cut heads, hands or products | `object-position: 62% 40%` on the phone |
| **Copy** | Every line read aloud once. Shorter where it can be, the same word for the same thing, no typing errors, button and form messages too. New wording goes into `copy.md` as well. Changed meaning needs the user's approval | "Discover our rooms" becomes "See the rooms" |
| **Small details** | Hover, press and focus, borders and shadows, the favicon, the 404 and thank-you text, selection color, alignment of numbers, the last screen and the footer | `font-variant-numeric: tabular-nums` in the price list |

1. Fix what you find with exact values. Nothing new: no section, effect or idea. In Polish mode stay inside the scope.
2. Write it in `qa-notes.md` under **Polish round**: `Phone first` with the pictures you looked at, and one line per area. "Nothing to change" is an answer if it says what you looked at.
3. **Build, and run the whole `qa.mjs` once more,** without `--only`. Small changes break things: a longer line, a new crop, a shifted button.

**One round, one rerun.** If the rerun finds a fault, fix that fault and run again. That is a normal fix and no new round. If a reviewer asks for changes later, polish only the part that changed, add a line, and run the checks again.

`qa.mjs` warns until every area has a line and a full run came before the round and after it. It keeps its full runs in `qa/runs.json`, and the run you make after the round counts as the rerun. If a review is written down and the round is not, it is a **FAIL**. No waiver counts. It cannot tell if a line is true or if you really looked: that part is on you.

## The three scores of every review
**Every review scores clarity, simplicity and whether the page is visual enough,** the fresh review and the ambition review, at every level and in Polish. Each is PASS or FAIL with the picture named. In doubt it is a FAIL, and one FAIL fails the review.

| Score | What it asks | PASS only if | Typical FAIL |
|---|---|---|---|
| **Clarity** | The 5-second test on the first screen | A first-time visitor can say the offer, who it is for and the CTA, in their own words | A beautiful line that could sell anything. "For whom" is only found further down |
| **Simplicity** | One idea per section, nothing extra | Each section fits in one short sentence, and everything on the screen has a job | Two messages in one section. A badge, line, card or effect that nobody would miss |
| **Visual enough** | Imagery and motion match what the chosen direction and level promised | Every scene of the approved storyboard is on the page as a scene, at about its size, and the motion the level promises is there | A text wall where the storyboard had a scene. One good hero over a page of cards |

- **Clarity is checked against the brief.** The reviewer writes down the offer, the reader and the CTA as they understood them. Compare that with `intake.md`. If it is wrong, the score is FAIL, whatever the reviewer wrote.
- **Visual enough is a promise kept, not a number of effects.** At L1 and L2 it can be one real product view and calm motion, if that was the direction. Motion is judged from the motion sheet. In Polish it asks if the changed part is as visual as the page around it.
- Simplicity and visual enough do not fight: take out text and extras, not the scene.

**Then the phone verdict, "Mobile first".** The 390 px phone is judged first and counts most. PASS only if four things **each** work there as designed: the **hero**, the **climax**, the **second act** and the **CTA**. "As designed" means a composition made for the phone: an upright picture, a held or changing scene, a button in reach. FAIL if one of them is a stacked fallback: the desktop's columns under each other, a strip cut from a wide picture, a scene that became a list. A strong desktop never makes up for it, and a page that is "desktop first" in `intake.md` needs this PASS too. At L1 it is the hero and the CTA. In Polish it is the changed part.

## 4. Fresh review
Only after the polish round and its rerun. You built the page, so you see what you meant. Let someone who did not build it look at what is there.

If you can start a subagent, give it the screenshots and the one line with the promised level and direction: no story, plan, code, chat or explanation. Use this prompt, with the real paths:
```
You have not seen this page before. Open only these pictures, in this order: qa/390-top.png, qa/390-scroll.jpg,
qa/390-full.png, qa/1440-top.png, qa/1440-scroll.jpg [and qa/before-after.jpg]. Read no other file.
Answer each question in one to three sentences and name the picture and place you mean.
1. Seen before: does it look like a template or a site you know? Which one, and what gives it away?
2. Clean: is anything on the page without a job? Name what you would remove.
3. Carried: does the idea of the first screen run through the page, or does it stop at the hero?
4. Old page did better: what did the old page do better than the new one? [only if there is an old page]
Then three scores. Each line starts with PASS or FAIL, then the file name of the picture, then the reason. In doubt FAIL.
- Clarity: after five seconds on qa/390-top.png, can you say what is offered, for whom, and what to press? Say it.
- Simplicity: one idea per section, and nothing extra that is not needed?
- Visual enough: this page was promised as <level and its name, and the chosen direction in one line>. Do imagery and motion match that, without text walls?
- Mobile first: on the 390 pictures, do the hero, the climax, the second act and the CTA each work as a design for the phone, not as
  stacked columns? Write yes or no for each.
Do not be polite and do not guess at intentions. "Nothing" is allowed only with the reason.
```
**No subagent?** Do it yourself, in this order: finish all other work, close the plan and the code, open the screenshots again one by one, write down for each what you see (not what you meant), then answer the same questions from those lines only. Name the reviewer "self, screenshots only", because that is a weaker review.

Write the answers in `qa-notes.md` under **Fresh review**, with what you did about each. `qa.mjs` notes when an answer is missing. Then:
- "Seen before" with a named template or site: go to the uniqueness gate with a yes.
- "Clean" names something: remove it, or write its job in one line.
- "Carried" stops at the hero: bring the thread or the signature idea into at least one later scene. Do not add effects.
- "Old page did better": bring it back, or say why not in `kept.md`.
- A score is FAIL: fix it now. The ambition review scores the page again and decides. In Polish there is no ambition review, so `qa.mjs` reads the scores and the phone verdict here: one that is FAIL, missing or without a picture is `GATE: FAIL`.

## 4b. Ambition review
**Required for Upgrade, Overhaul and New.** The quality gate asks "is it broken?". This one asks "is it worth looking at?". It has its own FAIL, and no amount of green checks outweighs it. It has two halves: what a script can measure, and what only the eye can judge.

### Measured first
`ambition-check.mjs` runs inside `qa.mjs` at **L2 to L5**, the levels that need a centerpiece. Not at L1 and not in Polish. These three checks are must-pass:

| Check | Fails when | Does not fail |
|---|---|---|
| **The climax keeps the treatment** | The page opens with photos, film or a real product interface, and the climax is a flat drawing or bare text on a color. A faint texture behind the drawing does not save it | Line work, hands or engraving on top of a real photo or product picture. Screenshots of real pages, app windows built in HTML. A brand that is drawn from the first screen on. Display type that fills a quarter of the screen |
| **Sections keep their scene on a phone** | A text has a visual beside or behind it on the desktop, and on the phone half a screen or more of it has nothing but text. A visual at the start of the section is not enough. Every section counts, a FAQ too | A list that is a list on the desktop as well. Forms |
| **The climax is as strong as the hero** | It scores under three quarters of the hero, on either screen. The score, 0 to 100, is how much of the window pictures, product, drawing and display type fill, less when light and dark lie close together | A calmer conversion moment. Its score is printed for comparison |

A fourth one is a **warning**. Fix it, or keep it with a written reason like any other warning:

| Check | Warns when | Counts |
|---|---|---|
| **The second act performs** | Between 50% and 85% of the scroll, on either screen, fewer than three of five equal windows perform | A held stage, or a held picture or product frame, on at least half of the window. A picture that changes with the scroll, or moves by itself. A control in that window that changes the page when it is pressed |

It does not count what only arrives (fades, reveals, photos that load late), light parallax, hover effects, a fixed background, a pinned heading, accordions, menus, dialogs or forms. It presses the real controls and sends nothing. One control or one finale fills one window, two at most, and does not pass. The line names what was found and where it is static. Three windows are a minimum, so look at the rest too. Photos that zoom a little as they scroll can just reach the limit: if a PASS rests on small changes of 10 to 15%, judge the stretch by eye. A demo that waits long before its first step can be missed, so let demos start when they come into view.

- **It finds the climax itself:** the last held scene of the longest pinned stage before the conversion, or without a stage the last scene there with a large visual. Add `data-climax` to the scene if the story turns somewhere else. Then both are checked.
- **It judges settled scenes only,** never a frame in the middle of a wipe.
- **Nothing overrules the three.** No waiver, no allowed pattern, no reviewer. `data-exhibit`, `data-mockup` and `data-diagram` are not read: it measures the pixels.
- It checks the normal, animated page. Reduced motion and no JavaScript stay the job of visual-qa.
- "Phone pictures are sharp" is a note: the picture is stretched more than 2 times on a phone with 3 pixels per point. That is a landscape file on an upright screen. Give phones their own portrait picture.

While fixing: `node <skill>/scripts/ambition-check.mjs dist --level L4 --cta "Book your stay" --no-pictures`.

**How to fix them.** Climax: photograph or generate the last state of the centerpiece too, and put the drawing on top of it. If the credits do not cover it, reuse the scene's own plate in a changed state (light, scale, crop) before you draw a replacement. Phone: keep the visual in place behind or above the text for the whole section (`position: sticky`), give every few answers their own picture, or shorten the text until the visual never leaves. A picture that scrolls away after the first screen does not do it. Second act: merge the sections between 50% and 85% into one long held scene, or into several that follow each other. Three cards with code are in [recipes](../recipes/README.md), "Second act".

### Empty scenes
A caption on a large, nearly even background, with no product, person, place or chart in view, is an empty scene. It happens when a picture was made for a wide screen and the phone shows only its water, sky or wall. It is checked in two ways:

- **`visual-qa.mjs` measures the clear case** (`[empty-scene]`). It photographs the scroll at 390 px without the text and fails when a caption stands on an even background of 85% of the screen or more and nothing else is there. In a held scene this must last a third of a screen of scrolling. In the page flow the section must fill the screen. A flat color with a product, chart, photo, drawing or card on it passes. So does display type on a quarter of the screen, a form or a button, and a longer text.
- **The reviewer decides the rest: "No empty scene", YES or NO.** It is required from L2 up, and NO is `GATE: FAIL`.

Why not all of it in the script: a scene that is half empty under a strip of wall looks the same to it as a good chart with its headline above calm paper. On 17 real pages, one bad scene had 59% even background and an approved chart had 53 to 65%. A FAIL there would hit good pages. So the script **warns** when half a held screen is even and only a strip of picture is left at the top, names the place, and the reviewer looks at it. The script also cannot tell a busy picture without a point from a good one.

**How to fix it:** move the subject into the phone's frame (its own portrait crop), let the product or chart stay while the captions change, or cut the scene.

### Then the eye
Run `qa.mjs` first. It leaves three sheets in `qa/`: `moments-desktop.jpg` and `moments-mobile.jpg` (settled hero, climax and conversion side by side, then every scene) and `sections-phone.jpg` (numbered: each section on the desktop, then its whole length on the phone).

Give them to a **new** subagent that did not build the page. It sees screenshots only: the page, and the strips of the 2 or 3 chosen references from `scrollscenes/teardowns/`. Also the approved storyboard frames and one line with the promised level and direction, because nobody can judge "visual enough" without the promise. No plan, no story, no code, and not the results of the script. Prompt, with the real paths:
```
You judge landing pages for a design gallery. You have not seen this page before. Open only these pictures.
The phone, which you judge first and which counts most: qa/390-top.png, qa/390x664-top.png, qa/moments-mobile.jpg,
qa/sections-phone.jpg, qa/390-scroll.jpg, qa/motion-mobile.jpg
Then the desktop: qa/1440-top.png, qa/moments-desktop.jpg, qa/1440-scroll.jpg, qa/motion-desktop.jpg
The bar: scrollscenes/teardowns/<reference>-mobile-scroll.jpg, <reference>-desktop-scroll.jpg [for each]
The promise: <level and its name, and the chosen direction in one line>. Its approved frames: scrollscenes/storyboard/<frames>
First look at qa/390-top.png for five seconds, and nothing else. Write down what is offered, for whom, and what you should press.
Open the approved frames last, for "Visual enough" only.
Answer from the pictures, and name the picture and place you mean.
1. Would this make Godly or Awwwards? Yes or no, and the one thing that decides it.
2. Does the page perform and show, or does it explain in stacked sections? List every screen as SHOWS or EXPLAINS.
3. What is the centerpiece? Is it unmistakable in the first 3 seconds, and again at the mid-scroll climax? It is one object, one
   place, or one full-screen stage whose whole world changes while you scroll.
Questions 4 to 7: start with YES or NO, then the file name of the picture that shows it, then the reason. In doubt it is NO.
4. moments-desktop.jpg and moments-mobile.jpg, CLIMAX: is it made with the same richness as the scenes before it (photo, film,
   real product)? NO if it falls back to line art, flat shapes or text on a color, even if that is well drawn.
5. sections-phone.jpg, number by number: does every section that is a designed scene on the desktop stay one on the phone, down to its
   last screen? NO if one of them turns into plain text on the phone, a FAQ included. Name it. A list that is a list on the
   desktop too does not count.
6. moments-desktop.jpg and moments-mobile.jpg, first row, both screens: is CLIMAX at least as strong a picture as HERO? Compare how
   much of the screen it fills, depth, light and detail, not which subject you like. Equal is YES. NO if it is weaker on one screen.
7. qa/390-scroll.jpg and qa/sections-phone.jpg, screen by screen: is there NO EMPTY SCENE? YES if every scene shows a subject, product,
   person, place or chart. NO if captions stand on mostly empty background (water, sky, wall, flat color). Name the screen.
8. Next to the references: what do they dare that this page does not?
Then three scores. Each line starts with PASS or FAIL, then the file name of the picture that shows it, then the reason. In doubt FAIL.
- Clarity: could a first-time visitor say the offer, who it is for and the CTA after five seconds? Quote what you wrote down at the start.
- Simplicity: one idea per section, and nothing extra that is not needed? Name each section that says two things and each thing without a job.
- Visual enough: do imagery and motion match the promise and the approved frames? FAIL if there is a text wall where a frame had a scene.
Then the phone, in the same form, on a picture of the phone:
- Mobile first: does each of these work at 390 px as a design for the phone: hero, climax, second act (50% to 85% of the scroll), CTA?
  Write "hero yes, climax yes, second act yes, CTA yes", or no where it is the desktop stacked, cropped or turned into a list. One no is FAIL.
Then one line: "Verdict: PASS" or "Verdict: FAIL", with the reason.
FAIL if 4, 5, 6 or 7 is NO, if one of the three scores or "Mobile first" is FAIL, if the page explains instead of showing, if you cannot name one centerpiece, or if it is calmer than
the references without gaining anything. There is no narrow pass: if you want to write "narrowly" or "but", the verdict is FAIL.
A strong desktop does not make up for a weak phone. Correct, clean and fast is not a reason to pass. Do not be polite.
```
Hold L2 pages to "performs and shows", "unmistakable centerpiece" and questions 4 to 7. A gallery feature is the bar from L3 up. At L1, answer the first three questions, give the three scores and judge "Mobile first" for the hero and the CTA. Questions 4 to 7 are not asked there.

Write it into `qa-notes.md`, last verdict wins. Copy the reviewer's words, do not soften them:
```
## Ambition review
- Review round: 1
- Reviewer: fresh subagent, screenshots only
- Godly or Awwwards: yes, the tear at 25% is a frame people would post
- Performs or explains: 6 of 7 screens show. The price list explains, and may
- Centerpiece: the paper wall. Fills the first screen, torn open at the climax
- Climax keeps the treatment: YES, moments-desktop.jpg: the wall is a photograph from the first scene to the last
- Phone keeps every scene: YES, sections-phone.jpg: the wall stays behind the questions down to the last one
- Climax beats the hero: YES, moments-mobile.jpg: the open wall fills the screen, the hero shows half of it
- No empty scene: YES, 390-scroll.jpg: the wall or the room behind it is in every frame
- Clarity: PASS, 390-top.png: "a hotel in an old paper mill, for weekend couples, I press Check dates"
- Simplicity: PASS, 390-scroll.jpg: one sentence per scene, nothing I would take out
- Visual enough: PASS, sections-phone.jpg: all six frames of the storyboard are there as scenes, the wall moves in four of them
- Mobile first: PASS, 390-scroll.jpg: hero yes, climax yes, second act yes, CTA yes. The wall is upright and fills the phone
- Verdict: PASS, the wall carries the whole page
```
Then run `qa.mjs` once more. **A PASS counts only when it is whole.** `qa.mjs` turns it into `GATE: FAIL` at every level when "Clarity", "Simplicity", "Visual enough" or "Mobile first" is FAIL, is missing, names no picture or is called narrow. "Mobile first" also fails when the picture is not one of the phone, or when the hero, the climax, the second act or the CTA is left out or is a no (at L1 the hero and the CTA). And at L2 to L5 when:
- one of the three measured checks failed;
- "Climax keeps the treatment", "Phone keeps every scene", "Climax beats the hero" or "No empty scene" is NO, is missing, or names no picture;
- the record calls it narrow, borderline or barely a pass, or names a known defect ("lands on line art", "plain text on a phone");
- "Godly or Awwwards" is no, from L3 up.

A missing verdict is a warning, FAIL is `GATE: FAIL`. None of it can be waived. The script reads the words: it cannot tell if a score is fair, if the reviewer really saw the picture, if the storyboard frames were shown, or if the phone was really judged first.

**On FAIL:** do not add effects to the same sections, and do not reword the review. Go back to the centerpiece in `design-plan.md`: make it larger, merge two explaining sections into one scene that shows the same fact, or take another of the three directions. Then run the checks and ask a new reviewer, once.

**At most 2 independent review rounds.** One round is the fresh review and the ambition review of the same build. After the second:
- **A version passed:** ship the best passing one. Do not improve it into a third round.
- **None passed:** stop. Show the user the pictures, both verdicts and the open issues, and let them decide. There is no third redesign round.

Small faults from round 2 are fixed and checked with `qa.mjs`, without a new reviewer. Say in the report that nobody reviewed those fixes. Write `- Review round: 1` or `2` into every review. `qa.mjs` fails when a third round is written down, and no waiver counts. It reads the numbers and the filled-in review sections in `qa-notes.md`, so it cannot see a round that nobody wrote down. A later job on the same page starts a new `qa-notes.md`.

### Time and credits
- **A full new build should be done in one working session.** Log the start and the elapsed time under "Time" in `qa-notes.md`, at every gate. When the session runs out, stop and report where it stands.
- **Keep about one image, 65 credits, unspent** until the review has passed. It is for the one fix that always comes.
- **Stop and report** rather than spending past the cap or starting another redesign. The report names elapsed time, credits spent of the cap, review rounds, and what is open.

No subagent? Do it yourself as in the fresh review, with the reference strips open next to your page. In doubt it is a FAIL.

## 5. Conversion
- The h1 says what it is and for whom, or the line below it does.
- One primary action. Its label is a verb plus an object ("Start free trial", "Check dates") and is the same everywhere. Other links look quieter.
- The label tells the truth about the next step. Say price, time or commitment next to the button if people worry about it.
- Every top objection from Step 1 has an answer on the page, close to where it comes up.
- Proof stands next to the claim it supports, and it is real. No proof yet? Show the product, say it is new, or explain how it works. Never invent proof.
- **Send the form for real before launch,** from the deployed page to an inbox you can open. A provider's embed often refuses posts from a server: use its API with a restricted key ([newsletters.md](newsletters.md), "The form"). Until the mail has arrived, report "form not tested", never "form works".
- Try the form: empty, wrong input, success, failed sending, keyboard only. The five states are in [build-recipes.md](build-recipes.md). The script only tries it empty.
- The page asks loudly in one place, with at most one quiet text link besides ([copywriting.md](copywriting.md), "One ask, one quiet repeat").
- Nothing competes with that one place on its screen.

## 6. Interface basics
- Controls answer hover, press and focus as in [interface-feel.md](interface-feel.md). Focus is visible on every control, and a sticky bar never covers the focused element (`scroll-padding`).
- Tap areas are at least 44 px in both directions on phones, and do not overlap. `visual-qa.mjs` measures them at 390 px, with padding, labels and `::after`, and tells three kinds apart:

  | Link | Under 44 px | How to fix it |
  |---|---|---|
  | **Source or citation on its own line:** "Source: Eurostat", "31 Dec 2026 · Numbeo", a link in `cite` or a class such as `source` | FAIL | `display: inline-flex; align-items: center; min-width: 44px; min-height: 44px` |
  | **Inside a running sentence,** footnote numbers too | WARN | `padding-block` up to 44 px. Inline padding does not move the lines. If it reaches the link on the next line, keep it smaller and waive it, or give the source its own line |
  | **Everything else:** menu, footer, icon, button | WARN | Padding, or an `::after` with a negative `inset` |

  Two areas that overlap are a warning too: the finger gets the one that lies on top.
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
