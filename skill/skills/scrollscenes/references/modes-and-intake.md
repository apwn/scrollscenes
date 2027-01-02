# Modes and intake (Step 0)

## Pick the mode

| Mode | The user says something like | May change | Must stay |
|---|---|---|---|
| **Polish** | "Make this hero better", "add some life to this section" | The named hero, section or interactions | Everything else: code structure, brand, copy outside the scope, behavior |
| **Upgrade** | "Redesign our landing page", "make our key pages stronger" | Layout, story order, motion and copy on the key pages | The brand as it is: colors, fonts, logo, voice; URLs and working forms |
| **Overhaul** | "We need a new site", "this feels dated" | Story, design, structure; the visual system may evolve | The brand's core: name, logo, mascot, main color, voice, true product facts |
| **New** | "I have an idea", "there is no site yet" | Everything, including the brand | Facts the user gave you |

If two modes fit, choose the smaller one and say what the larger one would add. Never widen the scope silently.

**The project already has a `scrollscenes/` folder from an older version?** Read [migrate-to-0.3.0.md](migrate-to-0.3.0.md) before you run the checks.

## When another design skill fits better
Many good skills give an agent design **rules**: taste, components, a `DESIGN.md` to follow. [@launch_llama's collection](https://x.com/launch_llama/status/2129335205215510772) shows how wide that field is. ScrollScenes does a narrower job: one page that tells a story as it scrolls, starts from the brand the user already has, and is measured against weight and speed limits.

- A dashboard, an app screen or a component library: say that a rule skill fits better.
- Both are installed: the brand sheet decides the look, the rule skill may guide components, and ScrollScenes decides story, scroll and budgets. Export `DESIGN.md` ([brand-audit.md](brand-audit.md)) so that all of them read the same tokens.

## Depth matrix

**Full** = do all of it. **Light** = do the version described. **Skip** = leave it out and say so.

| Step | Polish | Upgrade | Overhaul | New |
|---|---|---|---|---|
| 0 Intake | Light: scope, action, baseline checks | Full | Full | Full, without a URL |
| 1 ICP and job, then the ICP stop | Skip, or two lines if the copy changes. No stop | Full | Full | Full |
| 2 Brand audit. No brand or no logo: brand kit, then the brand-kit stop | Light: tokens used by the scope and its neighbors. No stop | Full | Full, and mark each item "core" or "may evolve" | The brand kit instead of an audit. A brand that exists without a site is reused |
| 3 Reference hunt | Skip, or 1 to 3 | Light: 4 to 6 | Full: 8 to 12 | Full: 8 to 12 |
| 4 Story and copy | Light: one beat, one idea, revised lines only | Full | Full rewrite | Full |
| 5a Three directions | Skip | Full for a major Upgrade (new hero, new story or new look). Otherwise say "small Upgrade" in the plan | Full | Full |
| 5b Level, style, signature move, design plan | Keep the page's level; one small signature move; short plan with the motion review | Full | Full | Full |
| 6 Storyboard | Skip, or one frame if the look changes | Light: hero, screenshot moment, signature move | Full: every key scene | Full: every key scene |
| 7 Build | Inside the existing code | In the existing stack where possible | Full | Full |
| 8 QA, polish round, review, uniqueness | Full checks; compare with the baseline; polish round on the scope | Full | Full | Full |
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
1. Find one physical thing or true habit in the product's world and build brand, thread and signature move from it. The brand comes first: three font pairings, three logos and a palette, confirmed by the user ([the brand-kit stop](#the-brand-kit-stop)).
2. There is no proof yet. Show how the product works, and never fill the gap with invented logos, quotes or numbers.
3. **Deliver:** all artifacts, `brand.md` as the first brand guide, the built page, the QA report.

## Intake questions

Read the site and the repository first, and answer what you can yourself. Then ask for the rest in **one** message, with your suggested answers:

1. **URL or repository**, if a site exists.
2. **Goal:** what should be better after this, and how will the user know?
3. **The ONE conversion action**, in the exact words of the button.
4. **Scope:** which pages or sections, and what must not change.
5. **Mode:** your recommendation and the reason.
6. **Material:** logo files, fonts, photos, footage, mascot, reviews, numbers that may be shown. Is there a logo at all?
7. **References** the user likes, and what they like about each.
8. **Limits:** deadline, stack, languages, legal text.
9. **Magnific credit cap:** a number, or `0 / do not generate`. See below.

If the user names several actions, ask which one matters most. The others become quiet links.

## The credit cap
Images decide how good the page can get, and they cost money. So the number is fixed before anything is generated:
```
- Magnific credit cap: 700
- Magnific credit cap: 0, do not generate
```
- Offer the choice with prices. `imagen-nano-banana-3` at 2K is about **65 credits per image** (measured 30 Dec 2026, check the current cost first).

  | Round | Images | Credits |
  |---|---|---|
  | Full: 3 directions x 3 portrait frames (hero, climax, conversion) | 9 | about 585 |
  | Tight: 3 directions x 1 portrait hero frame | 3 | about 195 |
  | Desktop versions of the winner's frames | 1 to 3 | about 65 to 195 |
  | The page itself, after the choice | 5 to 9 | about 325 to 585 |

- A full-screen plate is usually two pictures, portrait and wide. Count both.
- The cap covers the whole project, directions included. Reaching it means stop and ask, not "one more".
- With `0`, make the frames from the brand's own photos, licensed stock the user approved, or HTML collages. There are still three directions.
- Nobody can answer? The cap is 0. An agent never sets its own budget.
- **Plan before the first image:** how many, what each costs, and about 65 kept unspent for fixes, unless the user decides otherwise. Three concept frames (3 x 65 = 195) count too. Write it under the cap: `- Magnific credits planned: 520, 8 images x 65` and `- Magnific credit reserve: 65`.
- Log each generation with the running total in `qa-notes.md`, "Credit log", and the sum in `- Magnific credits spent: 455`.
- `plan-check.mjs` fails without a cap, and when plan and reserve are above it. `qa.mjs` **fails** when more was spent than the cap, or anything without one. It warns when less than one image is left and no review has passed yet.

## Design order: phone first
**The phone is the design, the desktop is its adaptation,** in every mode: concept frames, storyboard, wireframes, base CSS, hero checkpoint and review all start at 390 px. `intake.md` says so in one line: `- Design order: phone first`.

**Desktop first is the exception.** It needs data that shows mostly desktop traffic, as for some dev tools, and the reason in the same line:
```
- Design order: desktop first, because 78% of visits to the docs are on a desktop (Plausible, Nov 2026)
```
- The number comes from the site's own analytics. No site yet? Use a comparable page and name it. "Developers sit at desks" is a guess, not data.
- Decide it in Step 1 and show it with the ICP lines, so the user confirms it.
- `plan-check.mjs` fails without "because", without a share, or with a share of 50% or less. It cannot tell if the number is true.
- It changes the order of work, not the bar. The phone still gets its own frames and must pass its own verdict in the review.
- In Polish mode the existing page decides. Work inside its CSS, and judge the scope on the phone first.

## Baseline (when a page exists)
Before changing anything, keep an untouched copy of the old page (or its URL) in `before/` at the project root, and run:
```bash
node <skill>/scripts/brand-audit.mjs <url or file.html> --out scrollscenes
node <skill>/scripts/qa.mjs <url or folder> --level <L1-L5> --cta "<current button>" --out scrollscenes/baseline --copy none --only weight,seo,visual
```
The brand audit is Step 2, so in Upgrade and Overhaul run that line only after the ICP stop. You need both for Step 8 and for the before/after video. FAILs here are expected: they are part of the reason for the project.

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
Write `scrollscenes/intake.md` from [intake-template.md](../assets/intake-template.md): mode, goal, the ONE action, scope, what must stay, material, limits, design order, credit cap. Step 1 adds who it is for, what they feel, their doubts, why now, the offer, what it contains, and the user's confirmation.

**Gate:** do not start Step 1 until the mode, the one action and the credit cap are fixed.

## The ICP stop
Between Step 1 and Step 2, in Upgrade, Overhaul and New. Everything after it is built for one reader and one offer. On a newsletter project the first concepts were drawn for the wrong reader, because brand and concept work began before anyone had confirmed who reads it and what is in an issue.

1. **Look it up first.** Open the product: read two or three real issues, the pricing page, the menu, the app. Mark what you could not see as a guess.
2. **Show four things in one message**, short enough to check in a minute:
   ```
   Who it is for:    people who work remotely and move every few months
   What they feel:   behind on visa rules, tired of ten open tabs
   The job:          know in five minutes what changed this week
   The offer:        one free email, every Tuesday
   What it contains: 1 visa changes, 2 one city in numbers, 3 three jobs, 4 a reader's question
   Top objections:   another newsletter / is it only for developers? / who checks the facts?
   Guesses:          the second objection. I found no source for it
   Design order:     only if it is desktop first: the share of desktop visits and its source
   ```
3. **Ask one question, then end your turn:** "Is this the right reader, offer and content? Say yes, or correct a line." Do not go on with "in the meantime". No brand audit, reference hunt, concept, name, color or generated picture.
4. **Continue only on the user's explicit yes.** These are not a yes: your own guess, silence, "looks fine" from you, a subagent or a reviewer, an answer to another question, or the brief itself. If the brief already names the reader, show it back and ask all the same.
5. **A correction is not a yes either.** Change the lines, show them again, ask again. A yes with a correction in it ("yes, but it is weekly") counts once the line is changed.
6. **Write it down** in `intake.md`: `- ICP confirmed by the user: 31 Dec 2026, "yes, that is our reader"`. `plan-check.mjs` fails without a date and quoted words. It cannot tell who said them: that part is on you.

**"Work without check-ins" does not skip this stop**, and nothing here is ever self-approved. If nobody can answer, finish `intake.md`, say that you are waiting for the confirmation, and stop. If the reader, the offer or the contents change later, ask again.

## The brand-kit stop
Between Step 2 and Step 3, in Upgrade, Overhaul and New, **when there is no brand or the brand has no logo**. A brand with a logo is measured and reused, and has no stop here.

Show the three font specimens, the three logos at favicon, header and social-card size on light and dark, and the palette with its contrast. Ask "Which fonts and which logo, and is the palette right?" and end your turn. The rules are those of the ICP stop: only the user's explicit choice counts, a changed option is shown again, "work without check-ins" does not skip it, and nothing is self-approved. The yes to the ICP does not cover it. Record it in `brand-kit.md`. How to make the kit: [brand-audit.md](brand-audit.md), "When there is no brand, or no logo".

## When feedback changes the direction
Feedback in the middle of the build ("make it darker", "drop the hotel story", "more like this site") is often a new brief. Code that follows it while the files say something else is how a page ends up with two ideas. Before you touch code:
1. **Sort it.** A fix inside the direction (a size, a word, a bug)? Just do it. A change of audience, action, story, centerpiece, ground color, type or level? Go on.
2. **Compare it** with `intake.md` and `brand.md`, line by line. Name each conflict to the user in one sentence with your suggestion: "You asked for a dark page. The brand sheet says light ground. I would keep the brand and make only the climax dark."
3. **Change the files first:** `intake.md` and `brand.md`, then `story.md` and `design-plan.md` if they follow from it. Add a dated line under "Feedback during the build".
4. **Run `plan-check.mjs` again.** If the centerpiece or the world changed, make a new hero frame and have it approved. That is still cheaper than code.
5. Then build, and delete what belonged to the old direction.

## Approval points

| After | Polish | Upgrade | Overhaul | New |
|---|---|---|---|---|
| **Step 1: reader, offer, contents, objections** | - | **Yes, always** | **Yes, always** | **Yes, always** |
| **Step 2, no brand or no logo: fonts, logo, palette** | - | **Yes, always** | **Yes, always** | **Yes, always** |
| Step 2: brand sheet | - | - | Yes, for "may evolve" items | Yes |
| Step 4: story and copy | Changed lines only | Yes | Yes | Yes |
| Step 5: one of three directions | - | Yes, for a major Upgrade | Yes | Yes |
| Step 6: storyboard | If one was made | Yes | Yes | Yes |
| Step 9: publish or deploy | Yes | Yes | Yes | Yes |

If the user told you to work without check-ins, or nobody can answer, review each artifact yourself against its checklist, write "self-approved" and your assumptions in the file, and continue. The gates still apply: only the person who approves changes. This never covers the ICP stop after Step 1, the brand-kit stop in Step 2, publishing, deploying, spending money, going over the credit cap or contacting anyone.

## When the brand's own colors fail contrast
Upgrade keeps the brand, but not a contrast failure. If the brand's button has light text on a light brand color, keep the brand fill and switch the label to the brand's darkest color. If the logo color fails on its ground, put it on a brand ground where it passes, or keep the logo as a logotype (WCAG exempts logotypes). Write each change in `brand.md` as a contrast fix, not a rebrand. The same goes for a brand color that changes role (a header ground, a large fill): name it in the plan.
