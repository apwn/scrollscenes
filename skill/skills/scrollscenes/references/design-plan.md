# Design plan (end of Step 5)

The design plan turns story, level and style into decisions someone can check **before** code exists. Changing a plan takes minutes. Changing a finished page takes hours, and most generic pages were already generic in the plan.

Fill in [design-plan-template.md](../assets/design-plan-template.md) as `scrollscenes/design-plan.md`. In Polish mode only the lines Mode, Level, Style, Signature move and the motion table are needed.

## First: three directions, then one
**Overhaul, New and every major Upgrade: no page code, and no finished plan, before the user has chosen one of three.** One proposal gets polite approval. Three get an honest answer.

1. **Write three different worlds**, one line of story each, each with its own centerpiece. They differ in place, light, material and ground, not only in color. If two could share a hero picture, they are one direction.

   | | Weak: one idea three times | Strong: three worlds |
   |---|---|---|
   | A | Dark hero, blue accent | The night train: the page is a window, the country changes outside |
   | B | Light hero, blue accent | The paper wall: torn open to the real house |
   | C | Light hero, green accent | The workbench: one object is made in front of you |

   **At least one is a lighter L2 "Lively" direction,** and each names its level and why it fits, by conversion and readability: [immersion-levels.md](immersion-levels.md), "A lighter direction in every set".
2. **Show a specific scene, not a mood.** "A woman locks the bakery at 4 am, flour on her sleeves" is a scene. "Warm, artisanal light" is a mood, and every competitor has it. Name who, where, when and what is happening. Keep the hero to a headline, one line and the action.
3. **Make three key frames per direction, in portrait for the phone:** the **hero**, the **mid-scroll climax**, the **conversion moment**. If a direction only works on a wide screen, it is not a direction. The desktop frames are made for the winner only. How, and what it costs: [asset-pipeline.md](asset-pipeline.md), "Concept frames". On a tight cap, one hero frame per direction and one sentence each for the other two.
4. **Show them side by side** at phone size, with the headline set in the brand's font and one honest weakness each. Say which one you would take. Ask for one choice, not for a mix: a mix of three worlds is a collage.
5. **Write it down** under `## Directions`: A, B, C, each with its level and "fits because", and `- Chosen direction: B, chosen by the owner, 30 Dec 2026: "the wall, but warmer"`. Without check-ins, choose yourself, write "self-approved" and the reason.
6. **Tear down the references of the winner.** Take the 2 or 3 sites that do its key move best, and measure those before you plan sizes and timing:
   ```bash
   node <skill>/scripts/teardown.mjs <url> <url> --chosen "B, the paper wall" --out scrollscenes/teardowns
   ```
7. Bring `story.md` in line with it: centerpiece, transformations, thread, screenshot moment.

If the direction changes later, follow "When feedback changes the direction" in [modes-and-intake.md](modes-and-intake.md) before you write code.

## What it holds
1. **Color:** four to six named values with a job each. Name them after the brand's world, not "primary" and "secondary". With an existing brand they come from `brand.md`. Mixed tints for drawings and darker shades for hover are fine: list them on one line that starts with "Tints".
2. **Type:** a display role and a text role, with sizes on both screens. A third role only if it has a real job. Name h1, h2, body, section padding and radii as values. No brand value? Take them from the defaults below.
3. **Wireframes, phone first:** a small ASCII sketch for the hero, the climax, the second act, the screenshot moment, the signature move and the ending. Draw each at 390 px first, label it `PHONE 390`, and then say what the extra width adds on a desktop. Mark the headline, the CTA and what moves. A phone sketch that is the desktop's columns stacked is not a design: draw it again.
4. **Centerpiece, L2 to L5:** the one monumental element or world, and its 3 to 5 scroll transformations with their positions. Same words as in `story.md`. How to find one, and the ban on stacked explanatory sections: [story-framework.md](story-framework.md).
5. **Signature move:** "Only <brand> could do this, because <true fact>", then what happens, where, and how it is triggered.
6. **Quiet parts:** what stays plain.
7. **Motion table:** each moving thing with a reason. No reason, no motion. See [motion-rules.md](motion-rules.md).
8. **Assets and weight:** every image, font and video with its size, added up against the level's cap in [immersion-levels.md](immersion-levels.md).

