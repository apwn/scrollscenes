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
| Lorem ipsum, "Your text here" (`placeholder-copy`) | Unfinished | Real copy, or cut it |

Avoiding the list can become a default too. Cream paper with a serif and one terracotta accent, or black with a single acid color, is what many pages turn to next. Ask of every choice where in the brand it comes from.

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
