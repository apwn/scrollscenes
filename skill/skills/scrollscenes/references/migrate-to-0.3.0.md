# Moving an older project to 0.3.0

For projects with plan files from 0.2.1 or from a 0.3.0 draft. The checks are stricter now, so a plan that used to pass can fail. That is expected: fix the plan, the checks stay on.

**Only maintaining a finished page?** Small changes are Polish mode. It has no ICP stop, no brand kit and no directions.

## The line every Upgrade and Overhaul needs
`plan-check.mjs` stops when `brand.md` has no brand status. Add one line near the top, under `- Source:`

| Write this | When | Then |
|---|---|---|
| `- Brand status: existing with a logo: <file or address>` | The brand has a logo | Nothing more to do. The logo is reused |
| `- Brand status: existing without a logo` | Real fonts and colors, but no logo | `brand-kit.md`, confirmed by the user |
| `- Brand status: new` | There was no brand | `brand-kit.md`, confirmed by the user |

Write what is true, not what passes. How to make the kit: [brand-audit.md](brand-audit.md), "When there is no brand, or no logo".

## What else can fail

| Check | What is new | What to do |
|---|---|---|
| `plan-check.mjs` | The user confirms the reader, the offer, the contents and the objections | Add `Offer` and `What it contains` to `intake.md`, show all four, and write down the date and the user's words: [modes-and-intake.md](modes-and-intake.md), "The ICP stop" |
| `plan-check.mjs` | A Magnific credit cap | `- Magnific credit cap: 0, do not generate`, or the number the user gives you |
| `plan-check.mjs`, L2 to L5 | A centerpiece with 3 to 5 transformations | Name it in `story.md` and `design-plan.md` |
| `plan-check.mjs` | Three directions, one of them L2, and the user's choice | Needed in Overhaul and New. A warning in Upgrade: for a small one, say so in that line |
| `plan-check.mjs` | Phone first | Label a wireframe `PHONE 390` and put it first. Desktop first needs the share of desktop visits |
| `qa.mjs`, every mode | A polish round before any review, and a full run after it | Fill in "Polish round" in `qa-notes.md`, build, run again. Until then it warns, or **fails** if a review is already written down. Do the round on the page as it is now. The first time, two full runs are needed: [qa-and-polish.md](qa-and-polish.md), "Polish round" |
| `qa.mjs` | Every review scores clarity, simplicity, visual enough and mobile first | Have the page reviewed again and write PASS or FAIL with the picture: [qa-and-polish.md](qa-and-polish.md), "The three scores of every review" |
| `qa.mjs`, L2 to L5, not in Polish | The ambition review and its measured checks | Same file, "The ambition review". It can fail a page that passed in 0.2.1 |

**Never fill in a confirmation after the fact.** An old approval of the story does not cover the ICP or the brand kit. Show the lines to the user now and ask.