A sketch can be this small:
```
PHONE 390                      DESKTOP 1440
+--------------------+         +------------------------------------------+
| wordmark  CTA link |         | wordmark                       CTA link  |
| H1 three lines     |         | H1 two lines        | ledger, full height|
| subline            |         | subline  [CTA]      | today's line draws |
| ledger, cropped    |         |                     | itself, 1.2 s once |
| [CTA]              |         +------------------------------------------+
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

**Check the sizes against real pages.** Medians of the 55 pages in the directory, 11 per level. The clamps above stay the default. If yours is far from the median of its level, have a reason:

| Level | h1, desktop / phone | Section padding, desktop | What it says |
|---|---|---|---|
| L1 | 48 / 34 | 96 px | Calm headline, generous space |
| L2 | 76 / 39 | 115 px | The jump in size starts here |
| L3 | 70 / 36 | 64 px | Large type, tight editorial rhythm |
| L4 | 61 / 37 | 95 px | Smaller than L2 and L3, room for the pictures |
| L5 | 34 / 30 | 40 px | The stage speaks, framed edge to edge |

On a phone the levels nearly meet, at 30 to 40 px. The drama there comes from the picture and the rhythm, not from larger letters.

**L5: the stage is the headline.** When a full-bleed stage fills the first screen, it does the shouting. Take the "L5 quiet" row, as `lando-norris`, `lusion`, `polestar` and `bang-olufsen` do, and the edge-to-edge padding of 40 px around the stage. Use "L5 poster" only when there is no such stage and the words are the picture. Small does not mean hidden: it is a real h1 in the HTML, readable in the first 3 seconds, with the main action beside it.

### Spacing
One scale: **4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160 px**, plus 28 for the side padding on a phone. Small gaps stay fixed. Only section padding and large gaps are fluid.

**Write it as tokens once and use nothing else.** Every gap on the page names a token. A value typed by hand is how 22, 24 and 26 px end up side by side.
```css
:root { --gutter: 28px; --label-head: 8px; --head-body: 16px; --body-source: 12px; --before-data: 48px; --item: 64px; }
@media (min-width: 768px) { :root { --gutter: 48px; --label-head: 12px; --head-body: 24px; --before-data: 64px; --item: 96px; } }
```

| Gap | Phone | Desktop |
|---|---|---|
| Side padding of a section | 28 to 32 | 32 to 48 |
| Label to headline | 8 | 12 |
| Headline to body | 16 | 24 |
| Body to its source line | 12 | 12 to 16 |
| Before a chart or a row of numbers | 48 | 64 |
| Between two items | 64 | 96 |

Charts and rows of numbers need more air than a paragraph: they are read as pictures. The gaps grow from label to item, so the eye sees what belongs together.

| Level | Section padding, top and bottom | Desktop / phone |
|---|---|---|
| L1 | `clamp(4rem, 2.5143rem + 6.095vw, 8rem)` | 128 / 64 |
| L2 | `clamp(4rem, 2.1429rem + 7.619vw, 9rem)` | 144 / 64 |
| L3 | `clamp(3.5rem, 2.2rem + 5.333vw, 7rem)` | 112 / 56 |
| L4, L5 | `clamp(5rem, 3.1429rem + 7.619vw, 10rem)` | 160 / 80 |

- A heading to its text: 16 to 24 px. Text to the next heading: 48 px or more. Between paragraphs: one line of body text.
- **Side padding 28 to 32 px on a phone,** the same in every section, 32 to 48 on desktop. 24 is the floor, for text in full-bleed scenes too. A card inside it takes 16 to 24. `craft-lint.mjs` **fails** text under 24 px from either edge, and warns from 24 to 27, above 40, and when sections differ by a few pixels (craft-31), and lists values off the scale (craft-11). Content 1120 to 1280 px wide on product pages. Long text is limited by its measure, not by the container.
- SS-05 pages may be denser than their level: 80 to 144 px on desktop, 48 to 80 on a phone. Start at 112 / 64.
- The height of a pinned scene is scroll length, not spacing. It is written in `vh`, `svh` or `lvh`, and the craft lint leaves it out.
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
4. **Is every key scene designed for the phone?** Cover the desktop sketches. Hero, climax, second act and CTA must each still be a scene. "The columns stack" is a no.
5. **Is the hero a scene with few words?** Say in one sentence what happens in it. Count the words on the first screen, without the header: more than about 30 is a reason to cut.
6. **Does it show or explain?** List the scenes and mark each one. More than one in four that only explains: rework the plan now, because the ambition review in Step 8 will fail the page.

An honest first answer is often "yes, the layout". A review that changes nothing was probably not a review.

## Check it
```bash
node <skill>/scripts/plan-check.mjs scrollscenes
```
It reads intake, brand, story, copy and design plan, and names each missing or unfilled part, including the confirmed ICP, the confirmed brand kit when there was no brand or no logo, the design order, the phone sketch, the credit cap, the L2 direction, the chosen direction, the centerpiece and its transformations. It cannot tell a good story from a weak one, or which screen was really designed first: that is the review above.

The first three questions here are about the plan. The uniqueness gate in [qa-and-polish.md](qa-and-polish.md) asks them again about the finished page.

**Gate:** plan-check has no FAIL, and the review is answered in writing.
