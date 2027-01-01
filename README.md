<h1 align="center">ScrollScenes</h1>

<p align="center"><strong>Landing pages that tell a story as you scroll.</strong><br>
A free skill for Claude Code, Cursor and Codex. It starts from your real brand, keeps the offer clear and tests every page.</p>

<p align="center">
  <a href="https://scrollscenes.com">Website</a> ·
  <a href="#install">Install</a> ·
  <a href="#before-and-after">Examples</a> ·
  <a href="#styles">Styles</a> ·
  <a href="#questions">FAQ</a>
</p>

<p align="center"><strong>Follow for new styles:</strong> <a href="https://x.com/ThomasKanze">@ThomasKanze on X</a></p>

<p align="center">
  <a href="https://scrollscenes.com"><img src="docs/media/fresco-reveal.gif" width="880" alt="An agent chat runs a brand audit, story, style pick, build and weight check while a landing page for a coffee roaster is painted from sketch to full color"></a>
</p>

## Install

Run this in your project folder. You need Node.js and git.

```bash
npx skills add apwn/scrollscenes
```

It asks which agents you use, then puts the skill in the right folder. To skip that question, name your agent:

- **Claude Code:** `npx skills add apwn/scrollscenes -a claude-code`
- **Cursor:** `npx skills add apwn/scrollscenes -a cursor`
- **Codex:** `npx skills add apwn/scrollscenes -a codex`

<details>
<summary>Claude Code plugin, zip download and other ways</summary>

<br>

As a Claude Code plugin, type these inside Claude Code:

1. `/plugin marketplace add apwn/scrollscenes`
2. `/plugin install scrollscenes@scrollscenes`

Then call it with `/scrollscenes:scrollscenes`.

