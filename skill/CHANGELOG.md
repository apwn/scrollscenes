# Changelog

## 0.3.2 (2 January 2027)

Lessons from a stress test and a real newsletter. Some pages that passed 0.3.1 fail now: see "New must-pass checks".

### New rules
- **No AI labels on images.** "Illustrative AI image" and the like stay off the page. Illustrative data is still labelled.
- **An image budget that holds.** Plan the images, their cost and a reserve of one image before the first one, and log each with the running total.
- **One spacing scale** as tokens, 28 to 32 px of side padding on phones (it was 20), set gaps from label to source, and more room before charts.
- **The curator's take.** Every item has 2 to 4 sentences of its own. Quotes and numbers support it.
- **The h1 is a promise,** and the hero shows one specific scene with few words.
- **Forms use the provider's API,** and nobody says that a form works before a mail arrived in a real inbox.
- **Promise only what is set up,** and mark what is open with `TODO:`.
- **No empty scenes.** A caption on mostly empty background, without a subject or product, is not a scene. Every review answers it with YES or NO.
- **At most 2 independent review rounds.** Then the best passing version ships, or the user gets the open issues. A full new build should be done in one working session, with the elapsed time logged and about one image (65 credits) kept.

### New must-pass checks
- An AI label, badge or caption on an image
- More credits spent than the cap, or any without a cap. This was a warning
- TODO, TBD, FIXME or lorem ipsum on any page, in an attribute, `llms.txt`, `robots.txt` or the sitemap
- A promised mail, download or access behind a form with a placeholder address
- A missing address that answers 200, or shows the homepage
- A source link on its own line with a tap area under 44 px on a phone
- example.com as the address of a live page
- Text under 24 px from the left or right edge of a 390 px phone, in full-bleed scenes too (craft-31). Brand spacing does not excuse it
- A caption on an even background that fills the phone screen, with nothing else in view (empty-scene)
- "No empty scene" answered with NO, or not at all, in an ambition review from L2 up
- A third review round in `qa-notes.md`. It is counted from the notes, so a round that nobody wrote down stays unseen

### New warnings
- An h1 that is only the brand name, a list item that is only a quote or a number
- Side padding on a phone of 24 to 27 px or over 40 px, or a few pixels apart between sections (craft-31). The recipes use 28 now
- A held scene on a phone that is half empty under a strip of picture
- Controls and links in a sentence under 44 px, tap areas that overlap. The old limit was 24 px
- A credit log that does not add up, less than one image left before a review passed, no credit plan
- No 404 page, example.com in a preview, TODO in comments, a promise behind a form without an address

**Why empty scenes are only half automated.** The script fails the clear case. A half-empty scene under a strip of picture measures the same as a good chart above calm paper: 59% even background in the bad one, 53 to 65% in an approved one. A FAIL there would hit good pages, so the script warns and the reviewer must decide.

The local server now answers a missing address as a host would: with your `404.html`, or with the homepage if `_redirects` says so.

## 0.3.1 (1 January 2027)

Plans from 0.3.0 still pass. A page that asks for the same thing in several places now gets a warning.

### Three lessons from real projects
- **Ask once.** The main ask stands in one clear place, with at most one quiet repeat, such as a text link in the header. This replaces the "two places to convert" and the sticky button of 0.3.0.
- **Generated copy is checked before it ships.** Repeated template openings, measured values sold as advice ("Type ratio: 64 px desktop H1") and wrong claims ("No explicit button detected") are flagged, in a built site or in a data file.
- **A guide for newsletters and content sites:** one specific hook, headlines that state the point, a short summary, a curator's voice, live charts with sources, and a sample under 3 phone screens that links to the full issue.
- **New script:** `content-check.mjs` checks all three, and `qa.mjs` runs it.

### Directory and security

