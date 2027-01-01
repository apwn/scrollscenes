# QA notes: <project>

`qa.mjs` reads the `waive:` lines, the polish round, the ambition verdict, the three scores, the phone verdict and the credits spent, and checks that the fresh review is answered. How to fill this in: references/qa-and-polish.md

## Hero checkpoint (Step 7, before any other section)
- Pictures: qa/hero/hero-sheet.jpg
- What is wrong with it, and what changed:

## Look and fix
| Question | Phone, counts most | Desktop | Evidence |
|---|---|---|---|
| Clear in three seconds | | | |
| Hierarchy: one thing leads in each view | | | |
| Looks like this brand | | | |
| Type and spacing | | | |
| Signature move | | | |
| Phone arrangement, not a squeezed desktop | | (skip) | |

- Two weakest, and the exact change:
- Removed:

## Motion
- Rests, jumps, reload in the middle (motion-desktop.jpg, motion-mobile.jpg):

## Polish round
Every mode. After the checks are green, before any review. One line each: what changed, with values, or "nothing to change" and what you looked at. Then build and run all of `qa.mjs` once more.
- Phone first: <the pictures you looked at, 390-scroll.jpg before 1440-scroll.jpg>
- Easing: <...>
- Type: <...>
- Spacing: <...>
- Crops: <...>
- Copy: <...>
- Small details: <...>

## Fresh review
- Reviewer: <a subagent that did not build the page, or "self, screenshots only">
- Seen before:
- Clean:
- Carried:
- Old page did better:
- Clarity: <PASS or FAIL, 390-top.png: the offer, who it is for and the CTA, as the reviewer said them after 5 seconds>
- Simplicity: <PASS or FAIL, picture: one idea per section? What is extra?>
- Visual enough: <PASS or FAIL, picture: as visual as the chosen direction and level promised? Any text wall?>
- Mobile first: <PASS or FAIL, 390-scroll.jpg: hero yes or no, climax yes or no, second act yes or no, CTA yes or no: a design for the phone, or the desktop stacked?>
- Acted on:

## Ambition review
Screenshots only, next to the teardowns of the chosen references. A page that explains where it should show is a FAIL, even with every check green. `qa.mjs` stops the gate on FAIL, and on a PASS that is narrow, incomplete or contradicted by a measured check. The three questions about climax and phone (L2 to L5) start with YES or NO, the three scores and the phone verdict (every level) with PASS or FAIL, and each names the picture. One NO or FAIL makes the verdict FAIL.
- Reviewer: <a subagent that did not build the page, or "self, screenshots only">
- Godly or Awwwards: <would this be featured there? yes or no, and what decides it>
- Performs or explains: <which scenes perform, which are stacked sections of text or cards>
- Centerpiece: <what it is, seen from the pictures alone. Unmistakable in the first 3 seconds? At the mid-scroll climax?>
- Climax keeps the treatment: <YES or NO, moments-desktop.jpg: is it as rich as the scenes before it, or line art, flat shapes, text on a color?>
- Phone keeps every scene: <YES or NO, sections-phone.jpg: does any section turn into plain text on the way down?>
- Climax beats the hero: <YES or NO, moments-mobile.jpg: hero, climax and conversion side by side, which one would you post?>
- Clarity: <PASS or FAIL, 390-top.png: the offer, who it is for and the CTA, as the reviewer said them after 5 seconds. Compare with intake.md>
- Simplicity: <PASS or FAIL, 390-scroll.jpg: one idea per section, nothing extra? Which section says two things?>
- Visual enough: <PASS or FAIL, sections-phone.jpg: do imagery and motion match the approved frames and the level? Any text wall where a frame had a scene?>
- Mobile first: <PASS or FAIL, 390-scroll.jpg: hero yes or no, climax yes or no, second act yes or no, CTA yes or no: each as designed for 390 px, not a stacked fallback?>
- Verdict: <PASS or FAIL, and the reason in one line. There is no narrow pass>

## Credits and published numbers
- Magnific credits spent: <number, 0 if nothing was generated>
- Numbers printed on the page: <each one, with the qa/ report it comes from: same build, same quiet run as the verdict. Or "none">

## Waivers
One line per warning you keep. A must-pass check cannot be waived.
- One waiver, one finding. A pinned scene that covers text on a phone needs its **full** check name, with the scene and the screen size. "phone" or "text covered" does not reach it.
- Layers that overlap on purpose inside a mock-up or a "before" example need no waiver: mark the container with `data-exhibit` or `data-mockup`. Never mark a real scene.
- waive: <start of the check name> | <why it is right for this page>
