# Design plan (end of Step 5)

The design plan turns story, level and style into decisions someone can check **before** code exists. Changing a plan takes minutes. Changing a finished page takes hours, and most generic pages were already generic in the plan.

Fill in [design-plan-template.md](../assets/design-plan-template.md) as `scrollscenes/design-plan.md`. In Polish mode only the lines Mode, Level, Style, Signature move and the motion table are needed.

## What it holds
1. **Color:** four to six named values with a job each. Name them after the brand's world, not "primary" and "secondary". With an existing brand they come from `brand.md`. Mixed tints for drawings and darker shades for hover are fine: list them on one line that starts with "Tints".
2. **Type:** a display role and a text role, with sizes on both screens. A third role only if it has a real job. Name h1, h2, body, section padding and radii as values. No brand value? Take them from the defaults below.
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

## Type, spacing and shape defaults
**Only for what the brand does not decide.** Take the brand's own sizes, spacing and radii first (`brand.md`), fill the gaps from here, and change a default when the story needs it. They come from 20 measured reference pages. The per-style values are in the "Craft defaults" part of each `STYLE.md`.

### Type scale per level
Every clamp grows evenly from 390 to 1440 px wide.

| Level | h1 | Desktop / phone | h2 | Desktop / phone | h1 line height | h1 tracking |
|---|---|---|---|---|---|---|
| L1 | `clamp(2rem, 1.5357rem + 1.905vw, 3.25rem)` | 52 / 32 | `clamp(1.375rem, 1.05rem + 1.333vw, 2.25rem)` | 36 / 22 | 1.05 | -0.02em |
| L2 | `clamp(2.25rem, 1.4143rem + 3.429vw, 4.5rem)` | 72 / 36 | `clamp(1.75rem, 1.1929rem + 2.286vw, 3.25rem)` | 52 / 28 | 1.00 | -0.04em |
| L3 | `clamp(2rem, 1.6286rem + 1.524vw, 3rem)` | 48 / 32 | `clamp(1.625rem, 1.3rem + 1.333vw, 2.5rem)` | 40 / 26 | 1.05 | -0.02em |
| L4 poster | `clamp(2.75rem, 1.1714rem + 6.476vw, 7rem)` | 112 / 44 | `clamp(2rem, 1.2571rem + 3.048vw, 4rem)` | 64 / 32 | 0.95 | -0.02em |
| L4 quiet | `clamp(2.125rem, 1.6143rem + 2.095vw, 3.5rem)` | 56 / 34 | as L3 | 40 / 26 | 1.05 | 0, or +0.1 to +0.2em in capitals |
| L5 poster | `clamp(2.625rem, 1.3714rem + 5.143vw, 6rem)` | 96 / 42 | `clamp(2rem, 1.2571rem + 3.048vw, 4rem)` | 64 / 32 | 0.95 | -0.03em |
| L5 quiet | `clamp(1.75rem, 1.4714rem + 1.143vw, 2.5rem)` | 40 / 28 | `clamp(1.5rem, 1.3143rem + 0.762vw, 2rem)` | 32 / 24 | 1.10 | 0 to +0.02em |

- Body on every level: `clamp(1rem, 0.9536rem + 0.19vw, 1.125rem)`, 16 px on a phone and 18 on desktop, line height 1.5 to 1.65, 45 to 75 characters wide. Aim for 60 to 68 in long text.
- Poster or quiet at L4 and L5: poster when the name or claim is the picture, quiet when the images carry the page.
- The larger the type, the tighter the tracking, but never tighter than -0.07em. Two letters that touch are a fault. Small type in capitals goes the other way.
- Display line height never goes below 0.90, or 1.0 in capitals.
- Headings use `text-wrap: balance`, about 20ch wide for an h1 and 30ch for an h2.
- **Never a bare `vw` in the middle of a clamp**, such as `clamp(64px, 10vw, 144px)`. At 390 px it sits on its floor, starts to grow late and stops where your own screen is. It also ignores the reader's text size. Use a `rem` part plus a `vw` part, and check the result at 390, 768 and 1440. The SS-06 h1 is the one exception, checked at both ends.

### Spacing
One scale: **4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160 px**. Small gaps stay fixed. Only section padding and large gaps are fluid.

| Level | Section padding, top and bottom | Desktop / phone |
|---|---|---|
| L1 | `clamp(4rem, 2.5143rem + 6.095vw, 8rem)` | 128 / 64 |
| L2 | `clamp(4rem, 2.1429rem + 7.619vw, 9rem)` | 144 / 64 |
| L3 | `clamp(3.5rem, 2.2rem + 5.333vw, 7rem)` | 112 / 56 |
| L4, L5 | `clamp(5rem, 3.1429rem + 7.619vw, 10rem)` | 160 / 80 |

- A heading to its text: 16 to 24 px. Text to the next heading: 48 px or more. Between paragraphs: one line of body text.
- Page gutter 20 px on a phone, 32 to 48 on desktop. Content 1120 to 1280 px wide on product pages. Long text is limited by its measure, not by the container.
- Set the gaps on the parent, not a margin on every child.

### Radii
One system per page. Pills do not count.

| Style | Cards | Controls |
|---|---|---|
| SS-01 | 0 to 4 px | 2 to 4 px |
| SS-02 | 12 to 16 px | 12 px or a pill |
| SS-03 | 4 to 8 px | 4 to 8 px |
| SS-04 | 8 to 16 px | 8 to 12 px |
| SS-05 | 12 to 24 px | 10 px or a pill |
| SS-06 | 0 | 8 px |

An inner radius is the outer radius minus the padding, at least 2 px.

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