Or [download the zip](https://github.com/apwn/scrollscenes/releases/download/v0.3.1/scrollscenes-skill.zip) and unpack it into your agent's skills folder. It also uploads to Claude.ai as it is.

Folders, a smaller download for slow connections and the tools the check scripts need: [install guide](skill/install.md).

</details>

## Paste your first prompt

> /scrollscenes Overhaul our landing page. Audit the brand first, then show me the story and the design plan before you write code.

That works in Claude Code and Cursor. In Codex, start with `$scrollscenes` instead.

**What happens next**

1. **It asks first.** Which mode fits, and the one action visitors should take.
2. **It audits your brand.** Real colors, fonts, spacing and voice, measured on your site.
3. **You approve the plan.** Story, copy, design plan and key frames come before any page code.
4. **It builds and checks.** Weight, search copy, contrast, reduced motion and no JavaScript. Every warning is fixed or gets a written reason.

Nothing is published without your yes.

## Directory and MCP
The [ScrollScenes directory](https://scrollscenes.com/directory) holds 55 measured landing pages, sorted by level, style and niche. The skill looks there first when it hunts for references. You can also name a page yourself:

> Use ScrollScenes to overhaul our landing page, inspired by dir-14. Keep our own brand, words and photos.

The agent takes structure, rhythm and motion from that page. It never copies its logo, text, images, code or exact palette.

- **JSON, no key:** [all entries](https://scrollscenes.com/directory/index.json), or one page at `https://scrollscenes.com/directory/<slug>.json`, such as [primland.json](https://scrollscenes.com/directory/primland.json)
- **MCP, optional, read only, no key:** `https://scrollscenes-directory-mcp.thomas-kanze.workers.dev/mcp`. `search_directory` finds pages by level, style, type or niche, and `get_entry` returns one full teardown by slug or `dir-NN`.

In Claude Code, connect the MCP with:
```
claude mcp add --transport http scrollscenes-directory https://scrollscenes-directory-mcp.thomas-kanze.workers.dev/mcp
```

## Before and after

<p align="center">
  <img src="docs/media/before-after.gif" width="880" alt="A slider wipes from a plain grey page for Paper Boat Coffee to finished pages in several ScrollScenes styles">
</p>

Paper Boat Coffee is a fictional brand. Both pages were made for the ScrollScenes site.

The next three come from real test runs. The brands are fictional too, and each page was built by an agent that had never seen the skill before.

### Underbrook, upgraded

A newsletter about buried streams. The skill kept its colors and fonts, and drew the street above the water.

<p>
  <img src="docs/media/underbrook-before.jpg" width="49%" alt="Before: a centered headline, a button and three plain text boxes">
  <img src="docs/media/underbrook-after.jpg" width="49%" alt="After: the headline The stream is still down there, above a drawn street with a dark stream below">
</p>

Upgrade · L3 Story · SS-03 World · 159 KB on a phone · [Project files](tests/02-newsletter-upgrade)

### Hotel Duesere, overhauled

A lake hotel with a dated site. The skill kept the name, the yellow house and the true story of its two sunsets.

<p>
  <img src="docs/media/hotel-duesere-before.jpg" width="49%" alt="Before: a narrow column with a slideshow, a menu bar and boxed sidebars">
  <img src="docs/media/hotel-duesere-after.jpg" width="49%" alt="After: the headline Where the sun sets twice, over a golden sky, a mountain with a hole in it and the yellow hotel on the lake">
</p>

Overhaul · L4 Cinematic · SS-01 Canopy · 124 KB on a phone · [Project files](tests/03-hotel-overhaul)

### Pullwick, polished

A ceiling clothes airer. The skill changed the hero only, and the red cord now hoists the washing.

<p>
  <img src="docs/media/pullwick-before.jpg" width="49%" alt="Before: the headline beside a simple drawing of four wooden slats">
  <img src="docs/media/pullwick-after.jpg" width="49%" alt="After: the same headline beside a loaded airer on a red cord, with a cat in the laundry basket">
</p>

Polish · L2 Lively · its own style · 65 KB on a phone · [Project files](tests/04-polish-rerun)

Weights are the first load on a phone, measured by the skill's own script. Four more test projects, from an alert tool called Outnote to a jewelry launch, are in [tests](tests). The pages are kept as they were built, and the checks have become stricter since: Underbrook and Hotel Duesere do not pass all of today's checks.

## What it does

- **Starts from your brand.** It measures your colors, fonts, spacing and voice before it designs anything. No brand yet? It defines one with you.
- **Writes the story first.** Someone with a problem, a turn, a payoff, and one moment worth a screenshot.
- **Keeps selling.** The headline and offer read within three seconds. The button stays in reach from top to footer.
- **Keeps what already works.** On an existing site, a check lists links, form fields and tracking that the new page lost.
- **Finds one signature move.** One idea that only your brand could own. Everything else stays quieter.
- **Checks with numbers.** Scripts measure page weight, layout shift, contrast, cut-off text and whether search engines and AI agents can read the copy.

### Four modes

Pick how much may change. If two fit, the skill takes the smaller one.

- **Polish:** one hero, section or set of small animations. The rest stays as it is.
- **Upgrade:** key pages redesigned within your existing brand.
- **Overhaul:** a new story and design that keep your brand's core.
- **New:** a page from scratch, brand included.

### Five immersion levels

Your niche sets the level. The level sets the weight budget.

- **L1 Clear:** SaaS and developer tools
- **L2 Lively:** SaaS with personality
- **L3 Story:** founders, creators and newsletters
- **L4 Cinematic:** hotels, hospitality and consumer brands
- **L5 Art piece:** luxury, culture and launches

## Styles

A style is a starting point for structure and motion. Your brand brings the colors, fonts and voice.

| Style | Best for | Level |
|---|---|---|
| [SS-01 Canopy](skill/skills/scrollscenes/styles/ss-01-canopy/STYLE.md) | Places, travel, hospitality | L4 |
| [SS-02 Premiere](skill/skills/scrollscenes/styles/ss-02-premiere/STYLE.md) | Products with one dramatic moment | L2 to L3 |
| [SS-03 World](skill/skills/scrollscenes/styles/ss-03-world/STYLE.md) | Founders, portfolios, newsletters | L3 |
| [SS-04 Comic](skill/skills/scrollscenes/styles/ss-04-comic/STYLE.md) | Playful newsletters and brands | L3 |
| [SS-05 Light SaaS](skill/skills/scrollscenes/styles/ss-05-light-saas/STYLE.md) | Most SaaS, search-led pages | L2 |
| [SS-06 Fresco](skill/skills/scrollscenes/styles/ss-06-fresco/STYLE.md) | Luxury, culture, flagship launches | L5 |

SS-07 is next. New styles are announced on [X](https://x.com/ThomasKanze).

## Questions

<details>
<summary><strong>Is it really free?</strong></summary>

<br>

Yes. It is MIT licensed and there is no paid tier. If it helps you, follow [@ThomasKanze on X](https://x.com/ThomasKanze).

</details>

<details>
<summary><strong>Will it replace my brand with a template?</strong></summary>

<br>

No. It reads your brand before it designs, and a check compares the finished page with your real fonts, colors and corners. Before it finishes, it asks whether the page could be mistaken for a template. If so, it keeps working.

</details>

<details>
<summary><strong>Will a page like this hurt conversions or SEO?</strong></summary>

<br>

Clarity comes first at every level. All copy is in the HTML, and the page works with reduced motion and without JavaScript. The skill cannot promise more sales. It makes sure the story never hides the offer.

</details>

<details>
<summary><strong>Do I need paid tools?</strong></summary>

<br>

No. Scenes can be drawn in SVG and CSS, as in six of the seven test projects. If you want generated images, the skill works with Magnific, which costs credits, and asks before it spends anything.

</details>

<details>
<summary><strong>Does it work with other agents?</strong></summary>

<br>

It is a standard `SKILL.md` folder, so other agents that read those can use it. The install was tested for Claude Code, Cursor and Codex.

</details>

<details>
<summary><strong>What do the check scripts need?</strong></summary>

<br>

Node.js 18 or newer and Playwright. Scroll videos also need ffmpeg. The [install guide](skill/install.md) has the commands.

</details>

## What is in this repo

- [`skill/`](skill): the skill itself. Start with [SKILL.md](skill/skills/scrollscenes/SKILL.md).
- [`site-c/`](site-c): the source of scrollscenes.com, built in SS-06 Fresco.
- [`tests/`](tests): seven fictional projects with their pages, plans and screenshots.
- [`styles/`](styles): recordings and screenshots of the Canopy and Premiere demos.
- [`docs/media/`](docs/media): the images in this README.
- [`CREDITS.md`](CREDITS.md) and [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Credits and license

Made by [Thomas Kanze](https://x.com/ThomasKanze). The skill learned from other people's published skills and guides, listed with links in the [credits](CREDITS.md). The site is set in Cormorant Garamond, Geist and Comic Neue, all under the SIL Open Font License.

The code and the skill are under the [MIT License](LICENSE). Fonts, and the names and designs of other sites the skill mentions, belong to their owners.

<p align="center"><strong>Follow for new styles:</strong> <a href="https://x.com/ThomasKanze">@ThomasKanze on X</a><br>
See it painted as you scroll: <a href="https://scrollscenes.com">scrollscenes.com</a></p>
