# ScrollScenes

A free Agent Skill that helps coding agents build **landing pages that tell a story as you scroll**. Pages start from your real brand, have one moment worth screenshotting, and still sell, load fast on phones and stay readable for Google and AI search.

Version 0.2.1 · [scrollscenes.com](https://scrollscenes.com) · [@ThomasKanze on X](https://x.com/ThomasKanze) announces new styles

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
5. **One signature move** that only your brand could own.
6. **Checks with numbers.** Scripts measure weight per level, layout shift, contrast, overflow, the visible CTA, the match with your brand, and whether search engines and AI agents can read the copy. One command gives one pass or fail.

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
│   ├── polish.md                 Polish mode on one page
│   ├── brand-audit.md            reading a brand, or defining a new one
│   ├── reference-teardowns.md    how to hunt and measure, plus saved teardowns
│   ├── story-framework.md        story core, spine, thread, beats
│   ├── copywriting.md            one idea per scene, voice, CTA wording
│   ├── immersion-levels.md       L1-L5, guardrails, the budget table
│   ├── design-plan.md            the plan to review before any code
│   ├── anti-slop.md              generic-design tells and the craft floor
│   ├── asset-pipeline.md         storyboard, sources, compression targets
│   ├── build-recipes.md          forms, pinned scenes, drawn scenes, fonts
│   ├── motion-rules.md           whether and how things move
│   ├── animation-patterns.md     product moments worth animating
│   ├── seo-and-ai-agents.md      HTML, metadata, JSON-LD, llms.txt
│   ├── qa-and-polish.md          fix order, look-and-fix loop, conversion, uniqueness gate
│   ├── checklists.md             lists to tick off
│   ├── recording.md              scroll videos and before/after clips
│   └── styles.md, style-light-saas.md   pointers to the new style folders
├── styles/
│   ├── index.md                  all styles, how to choose, how to add one
│   └── ss-01-canopy/ ... ss-06-fresco/   STYLE.md and tokens.css
├── scripts/                      each one explains itself with --help
│   ├── brand-audit.mjs           measure a brand, draft brand.md
│   ├── teardown.mjs              measure reference sites
│   ├── plan-check.mjs            find gaps in the plan files
│   ├── serve.mjs                 preview a build with gzip
│   ├── compress-media.sh
│   ├── qa.mjs                    runs the checks below, one gate line
│   ├── weight-check.mjs, seo-copy-check.mjs, visual-qa.mjs, craft-lint.mjs, brand-match.mjs, kept-check.mjs, anti-slop-check.mjs
│   ├── lock-check.py, product-check.mjs   generated art: alignment, and the same product everywhere
│   ├── motion-sheet.mjs          dense frames of the scroll, to judge timing
│   ├── record.mjs                scroll videos
│   └── lib/                      shared code, not commands
├── assets/                       templates: intake, brand, story, design plan, QA notes, llms.txt
└── evals/evals.json              four fictional briefs with expected behavior
```

## License
[MIT](skills/scrollscenes/LICENSE), copyright 2026 Thomas Kanze.
