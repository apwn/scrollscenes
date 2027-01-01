# Brand audit (Step 2)

The page must feel like a better version of the brand the visitor already knows. Reference sites inspire structure and motion only. They never override the brand.

**First decide which case this is,** and write it in `brand.md` after `- Brand status:`.

| Status | What Step 2 is |
|---|---|
| `existing with a logo: <file or address>` | Measure and reuse it: "When a brand exists" |
| `existing without a logo` | Measure and reuse the fonts and colors, then the brand kit for what is missing, then **stop** |
| `new` | The brand kit, then **stop** |

**A project from before 0.3.0** has no such line yet, and `plan-check.mjs` stops there. What to add: [migrate-to-0.3.0.md](migrate-to-0.3.0.md).

A name set in a chosen font in the header is a logo (a wordmark). A name in plain text is not. Not sure? Ask the user if there is a logo file before you draw one. In Polish mode nothing is drawn: if the logo is missing, report it.

## When a brand exists
**Reuse its real fonts, logo and colors. Never invent a new logo or palette for a brand that already has one.** In Overhaul only the items the user approved as "may evolve" change, and the logo is never one of them by default.

1. Run the audit on the live site or the local page:
   ```bash
   node <skill>/scripts/brand-audit.mjs <url or file.html> --out scrollscenes --name "<Brand>"
   ```
   It saves screenshots, `brand.json` and a draft `brand.md` with measured values. It never overwrites an existing `brand.md`: the draft is then called `brand.draft.md`. Repeat it with another `--out` folder for one inner page, and for the dark theme if there is one.
2. The script measures, you judge. Check these, and read from the rendered page what it missed:
   - **Color:** backgrounds, text, borders, buttons, links. Note where each one is used.
   - **Type:** families that really loaded, weights, sizes, line-height, letter-spacing, case.
   - **Shape:** radii, borders, shadows, spacing rhythm, container width.
   - **Motion:** durations, easing, hover and press behavior.
3. Collect the **logo files** from the live site: the SVG or PNG in the header (copy an inline `<svg>` out of the page as it is), the version for dark ground if there is one, and the favicon (`brand.md` names its address; also try `/favicon.ico` and the `apple-touch-icon`). Open each one and compare it with the screenshot. Save the mascot, illustrations and photos in their original files too. Only a small PNG? Ask for the original, do not trace it.
4. Read the site's own words: headline, buttons, one long paragraph. Describe the voice in three words and quote two real lines.
5. Name the **recurring touches** that make the brand recognizable (a grid texture, a hand-drawn underline, a pressable button).
6. Check every value against a screenshot. A token that you cannot find on the screen is wrong.
7. Replace every `TODO` in the draft. The full form is [brand-template.md](../assets/brand-template.md).
8. If the brand uses something from [anti-slop.md](anti-slop.md) on purpose, list its id after `Allowed patterns:`.

`brand-match.mjs` compares the finished page with this file in Step 8, so a wrong value here becomes a wrong FAIL there.

Keep the CSS block with the `--brand-*` values. Without it the checks still run, but on values taken from the prose and then from the CSS of the built page. The report names the source, `brand-match.mjs` can then only warn, and a match with the page's own CSS proves nothing.

Optional shortcut: MiroMiro's hosted MCP (https://miromiro.app/mcp; keyless demo mode per their FAQ, a free API key unlocks full access) extracts colors, fonts, tokens and assets from a live site. It sends the URL to a third party, so ask first for a private or unreleased site. Check its result against a screenshot too.

