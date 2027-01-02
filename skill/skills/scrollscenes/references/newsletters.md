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
4. **Write your own take for every item.** You read forty things and chose five. In **2 to 4 sentences** of a curator: **what happened, why it matters, what to do.** Light and dry, never hype: no "game-changing", no "you won't believe". Link to the source.

   A quote or a number supports the take. It never replaces it. Made up as well:

   | Only a quote | A take, with the quote behind it |
   |---|---|
   | "We will review the rules for remote workers in spring." (Ministry) | Portugal looks at its remote work visa again in spring. Who applies now still gets the old income limit, and that may not last: "We will review the rules." If you planned for summer, send the papers in February. |

   Read each item without its quotes and numbers. Nothing left? Then it is not written yet. `content-check.mjs` warns about an item that is only a quote or a number (`curator-take`). Mark items with `data-item` if it does not find them. It counts words: whether the take says anything is for you to judge.
5. **The source stands on its own line** under the item, with the date. On a phone its link has a tap area of 44 px: `display: inline-flex; align-items: center; min-width: 44px; min-height: 44px`. A smaller one is a FAIL in `visual-qa.mjs`.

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
- **Every recurring part, short:** each section of a real issue with its point-first headline and a line or two of your take, never only the quote. Show one item with its full take.
- **Under 3 phone screens at 390 px.** One long excerpt pushes everything after it out of reach.
- **A link to the full issue,** for readers who want to judge the writing.
- Mark the section with `data-sample`. A sample that is the centerpiece and holds while it scrolls is not measured by length.

The parts come from `intake.md`, "What it contains". Use a real issue. If there is none yet, say that it is an example.

```bash
node <skill>/scripts/content-check.mjs dist --cta "Get the Tuesday letter"
```
It measures the sample and looks for the link. Hook, headlines, voice and charts are for a person to judge: [checklists.md](checklists.md), "Newsletters and content sites".

## The form
**Use the provider's API, not its embed.** Many form embeds accept posts only from a browser on an allowed site, as Mailcheap does with its allowed sites. A post from your server is refused, sometimes without an error that anyone sees.
1. Your form posts to your own endpoint. The endpoint calls the provider's **documented API**.
2. Use a **restricted secret key** that may only add subscribers. It lives in the server's environment, never in the page, the repository or a build log. Ask the user for it, do not search for one.
3. Show the provider's answer truthfully: added, already on the list, refused, not reachable.
4. **Test with a real inbox** on the deployed page before launch: sign up, wait for the mail, press its link, unsubscribe. Write date and result in `qa-notes.md`, "Open before launch".

**Until that test is done, nobody says that the form works,** not on the page and not in the report. A 200 from the API is not a mail in an inbox. No script here can check it.

The thank-you page promises only what the test showed. See [copywriting.md](copywriting.md), "Promise only what is set up".

**Ask once here too.** The signup form stands in one place, with a quiet link in the header. Not after every sample item. See [copywriting.md](copywriting.md), "One ask, one quiet repeat".
