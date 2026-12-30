# Brand audit (Step 2)

The page must feel like a better version of the brand the visitor already knows. Reference sites inspire structure and motion only. They never override the brand.

## When a brand exists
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
3. Collect the logo, mascot, illustrations and photos in their original files.
4. Read the site's own words: headline, buttons, one long paragraph. Describe the voice in three words and quote two real lines.
5. Name the **recurring touches** that make the brand recognizable (a grid texture, a hand-drawn underline, a pressable button).
6. Check every value against a screenshot. A token that you cannot find on the screen is wrong.
7. Replace every `TODO` in the draft. The full form is [brand-template.md](../assets/brand-template.md).
8. If the brand uses something from [anti-slop.md](anti-slop.md) on purpose, list its id after `Allowed patterns:`.

`brand-match.mjs` compares the finished page with this file in Step 8, so a wrong value here becomes a wrong FAIL there.

Keep the CSS block with the `--brand-*` values. Without it the checks still run, but on values taken from the prose and then from the CSS of the built page. The report names the source, `brand-match.mjs` can then only warn, and a match with the page's own CSS proves nothing.

Optional shortcut: MiroMiro's hosted MCP (https://miromiro.app/mcp; keyless demo mode per their FAQ, a free API key unlocks full access) extracts colors, fonts, tokens and assets from a live site. It sends the URL to a third party, so ask first for a private or unreleased site. Check its result against a screenshot too.

## Core and evolving
Mark each item **core** (must stay) or **may evolve**. Name, logo, mascot, main color and voice are core by default. In Polish and Upgrade, everything is core.

If a brand color fails contrast as text, keep the color for fills and use a darker shade of it for text. Do not replace it.

A page with light and dark scenes needs a logo version for dark ground. Changing the one-color parts of a wordmark to the light brand color is allowed. Changing its shape or its colored parts is not.

## When there is no brand (New mode)
Define a small one from the ICP, the product and one physical thing from its world:
- how to choose, license and subset fonts: [build-recipes.md](build-recipes.md),
- one ground color, one ink, one accent, and at most two support colors, each with a reason,
- one display font and one text font with licenses that allow web use,
- one shape rule (radius, line, edge) and one motion rule (easing, duration),
- voice in three words, with two example lines,
- what the brand never does.

Avoid the defaults in [anti-slop.md](anti-slop.md). Ask whether a competitor could use the same sheet unchanged. If so, it is not finished.

**Gate:** `brand.md` exists, every value has a source, and the CSS block at its end is ready to load.
