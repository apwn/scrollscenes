# Modes and intake (Step 0)

## Pick the mode

| Mode | The user says something like | May change | Must stay |
|---|---|---|---|
| **Polish** | "Make this hero better", "add some life to this section" | The named hero, section or interactions | Everything else: code structure, brand, copy outside the scope, behavior |
| **Upgrade** | "Redesign our landing page", "make our key pages stronger" | Layout, story order, motion and copy on the key pages | The brand as it is: colors, fonts, logo, voice; URLs and working forms |
| **Overhaul** | "We need a new site", "this feels dated" | Story, design, structure; the visual system may evolve | The brand's core: name, logo, mascot, main color, voice, true product facts |
| **New** | "I have an idea", "there is no site yet" | Everything, including the brand | Facts the user gave you |

If two modes fit, choose the smaller one and say what the larger one would add. Never widen the scope silently.

## Depth matrix

**Full** = do all of it. **Light** = do the version described. **Skip** = leave it out and say so.

| Step | Polish | Upgrade | Overhaul | New |
|---|---|---|---|---|
| 0 Intake | Light: scope, action, baseline checks | Full | Full | Full, without a URL |
| 1 ICP and job | Skip, or two lines if the copy changes | Full | Full | Full |
| 2 Brand audit | Light: tokens used by the scope and its neighbors | Full | Full, and mark each item "core" or "may evolve" | Define the brand instead of auditing one |
| 3 Reference hunt | Skip, or 1 to 3 | Light: 4 to 6 | Full: 8 to 12 | Full: 8 to 12 |
| 4 Story and copy | Light: one beat, one idea, revised lines only | Full | Full rewrite | Full |
| 5 Level, style, signature move, design plan | Keep the page's level; one small signature move; short plan with the motion review | Full | Full | Full |
| 6 Storyboard | Skip, or one frame if the look changes | Light: hero, screenshot moment, signature move | Full: every key scene | Full: every key scene |
| 7 Build | Inside the existing code | In the existing stack where possible | Full | Full |
| 8 QA, polish, uniqueness | Full checks; compare with the baseline | Full | Full | Full |
| 9 Record and ship | Light: before/after of the scope | Full | Full | Full, without a "before" |

Every reference you use gets a teardown, in every mode. Step 8 is never skipped.

## Playbooks

### Polish
Follow [polish.md](polish.md). It replaces the other references for small jobs.

### Upgrade
1. The audit decides colors, fonts, logo and voice. You decide layout, order, motion and words.
2. Keep facts, URLs, form fields and tracking. Write what happened to everything that is not on the new page in `scrollscenes/kept.md` (see [The kept list](#the-kept-list)).
3. **Deliver:** all artifacts, the built pages, before/after, the QA report.

### Overhaul
1. Split `brand.md` into **core** and **may evolve** before designing, and get the split approved.
2. Start the story from zero, not from the old section order. Keep every fact a customer needs, such as address, prices and opening times. The kept list applies here too: a new story still owes an answer for each old link, field and heading.
3. A regular customer should recognize the brand within a second. Compare with the old page to be sure.
4. **Deliver:** as for Upgrade, plus the core/evolve split and a redirect list for changed URLs.

### New
1. Find one physical thing or true habit in the product's world and build brand, thread and signature move from it.
2. There is no proof yet. Show how the product works, and never fill the gap with invented logos, quotes or numbers.
3. **Deliver:** all artifacts, `brand.md` as the first brand guide, the built page, the QA report.

## Intake questions

Read the site and the repository first, and answer what you can yourself. Then ask for the rest in **one** message, with your suggested answers:

1. **URL or repository**, if a site exists.
2. **Goal:** what should be better after this, and how will the user know?
3. **The ONE conversion action**, in the exact words of the button.
4. **Scope:** which pages or sections, and what must not change.
5. **Mode:** your recommendation and the reason.
6. **Material:** photos, footage, mascot, reviews, numbers that may be shown.
7. **References** the user likes, and what they like about each.
8. **Limits:** deadline, stack, languages, legal text, spending on generated visuals.

If the user names several actions, ask which one matters most. The others become quiet links.

## Baseline (when a page exists)
Before changing anything, keep an untouched copy of the old page (or its URL) in `before/` at the project root, and run:
```bash
node <skill>/scripts/brand-audit.mjs <url or file.html> --out scrollscenes
node <skill>/scripts/qa.mjs <url or folder> --level <L1-L5> --cta "<current button>" --out scrollscenes/baseline --copy none --only weight,seo,visual
```
You need both for Step 8 and for the before/after video. FAILs here are expected: they are part of the reason for the project.

## The kept list
A redesign loses things quietly: the imprint link, a hidden form field, the analytics tag. `kept-check.mjs` compares the old page with the build and lists the links, form fields, form actions, headings and tracking that are gone. `qa.mjs` runs it whenever the old page is known. It **fails** when one is gone without a written reason.

Start `scrollscenes/kept.md` while planning (Step 4), not when the check fails:
```
| Item on the old page | What happened | Why |
|---|---|---|
| "What you get" | reworded | The three cards became one sentence in the letter |
| /press | cut | The page has been empty since 2023, the owner agreed |
| G-ABCD123456 | replaced | The owner moves to Plausible |
```
- One line per item, in its exact words: the heading, address, field name or tracking id.
- Then one of: cut, merged, moved, replaced, reworded, renamed, split. Then the reason, in more than a word.
- "Kept" is not a reason for something that is missing. Put it back or say what happened.
- Links to policies, form fields, and tracking belong to the owner. Cut them only if the owner agreed, and say so in the line.
- In Polish mode nothing outside the scope should be on this list.

```bash
node <skill>/scripts/kept-check.mjs dist --before before
```

## Record it
Write `scrollscenes/intake.md` from [intake-template.md](../assets/intake-template.md): mode, goal, the ONE action, scope, what must stay, material, limits. Step 1 adds who it is for, their doubts and why now.

**Gate:** do not start Step 1 until the mode and the one action are fixed.

## Approval points

| After | Polish | Upgrade | Overhaul | New |
|---|---|---|---|---|
| Step 2: brand sheet | - | - | Yes, for "may evolve" items | Yes |
| Step 4: story and copy | Changed lines only | Yes | Yes | Yes |
| Step 6: storyboard | If one was made | Yes | Yes | Yes |
| Step 9: publish or deploy | Yes | Yes | Yes | Yes |

If the user told you to work without check-ins, or nobody can answer, review each artifact yourself against its checklist, write "self-approved" and your assumptions in the file, and continue. The gates still apply: only the person who approves changes. This never covers publishing, deploying, spending money or contacting anyone.

## When the brand's own colors fail contrast
Upgrade keeps the brand, but not a contrast failure. If the brand's button has light text on a light brand color, keep the brand fill and switch the label to the brand's darkest color. If the logo color fails on its ground, put it on a brand ground where it passes, or keep the logo as a logotype (WCAG exempts logotypes). Write each change in `brand.md` as a contrast fix, not a rebrand. The same goes for a brand color that changes role (a header ground, a large fill): name it in the plan.
