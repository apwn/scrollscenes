# Newsletters and content sites (Steps 4 and 7)

For a newsletter, blog, magazine, course or directory: pages that sell reading. They stay at L2 or L3 ([immersion-levels.md](immersion-levels.md)). The same rules help with an issue itself, if you are asked to write one.

The visitor asks one thing: **is this worth my time every week?** The page answers by being a good read itself.

## Write it
1. **Open with one specific hook:** a moment, a story or a quote, with a name, a place or a number. Never a topic label.

   Made-up examples:

   | Label | Hook |
   |---|---|
   | This week: visas | Ana landed in Lisbon with a visa that had ended the day before |
   | Our thoughts on rent | "I pay more for the desk than for the bed" |

   On a landing page the h1 still says what this is and for whom. The hook is the line below it or the first scene. Use only true stories and real quotes, with permission.
2. **Sum it up under the opener:** 3 or 4 bullets, one line each, in the order of the page. A reader who stops there still got something.
3. **Put the point in every item headline.** Readers skim the bold text. Read only the headlines from top to bottom: they should tell the whole story.

   Made up as well:

   | Topic | Point |
   |---|---|
   | Portugal tax update | Portugal's tax break now needs a local job |
   | New coworking spaces | Two new desks in Da Nang open before 7 |
4. **Write as a curator.** You read forty things and chose five. Say why this one matters, for whom, and what to do with it. One sentence of judgment beats three of summary. Light and dry, never hype: no "game-changing", no "you won't believe". Link to the source.

## Show it
Long blocks of text are the usual failure. Swap them for something to look at:
- **Real pictures:** the place, the person, the cover of a real issue. No stock people at laptops.
- **Live charts** in HTML or SVG, not as a picture of a chart. The numbers stay selectable, sharp and readable for search engines.
  - Bars start at zero.
  - The source and the date of the data stand below the chart.
  - One currency per chart. Convert only with a rate that has a source and a date, and print both.
  - The headline of the chart says what it shows: "A month in Da Nang costs half of Lisbon".
  - Mark the SVG with `data-diagram`.

## The sample on the landing page
The sample proves the offer, so it shows **the whole shape of an issue**, not one long piece of it.
- **Every recurring part, short:** each section of a real issue with its point-first headline and a line or two.
- **Under 3 phone screens at 390 px.** One long excerpt pushes everything after it out of reach.
- **A link to the full issue,** for readers who want to judge the writing.
- Mark the section with `data-sample`. A sample that is the centerpiece and holds while it scrolls is not measured by length.

The parts come from `intake.md`, "What it contains". Use a real issue. If there is none yet, say that it is an example.

```bash
node <skill>/scripts/content-check.mjs dist --cta "Get the Tuesday letter"
```
It measures the sample and looks for the link. Hook, headlines, voice and charts are for a person to judge: [checklists.md](checklists.md), "Newsletters and content sites".

**Ask once here too.** The signup form stands in one place, with a quiet link in the header. Not after every sample item. See [copywriting.md](copywriting.md), "One ask, one quiet repeat".
