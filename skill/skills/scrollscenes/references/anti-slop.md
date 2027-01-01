# Generic-design tells (Steps 5 and 8)

Coding agents return to the same few choices. One is harmless. Several together make a page look like every other generated page.

**The brand always wins.** If the brand already uses one of these, keep it. List it in `brand.md` on the line `Allowed patterns:`. That line is a recorded waiver: the report shows the pattern as `WAIVED`, not as a warning.

```bash
node <skill>/scripts/anti-slop-check.mjs <url> --brand scrollscenes/brand.md
```
Tiers, as in [qa-and-polish.md](qa-and-polish.md):
- **Must-pass:** leftover placeholder text. No brand and no reason excuses it.
- **Warn:** every other tell in the table. Change it, or keep it with a reason about this page in `scrollscenes/qa-notes.md`: `waive: arrow-buttons | <why>`. "It looks good" is not a reason.
- **Waived:** the brand itself uses it. Check that it really does: the old site or the brand guide shows it, not the page you just built.

A clean result does not prove that the page is original, so the questions at the end still count.

| Tell (id in the script) | Why it reads as generic | Do this instead |
|---|---|---|
| Small capital label above every heading (`eyebrow-caps`) | Repeats what the heading says | Delete it, or let the heading say it |
| 01, 02, 03 on things without an order (`numbered-labels`) | Fakes a structure | Number only real steps |
| One headline word in another color or in italics (`accent-word-headline`) | The default way to add emphasis | Get emphasis from the words, the line break or the size |
| An arrow on every button (`arrow-buttons`) | Adds nothing to the label | A clear verb and object |
| Meta rows split by middle dots (`middle-dot-meta`) | Decoration posing as information | One useful fact, or a real table |
| A grid of equal rounded cards with one shadow (`identical-cards`) | Gives everything the same weight | Vary size by importance, or use a list, a table or one large example |
| Purple to blue gradients, neon on black (`purple-gradient`) | The best-known default | The brand's ground and one accent |
| Gradient text (`gradient-text`) | Shine without meaning, often poor contrast | A solid color |
| Frosted glass panels (`glass-panels`) | Costs performance and has no reason | A solid surface with a line |
| Emoji as icons (`emoji-icons`) | Looks different on every device | The brand's own marks, or no icon |
| Every section centered (`everything-centered`) | No rhythm, hard to read | Align to one edge and center only the big moment |
| The same few default fonts for display (`default-headline-font`) | Nobody chose it | The brand's font, or one with a reason. The list is in [build-recipes.md](build-recipes.md), craft-lint checks it |
| "Unlock", "seamless", "supercharge", "not just X but Y" (`stock-phrases`) | True of anything | What it does, with a real noun and number |
| Everything fades and slides up (`reveal-everywhere`) | Motion without a job | [motion-rules.md](motion-rules.md) |
| Lorem ipsum, "Your text here", a page title such as "Vite + React" (`placeholder-copy`) | Unfinished | Real copy, or cut it |
| A small dot that pulses forever (`pulsing-dot`) | Says "live" when nothing is | A dot only for a state that can change, with a word beside it |
| A thick colored stripe down one side of each card (`edge-stripe`) | The quick way to give a card some color | Color the thing that matters, or no color |
| An icon in a tinted, rounded square over every heading (`icon-tile`) | Fills a place where a picture of the product belongs | Show the real thing, or let the heading stand alone |
| Large blurred blobs of color behind the text (`blurred-blob`) | Atmosphere from nowhere, and slow on phones | A ground from the brand's world |
| The button color a component kit ships with (`default-accent`) | Nobody chose it. Checked against Tailwind's indigo, violet and blue, and accepted when it is in `brand.md` | The brand's accent |
| "Plan. Track. Ship." (`staccato-slogan`) | Fits any product | One sentence with an object |
| "Click the button below", "This section shows" (`narrated-ui`) | Explains the page, not the offer | The action itself |
| Large flat scenery drawn in SVG (`svg-scenery`): 300 x 200 px or more, with several shapes | The hills, waves and little houses that every agent draws. Reads as clip art at L3 and up | A photo or a generated picture: [asset-pipeline.md](asset-pipeline.md). Keep it if the brand is illustrated |
| John Doe, Acme Inc, avatar and placeholder picture services (`stand-in-content`) | Stands where proof should be | Real names with permission, or a labelled example |

### Exhibits and diagrams
Some pages show a bad example on purpose: the "before", a generic page that gets torn off, a competitor's look. Mark that container, and only that one:
```html
<div class="old-page" data-exhibit> ... </div>
<svg role="img" aria-label="Bookings per month" data-diagram> ... </svg>
```
- `data-exhibit`: the tells inside are skipped, and the report says how many exhibits it skipped. It warns when they cover more than 40% of the page, because then the exhibit is the page.
- `data-diagram`: a real chart or diagram with `role="img"` and a label. It is not scenery.
- Neither one is a way to silence a warning. The label must be true for a visitor: they can see that this is the example.

Avoiding the list can become a default too. Cream paper with a serif and one terracotta accent, or black with a single acid color, is what many pages turn to next. Ask of every choice where in the brand it comes from.

The calm version is a default as well: an off-white page, white cards with a 1 px gray line and a soft shadow, one blue or black accent, gray text under every title, the same radius and gap everywhere. No single part is wrong, so no script reports it. Cover the logo: could a bank, a fitness app and a to-do list all use this page?

### Only visible by eye
- A subline that says the headline again in other words. A caption nobody needs.
- "New" or "Beta" on something that has been there for a year. Pills around things that are not a state.
- Cards inside cards. Cards that grow under the mouse although they lead nowhere.
- A drawn browser window with an invented screen, where the real product could be shown.
- A pricing table with a glowing "Most popular" plan and the same ticks in every column.
- A number, a "live" label or a customer count that nobody can trace to a source and a date. Find the source or take it out: the script cannot know.
- A page that explains: heading, text, three cards, and again. No single section is wrong. The ambition review in [qa-and-polish.md](qa-and-polish.md) fails it.
- A sign-up band before the footer because pages have one, not because the reader is ready.
- Every sentence with an em dash, unless the brand writes like that.

## A real craft floor
Unusual is no excuse for careless. On every page:
- Text contrast 4.5:1, or 3:1 for large text (24 px, or 19 px bold).
- Paragraphs 45 to 75 characters wide.
- More space above a heading than below it, so it belongs to its text.
- One radius system. An inner radius is the outer radius minus the padding.
- One light direction for all shadows, tinted by the ground color.
- Headings use `text-wrap: balance`. No single word on the last line.
- Numbers that line up or change use tabular figures.
- Nothing covers the first screen on load: no offer modal, cookie wall, newsletter popup or sound gate. Ask for consent in a small bar, and ask about sound only when the visitor starts the sound.

## Questions the script cannot answer
1. Does it feel made for this brand, or could another brand use it unchanged?
2. Which three things on the page come from true facts about the brand?
3. If you remove the signature move, what is left? It should be clear and calm, not empty.

Sources: [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky (CC BY 4.0) and [unslop-anything](https://github.com/erkamyaman/unslop-anything) by Erkam Yaman (MIT) for tells to look for. Wording, thresholds and checks are ours.
