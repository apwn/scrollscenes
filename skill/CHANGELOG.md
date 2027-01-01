# Changelog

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