- **"Inspired by dir-NN":** name a page from the [directory](https://scrollscenes.com/directory) and the agent loads its teardown, as JSON or through the MCP server. It takes structure, rhythm and motion only. Your brand, words, images, footage, fonts and colors stay yours.
- **Directory and MCP** are now explained in the README and the install guide. The MCP address in the reference guide was missing `/mcp`.
- **Security:** `compress-media.sh` passes its values to Python as arguments instead of writing them into the code.
- **Agents may read the scripts.** The line that told them not to is gone.

## 0.3.0 (1 January 2027)

Pages get more ambitious, and you confirm more before anything is built. Coming from 0.2.1? Read [Moving from 0.2.1](#moving-from-021) first.

### You decide first
In every mode but Polish:
- **Your reader and your offer.** After Step 1 the agent shows you the reader, the offer, what the product contains and the likely objections, and waits for your explicit yes. No brand, concept or design work starts before it.
- **A brand kit when there is no brand or no logo.** Three font pairings with real specimens, three logos as clean SVG, checked as favicon, in the header and on a social card, on light and dark, and a palette with measured contrast. You choose. Existing brands are measured and reused, never redrawn.
- **Three directions before code.** Three different worlds as key frames, and you pick one. At least one is a lighter L2 page, and each says why its level fits, judged by conversion and readability. Newsletters, docs and other content-heavy offers stay at L2 or L3 unless there is a reason.
- **A credit cap for generated images.** Nothing is generated before there is a number. It can be 0.

### Better pages
- **One centerpiece** on every L2 to L5 page, which the scroll changes three to five times. Stacks of heading, text and cards are out.
- **A second act.** Something has to perform between 50% and 85% of the scroll too, where pages tend to turn into stacked sections.
- **Two places to convert:** the main action stands on the first screen, and again right after the climax.
- **Phone first.** Storyboards, CSS and checks start at 390 px. Desktop first needs a stated reason, with your share of desktop visits.
- **Timing, easing and smooth scrolling per level,** and headline sizes and page weights to compare with 55 measured pages.
- **New guides** for hover, press and focus, for film that follows the scroll, and for GSAP scenes at L4 and L5.

### 17 recipes, all new
Short cards with the code for one scene each, its phone version and its still version.
- **Signature moves:** world morph on a pinned stage, paper tear, kinetic type, chapter dock, color finale, photographic centerpiece, scroll companion, live before/after.
- **Second act:** chapter split with a held frame, interactive product bento, ambient clip wall.
- **One scene per style:** layered parallax (SS-01), chapter curtain (SS-02), illustrated journey (SS-03), comic panel (SS-04), product reveal (SS-05), painted scroll (SS-06).

### References
- The reference hunt starts in the [ScrollScenes directory](https://scrollscenes.com/directory), 55 measured landing pages, as [JSON](https://scrollscenes.com/directory/index.json) or through a read-only MCP server.
- `teardown.mjs` also reads the full type scale, pinned scenes and scroll-driven motion, and takes a closer look at the references of the chosen direction.

### Reviews and checks
- **A polish round, always, in every mode.** After the checks are green and before a reviewer or you see the page, the agent goes over easing, type, spacing, crops, copy and small details, on the phone first, and runs the checks again. `qa.mjs` checks that it is written down and that a full run came after it.
- **An ambition review** in every mode but Polish. Someone who did not build the page looks at the screenshots and can fail it for being dull. From L2 up, scripts also measure whether the climax keeps the treatment of the page and holds up against the hero, and whether every section keeps its scene on a phone.
- **Every review scores** clarity, simplicity and whether the page is visual enough, and judges the phone first.
- **The second-act check** cuts 50% to 85% of the scroll into five windows and warns unless at least three perform, on desktop and phone.
- **Craft lint** grew from 24 to 30 checks.
- **New scripts:** `ambition-check.mjs`, `inp-check.mjs` (slow presses), `copy-check.mjs` (is the offer clear?), `cross-browser-check.mjs`, `directory-flags.mjs` (what not to borrow), `export-design-md.mjs` (your brand as `DESIGN.md`), `frames.sh` (frame sequences), `eval-matrix.mjs` (compare pages for one brief).

### Fixed
- In Polish mode, `qa.mjs` with `--only` no longer crashes after an earlier full run in the same folder.

### Moving from 0.2.1
This also applies to projects started with a 0.3.0 draft. Plans that passed before can fail now.

**Upgrade and Overhaul projects need one new line in `brand.md`,** or `plan-check.mjs` stops:
- `- Brand status: existing with a logo: <file>` if the brand has a logo. Nothing else is needed.
- `- Brand status: existing without a logo`, or `- Brand status: new`. Both also need a `brand-kit.md` that you have confirmed.

These can stop an older project too: your confirmation of reader and offer, the credit cap, the centerpiece, the three directions (only a warning in Upgrade), a phone sketch in the plan, the polish round, and the new review scores. What to add for each: [Moving an older project to 0.3.0](skills/scrollscenes/references/migrate-to-0.3.0.md).

### Known limits
- The second-act check only warns. It never fails a page by itself.
- The recipes and checks were tested in Chromium. Safari (WebKit) and Firefox were not. `cross-browser-check.mjs` runs a smoke test there if you have the browsers installed.

## 0.2.1 (30 December 2026)
- **Craft lint:** 24 checks on fonts, type, spacing, radii and motion, with the values they found.
- **Generated images by default** for L3 to L5 pages and for products, food and places, with one distinct image per scene and rules for text over photos.
- Brand sheets without `--brand-*` values no longer stop the checks.
