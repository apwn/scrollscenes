# Style index

Pick one main style per site, after the level is chosen (Step 5). Then read only that style's `STYLE.md`. Borrow a small technique from another style only if it serves the story.

| Code | Name | Level fit | Niches | Weight profile | Demo (recorded mobile first load) |
|---|---|---|---|---|---|
| [SS-01](ss-01-canopy/STYLE.md) | Canopy | L4 (L5) | Lodges, hotels, travel, restaurants, products tied to a place | Heaviest: posters plus video loops | Casa Bruma, fictional eco-lodge (1.48 MB*) |
| [SS-02](ss-02-premiere/STYLE.md) | Premiere | L2 to L3 | SaaS, apps, developer and AI products with one dramatic moment | Light: real UI plus a few illustrations | BugOtter, "The Night Watch" (0.33 MB) |
| [SS-03](ss-03-world/STYLE.md) | World | L3 (L4) | Founders, portfolios, studios, creators | Medium: layered image plates | The Jungle Desk (0.62 MB) |
| [SS-04](ss-04-comic/STYLE.md) | Comic | L3 | Playful newsletters and creators, family brands | Medium: one illustration per panel | jungle.dad (0.41 MB) |
| [SS-05](ss-05-light-saas/STYLE.md) | Light SaaS | L2 (L1) | Most SaaS, developer tools, pages that live on search traffic | Lightest: code only, no video | Serpkin, "The Page Nobody Saw" (0.11 to 0.45 MB*) |
| [SS-06](ss-06-fresco/STYLE.md) | Fresco | L5 | Luxury, heritage, culture, flagship launches | Medium: matched pairs of still images | ScrollScenes Ceiling (0.67 MB) |

\* Records disagree for these demos, or predate a measuring fix for streamed video. Do not quote them publicly before a new run of `weight-check.mjs`.

The level sets the budget, not the style. The budget table is in [immersion-levels.md](../references/immersion-levels.md).

## Choosing quickly
Decide by the brand's **voice** first, then by the niche. A dry, precise newsletter belongs in World or Light SaaS, not in Comic.

| If the story is about... | Start with |
|---|---|
| A place, stay or physical experience | SS-01 Canopy |
| A product that solves a problem in one dramatic moment | SS-02 Premiere |
| A SaaS whose story needs a lit stage | SS-02 Premiere |
| A person, body of work or point of view | SS-03 World |
| A place you walk or scroll through, drawn as one long scene | SS-03 World |
| A recurring story or newsletter with a playful voice | SS-04 Comic |
| Most SaaS pages, search-led pages or a small budget | SS-05 Light SaaS |
| Something made by hand, or restored, from raw to finished | SS-06 Fresco |

## When a page shows several styles
A gallery, a switcher or a "pick your look" section makes the visitor see demos next to the page itself.
- **The first demo has the ground of the host page:** a light demo first on a light page, a dark one on a dark page. A flip from light to dark in the first seconds looks like a fault. Put the largest contrast in the middle, where the change is the point.
- **Check each demo against its name.** A style called "Light" with a dark demo makes both look wrong. Flag it to the user and choose: swap the picture, or show another part of the demo. The Serpkin demo of SS-05 Light SaaS opens on a dark navy hero, because that is the brand: show one of its light scenes, or say so in the caption.
- One frame size, one crop and one kind of moment for all, or the visitor compares the crops.

## What a style folder holds
- `STYLE.md`: level fit, structure, beats, signature touches, references, pitfalls, recipe.
- `STYLE.md` also has the style's craft defaults: fonts, type, section padding, radii and motion for a brand that has none of its own.
- `tokens.css`: the same defaults as variables. Colors and fonts always come from the brand sheet through `--brand-*` variables, and the brand's own sizes, radii and easing replace these.

One scene of each style with ready code is in [recipes/](../recipes/README.md).

## Adding a style (SS-07 and later)
1. Create `styles/ss-07-<name>/STYLE.md` with the same section headings.
2. Add one row to each table above. The number never changes after release.
3. Add the style to the table in `SKILL.md`. No other file should need an edit.
