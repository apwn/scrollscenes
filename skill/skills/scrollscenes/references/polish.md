# Polish mode on one page

For one hero, section or set of small interactions. Read this file, [motion-rules.md](motion-rules.md) and the "Three tiers", "Look and fix", "Polish round", "The three scores of every review" and "Fresh review" parts of [qa-and-polish.md](qa-and-polish.md). Skip the other references unless something here points to them.

## 1. Fix the scope (Step 0)
- Keep an untouched copy of the page in `before/`, outside `scrollscenes/`, so you can compare folders at any time.
- `scrollscenes/intake.md`, five lines: Mode, Goal, Action, Scope, Must stay. Name files or selectors in Scope.
- Baseline: `node <skill>/scripts/qa.mjs before --level <L> --cta "<button>" --copy none --only weight,seo,visual --out scrollscenes/baseline`

## 2. Read the page (Step 2)
`node <skill>/scripts/brand-audit.mjs before --out scrollscenes`. Correct the CSS block at the end. Leave voice, facts and logo rules open if the scope does not touch them. A darker or lighter shade of a brand color for hover and press is fine. A new color is not.

## 3. Plan (Step 5)
`scrollscenes/design-plan.md` with three lines (Mode, Level, Signature move) and this table. Color, type and wireframes are not needed. Example of the lines:
```
- Mode: Polish
- Level: L2, stays as it is
- Signature move: Only <brand> could do this, because <true fact>. <What happens>
```
 List **every** motion and state that exists in the scope before you add one:

| What | Now | Keep, fix or remove | New value and reason |
|---|---|---|---|
| Hero entrance | 1.6 s, fades up, hides the headline | Remove | The headline must show at once |
| Button hover | `transition: all`, also on touch | Fix | background 150 ms, fine pointers only, plus a pressed state |

Do the same for the look of the scope. The page's own system wins, so the new value is one the page already uses:

| What | Now | Keep, fix or remove | New value and reason |
|---|---|---|---|
| Fonts | Two families, body falls back to Arial in buttons | Fix | `font: inherit`. No new font |
| Type sizes | Seven sizes between 14 and 20 px | Fix | The page's own 16 and 18 |
| Spacing | 23, 37 and 45 px inside one card | Fix | 24 and 48, already used by its neighbours |
| Radii | 12 px input inside a 10 px card with 8 px padding | Fix | 2 px inside |

The numbers come from `craft-lint.mjs before --brand scrollscenes/brand.md`. Correct only what is inside the scope, and list the rest under "Seen outside the scope".

Removing is often the best improvement. The signature move is small here: one thing in the hero that only this product could do. If the look changes a lot, sketch one frame first. Then run `plan-check.mjs scrollscenes`.

## 4. Build (Step 7)
- Simple reveals use CSS `view()` as in [motion-rules.md](motion-rules.md), unless the page already has its own reveal: then fix or reuse that one.
- Get the change right at 390 px first, then on the desktop. New CSS has the phone as its base and `min-width` for more, unless the page's stylesheet works the other way round: then follow the page.
- Use the page's class names, variables, units and file structure. No new library, no new font.
- Do not change words, metadata, structured data or sections outside the scope, even if they are wrong. Write them down instead.
- A short label for a new control is allowed if it is inside the scope. Report it as a text change. Reusing words that are already there is better.
- Class names in the HTML outside the scope stay, even if your change leaves them without a job. Report them.
- Every control in the scope gets hover, press, focus and disabled states, as in [interface-feel.md](interface-feel.md).
- An entrance on something the visitor can also control must be interruptible: `transition` with `@starting-style`, not keyframes.

## 5. Check (Step 8)
If the hero is in scope, run the hero checkpoint first: `node <skill>/scripts/visual-qa.mjs dist --hero --cta "<button>" --out qa/hero`, then look at `hero-sheet.jpg`.

`node <skill>/scripts/qa.mjs dist --mode polish --before before --level <L> --cta "<button>"`. While fixing, repeat only `--only visual`.
- Must-pass faults that the old page has too are warnings, and old warnings are notes. New ones count in full, and craft-lint names each value that is new.
- It lists changed files and changed text. Each one must be inside the scope.
- Links, form fields, headings and tracking must all still be there. If the scope removes one, write why in `scrollscenes/kept.md` (format in [modes-and-intake.md](modes-and-intake.md)).
- At most 100 KB more on the mobile first load.
- **Operate what you changed** by hand or with a short Playwright script: mouse, touch, keyboard, twice quickly, reduced motion, no JavaScript. Take a picture of every state. The checks only see the first one.
- Look at the images and do one look-and-fix round on the changed part.
- **Polish round, here too,** before the fresh review: easing, type, spacing, crops, copy and small details of the changed part, on the phone first. Copy only if words are in the scope. An area that is outside the scope gets "nothing to change, outside the scope". Write one line for each under "Polish round" in `qa-notes.md`, then run the command above once more in full.
- Fresh review, two questions, on the before/after pictures only: is anything in the changed part without a job, and what did the old version do better? Then the three scores of every review, for the changed part, each PASS or FAIL with the picture named, the phone looked at first: **Clarity** (after 5 seconds a first-time visitor can say the offer, who it is for and the CTA; if the hero is not in scope, what this part is for), **Simplicity** (one idea per section, nothing extra), **Visual enough** (as visual as the level promises, no text wall). Last the phone verdict, **Mobile first**: the changed part works as designed at 390 px, with a picture of the phone. Write the answers under "Fresh review" in `scrollscenes/qa-notes.md`. `qa.mjs` fails on a line that is FAIL, missing or without a picture. At most 2 review rounds: after the second, show the user the better version and the open issues.
- Uniqueness, one question: does the changed part feel made for this brand, and does it still belong to the page around it?

## 6. Hand over
Changed files, the keep/fix/remove table, before/after images, the gate line, and a list titled **"Seen outside the scope, not changed"**.
