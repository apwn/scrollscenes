# ScrollScenes

A free Agent Skill that helps coding agents build **landing pages that tell a story as you scroll**. Pages start from your real brand, have one moment worth screenshotting, and still sell, load fast on phones and stay readable for Google and AI search.

Version 0.3.2 · [Changelog](CHANGELOG.md) · [scrollscenes.com](https://scrollscenes.com) · [@ThomasKanze on X](https://x.com/ThomasKanze) announces new styles

**Coming from 0.2.1?** `plan-check.mjs` now needs a `- Brand status:` line in `brand.md`, and a few other things. See [Moving from 0.2.1](CHANGELOG.md#moving-from-021).

## Four modes

| Mode | Use it for |
|---|---|
| **Polish** | One hero, section or set of micro-animations |
| **Upgrade** | Key pages, within your existing brand |
| **Overhaul** | A new story and design that keep your brand's core |
| **New** | A page from scratch, brand included |

## What it does
1. **Brand first.** Reads your real colors, fonts, spacing and voice before designing anything.
2. **Measured references.** Takes apart 8 to 12 matching sites for type, spacing, motion and weight.
3. **Story before style.** Protagonist, stakes, turn, payoff, one screenshot moment and a rewarding ending.
4. **Immersion dial, L1 to L5.** From a clear SaaS page to an art piece. Clarity and conversions always come first.
5. **Three directions before any code.** Key frames for three different worlds, and you pick one. Image credits have a cap you set.
6. **One centerpiece, one signature move.** A single world that changes with the scroll, and one move that only your brand could own. No stacks of text and cards.
7. **Checks with numbers.** Scripts measure weight per level, layout shift, contrast, overflow, the visible CTA, the match with your brand, and whether search engines and AI agents can read the copy. One command gives one pass or fail.
8. **Phone first.** Frames, CSS and review start at 390 px, and the desktop is adapted from them.
9. **A polish round, every time.** Easing, type, spacing, crops, copy and small details, on the phone first, then the checks again. Only then does anyone review the page.
10. **An ambition review.** Someone who did not build the page looks at the pictures and may fail it for being dull. Every review also scores clarity, simplicity, and whether the page is visual enough for what was promised.

## Styles

| Code | Name | Level | For |
|---|---|---|---|
| SS-01 | Canopy | L4 (L5) | Places, travel, hospitality |
| SS-02 | Premiere | L2 to L3 | Products with one dramatic moment |
| SS-03 | World | L3 (L4) | Founders, portfolios, newsletters with a place to show |
| SS-04 | Comic | L3 | Playful newsletters, creators and brands |
| SS-05 | Light SaaS | L2 (L1) | Most SaaS, search-led pages |
| SS-06 | Fresco | L5 | Luxury, culture, flagship launches |

New styles get the next number.

## Install
Run this in your project folder. Swap `claude-code` for `cursor` or `codex`:
```
npx skills add apwn/scrollscenes -a claude-code
```
Or as a Claude Code plugin:
```
/plugin marketplace add apwn/scrollscenes
/plugin install scrollscenes@scrollscenes
```
The zip, folders and checks are in [install.md](install.md).

## Use
"Use ScrollScenes to polish our hero", or "Use ScrollScenes to create a landing page for my newsletter".

## Directory and MCP
The [ScrollScenes directory](https://scrollscenes.com/directory) holds 55 measured landing pages, sorted by level, style and niche. The skill looks there first when it hunts for references. You can also name a page yourself:

> Use ScrollScenes to overhaul our landing page, inspired by dir-14. Keep our own brand, words and photos.

The agent takes structure, rhythm and motion from that page. It never copies its logo, text, images, code or exact palette.

- **JSON, no key:** [all entries](https://scrollscenes.com/directory/index.json), or one page at `https://scrollscenes.com/directory/<slug>.json`, such as [primland.json](https://scrollscenes.com/directory/primland.json)
- **MCP, optional, read only, no key:** `https://scrollscenes-directory-mcp.thomas-kanze.workers.dev/mcp`. `search_directory` finds pages by level, style, type or niche, and `get_entry` returns one full teardown by slug or `dir-NN`.

In Claude Code, connect the MCP with:
```
claude mcp add --transport http scrollscenes-directory https://scrollscenes-directory-mcp.thomas-kanze.workers.dev/mcp
```

## Requirements
- Node.js 18+ and Playwright (`npm i -D playwright`) for all `.mjs` scripts
- ffmpeg for `record.mjs` and `compress-media.sh` (which also needs bash and python3)
- Magnific, if you want generated images or video

## Contents
```
skills/scrollscenes/
├── SKILL.md                      modes, Steps 0-9, gates
├── LICENSE                       MIT
├── references/
│   ├── modes-and-intake.md       step depth and playbook per mode, intake, approvals
│   ├── migrate-to-0.3.0.md       what an older project has to add
│   ├── polish.md                 Polish mode on one page
│   ├── brand-audit.md            reading a brand, or the brand kit when there is none
│   ├── reference-teardowns.md    how to hunt and measure, plus saved teardowns
│   ├── story-framework.md        story core, centerpiece, spine, thread, beats
│   ├── copywriting.md            one idea per scene, voice, one ask, CTA wording
│   ├── newsletters.md            newsletters and content sites: hook, headlines, the take, charts, the sample, the form
│   ├── immersion-levels.md       L1-L5, guardrails, the budget table
│   ├── design-plan.md            three directions, then the plan to review before any code
│   ├── anti-slop.md              generic-design tells and the craft floor
│   ├── asset-pipeline.md         storyboard, sources, compression targets
│   ├── build-recipes.md          stack, phone-first CSS, forms, pinned scenes, drawn scenes, fonts
│   ├── frame-sequence-scrub.md   film that follows the scroll, L4 and L5
│   ├── gsap-scroll-scenes.md     ScrollTrigger for the L4 and L5 scenes CSS cannot carry
│   ├── motion-rules.md           whether and how things move
│   ├── interface-feel.md         hover, press, focus, and targets that stay still
│   ├── animation-patterns.md     product moments worth animating
│   ├── seo-and-ai-agents.md      HTML, metadata, JSON-LD, llms.txt
│   ├── qa-and-polish.md          fix order, look-and-fix loop, polish round, ambition review, uniqueness gate
│   ├── checklists.md             lists to tick off
│   ├── recording.md              scroll videos and before/after clips
│   └── styles.md, style-light-saas.md   pointers to the new style folders
├── styles/
│   ├── index.md                  all styles, how to choose, how to add one
│   └── ss-01-canopy/ ... ss-06-fresco/   STYLE.md and tokens.css
├── scripts/                      each one explains itself with --help
│   ├── brand-audit.mjs           measure a brand, draft brand.md
│   ├── export-design-md.mjs      brand.md or a URL to DESIGN.md
│   ├── teardown.mjs              measure reference sites, and the chosen direction's up close
│   ├── directory-flags.mjs       what not to borrow from a directory of pages
│   ├── plan-check.mjs            find gaps in the plan: confirmed ICP and brand kit, phone first, credit cap, direction, centerpiece
│   ├── copy-check.mjs            six questions, proof, a clear action
│   ├── serve.mjs                 preview a build with gzip
│   ├── compress-media.sh
│   ├── qa.mjs                    runs the checks below, one gate line
│   ├── weight-check.mjs, inp-check.mjs, seo-copy-check.mjs, visual-qa.mjs, craft-lint.mjs, brand-match.mjs, kept-check.mjs, anti-slop-check.mjs
│   ├── content-check.mjs         one ask, no template copy, compact samples, nothing left over: placeholders, AI labels, empty promises. Also reads a data file before it ships
│   ├── ambition-check.mjs        climax against hero, every section on a phone, and the second act
│   ├── lock-check.py, product-check.mjs   generated art: alignment, and the same product everywhere
│   ├── motion-sheet.mjs          dense frames of the scroll, to judge timing
│   ├── cross-browser-check.mjs   smoke pass in WebKit and Firefox
│   ├── eval-matrix.mjs           compare pages for one brief, for testing the skill
│   ├── frames.sh                 frame sequences for a scroll scrub, estimate first
│   ├── record.mjs                scroll videos
│   └── lib/                      shared code, not commands
├── assets/                       templates: intake, brand, brand kit, story, design plan, QA notes, llms.txt
├── recipes/                      17 short cards with code: eight signature moves, three for the second act, one scene per style
└── evals/
    ├── evals.json                four fictional briefs with expected behavior
    └── README.md                 compare runs with scripts/eval-matrix.mjs
```

## License
[MIT](skills/scrollscenes/LICENSE), copyright 2026 Thomas Kanze.