## Tokens, not adjectives
Agents drift when a rule can be read in two ways. Two habits prevent most of it. Both come from [@maxinspo](https://x.com/maxinspo/status/2136754550472056863):

- **One spacing scale.** Write it on the line `Spacing scale:` and take every margin, padding and gap from it. Do not mix it with the scale of a framework or a component library. If the brand's site uses two, pick the one its key sections use and say so.
- **A value for every adjective.** "Generous padding" becomes `112px`, "a soft shadow" becomes the shadow, "snappy" becomes `160ms`. Keep the adjectives for the voice and the one-line feeling.

| Vague | Concrete |
|---|---|
| Modern, clean type | H1 76/76 px, weight 760, tracking -0.02em |
| Subtle motion | 160 ms, `cubic-bezier(.2, .8, .2, 1)`, 1 px down on press |
| Plenty of white space | Sections 112 px, 64 px on phones, text at most 62 characters wide |

## DESIGN.md: the brand for other agents
`DESIGN.md` is a plain file at the root of a project that coding agents read before they touch the design: tokens as YAML, then the rules in words. Export one when the user will keep working on the site with an agent, or asks for a design system file:

```bash
node <skill>/scripts/export-design-md.mjs scrollscenes/brand.md --out DESIGN.md
npx -p @google/design.md designmd lint DESIGN.md      # optional: Google's own format check
```

- `brand.md` stays the source. Change it there and export again. The script never replaces a `DESIGN.md` that someone else wrote.
- It also takes a URL and audits the page first. That export holds measured values only, so fill in the open lines before anyone relies on it.
- Read the warnings: missing tokens, low contrast, a mixed spacing scale, vague words.
- If the project already has a `DESIGN.md`, read it in Step 2 as a source for the brand. Where it disagrees with the live site, ask which one is right.

## Core and evolving
Mark each item **core** (must stay) or **may evolve**. Name, logo, mascot, main color and voice are core by default. In Polish and Upgrade, everything is core.

If a brand color fails contrast as text, keep the color for fills and use a darker shade of it for text. Do not replace it.

A page with light and dark scenes needs a logo version for dark ground. Changing the one-color parts of a wordmark to the light brand color is allowed. Changing its shape or its colored parts is not.

## When there is no brand, or no logo
Mostly New mode. This is a real branding step, and the user decides it. Fonts and a logo picked in passing make every later frame look like a template.

Copy [brand-kit-template.md](../assets/brand-kit-template.md) to `scrollscenes/brand-kit.md` and keep the files in `scrollscenes/brand-kit/`. Work from the confirmed ICP, the level you expect (Step 5 fixes it), and one physical thing from the product's world.

**If the brand exists and only the logo is missing,** its fonts and colors stay. Pairing A is the brand's own fonts, unchanged. B and C keep one of them and are only an offer. The palette is the measured one, with its contrast.

### a. Three font pairings
- Three different characters, not three similar sans. Each gets one line: "fits because <this reader, this level>". Choosing, weights and weight budget: [build-recipes.md](build-recipes.md), "Fonts". Unchosen and worn-out fonts are listed there too.
- **License first.** It has to allow web use and a logo. OFL fonts allow both. Download the files, keep the license next to them, and load them with `@font-face` from the folder. No font service.
- **A real specimen per pairing,** `brand-kit/font-a.html` and so on, with its CSS in the page: the working headline, one true paragraph, and the UI (button, input, label, small print, figures if the product has them). Use the sizes the page will use on desktop and phone. No alphabet, no lorem ipsum.
- Photograph it and prove that the font was drawn, not a fallback:
  ```bash
  node <skill>/scripts/brand-audit.mjs scrollscenes/brand-kit/font-a.html --out scrollscenes/brand-kit/a
  ```
  `desktop.png` and `mobile.png` are the specimen. "Fonts really drawn" in the draft must name your two fonts.

### b. Three logos, as clean SVG
- Three ideas built from those fonts: a wordmark, a monogram, or a symbol with the wordmark. The symbol comes from the product's world, in a few plain shapes. Three spellings of one wordmark are one option.
- **Letters are paths,** with the spacing adjusted by eye. Live `<text>` falls back to another font as soon as the file is used as a picture. This draws a word with the font's own kerning (`pip install fonttools brotli uharfbuzz`), and you change it from there:
  ```python
  import io, sys, uharfbuzz as hb                      # outline.py Font.woff2 "Name" 700 logo-a.svg
  from fontTools.ttLib import TTFont
  from fontTools.pens.svgPathPen import SVGPathPen
  from fontTools.pens.transformPen import TransformPen
  file, text, wght, out = sys.argv[1:5]
  f = TTFont(file); f.flavor = None; raw = io.BytesIO(); f.save(raw)
  font = hb.Font(hb.Face(raw.getvalue())); font.set_variations({"wght": float(wght)})
  buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font, buf)
  x, d = 0, []
  for g, p in zip(buf.glyph_infos, buf.glyph_positions):
      pen = SVGPathPen(None, lambda v: f"{v:.0f}")
      font.draw_glyph_with_pen(g.codepoint, TransformPen(pen, (1, 0, 0, -1, x + p.x_offset, 0)))
      d.append(pen.getCommands()); x += p.x_advance
  up, down = f["hhea"].ascent, -f["hhea"].descent
  open(out, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 {-up} {x} {up + down}" fill="currentColor"><path d="{"".join(d)}"/></svg>')
  ```
- One or two flat colors, no gradient, no effect, no embedded picture. Use `currentColor` or a second file, so that it works on light and on dark.
- **Magnific may only give mood or texture references,** inside the credit cap. A generated picture, or a trace of one, is never the logo.
- **Look at each one at three sizes, on light and on dark:** favicon (16 and 32 px), header (24 to 32 px high), social card (1200x630). Write what you saw in the kit. A wordmark does not fit into 16 px: give it a first letter or a symbol for the favicon, and show that.
- Look at the marks of the main competitors. If one of yours could be taken for theirs, draw another. That is not a trademark search, and say so.

### c. A palette with measured contrast
One ground, one ink, one accent, a dark ground with its text, and at most two support colors, each with a reason from the product's world. Calculate the ratio of every pair that carries text, and do not estimate it. `plan-check.mjs` recalculates them.

### d. Show it, then stop
1. Run `plan-check.mjs scrollscenes`. At this point only the `brand-kit.md` lines count, and the choice and the confirmation are still open.
2. Show **everything** in one message, as pictures: the three specimens on desktop and phone, the three logos at all sizes on light and dark, the palette with its ratios. Say which you would take, and one honest weakness of each.
3. **Ask one question, then end your turn:** "Which fonts and which logo, and is the palette right?" No reference hunt, story, direction or generated frame "in the meantime".
4. **Only the user's explicit choice counts.** A guess, silence, "looks fine" from you, a subagent or a reviewer, or the yes to the ICP is not a confirmation. "Work without check-ins" does not skip this stop, and it is never self-approved. If nobody can answer, say that you are waiting, and stop.
5. "Fonts B, logo A" is a choice: a logo is a drawing and keeps its own letters. "Logo A, but rounder" is not a yes yet: draw it, check its sizes, show it, ask again.
6. Write down the choice, the date and their words: `- Brand kit confirmed by the user: 31 Dec 2026, "fonts B, logo A, keep the green"`.

`plan-check.mjs` fails without that line. It also checks the files, the size notes and the contrast figures. It cannot tell who said the words, if the user saw the kit, if the status is true, or if a logo is good. That part is on you.

### Then write the brand sheet
Fill in `brand.md` from the confirmed kit, with [brand-template.md](../assets/brand-template.md). The logos that lost stay out of the build. Add what the kit does not hold:
- the chosen fonts, subset for the web, and the chosen logo for light ground, dark ground, favicon and social card,
- one shape rule (radius, line, edge) and one motion rule (easing, duration),
- voice in three words, with two example lines,
- what the brand never does.

Avoid the defaults in [anti-slop.md](anti-slop.md). Ask whether a competitor could use the same sheet unchanged. If so, it is not finished.

**Gate:** `brand.md` exists, every value has a source, and the CSS block at its end is ready to load. With no brand or no logo, the user has confirmed `brand-kit.md`.
