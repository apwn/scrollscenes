# Design plan (end of Step 5)

The design plan turns story, level and style into decisions someone can check **before** code exists. Changing a plan takes minutes. Changing a finished page takes hours, and most generic pages were already generic in the plan.

Fill in [design-plan-template.md](../assets/design-plan-template.md) as `scrollscenes/design-plan.md`. In Polish mode only the lines Mode, Level, Style, Signature move and the motion table are needed.

## What it holds
1. **Color:** four to six named values with a job each. Name them after the brand's world, not "primary" and "secondary". With an existing brand they come from `brand.md`. Mixed tints for drawings and darker shades for hover are fine: list them on one line that starts with "Tints".
2. **Type:** a display role and a text role, with sizes on both screens. A third role only if it has a real job.
3. **Wireframes:** a small ASCII sketch for the hero, the screenshot moment, the signature move and the ending. Mark the headline, the CTA and what moves.
4. **Signature move:** "Only <brand> could do this, because <true fact>", then what happens, where, and how it is triggered.
5. **Quiet parts:** what stays plain.
6. **Motion table:** each moving thing with a reason. No reason, no motion. See [motion-rules.md](motion-rules.md).
7. **Assets and weight:** every image, font and video with its size, added up against the level's cap in [immersion-levels.md](immersion-levels.md).

A sketch can be this small:
```
PHONE 390                      DESKTOP 1440
+--------------------+         +------------------------------------------+
| wordmark     [CTA] |         | wordmark                          [CTA]  |
| H1 three lines     |         | H1 two lines        | ledger, full height|
| subline            |         | subline  [CTA]      | today's line draws |
| ledger, cropped    |         |                     | itself, 1.2 s once |
| [CTA, sticky]      |         +------------------------------------------+
+--------------------+
```

## Be bold in one place
Give the signature move the size, the contrast and the motion. Let everything else support it. Then do a subtraction pass on the plan: for each scene, name one thing to remove. If the scene still works without it, remove it.

## Review it before you build
Answer in the file, in full sentences:
1. **Would I produce this plan for any similar brief?** Go through color, type, layout and signature move one at a time. Change every part that gets a "yes", and write down what you changed.
2. **Which patterns from [anti-slop.md](anti-slop.md) are in it?** Keep one only if the brand already uses it or the content needs it.
3. **Could a competitor use it by swapping the name and colors?** If so, go back to a truer fact about the brand.

An honest first answer is often "yes, the layout". A review that changes nothing was probably not a review.

## Check it
```bash
node <skill>/scripts/plan-check.mjs scrollscenes
```
It reads intake, brand, story, copy and design plan, and names each missing or unfilled part. It cannot tell a good story from a weak one: that is the review above.

The three questions here are about the plan. The uniqueness gate in [qa-and-polish.md](qa-and-polish.md) asks them again about the finished page.

**Gate:** plan-check has no FAIL, and the review is answered in writing.
