# SS-05 Light SaaS

Code-driven product story: HTML UI, SVG and CSS do all the work, with no video. **Demo:** Serpkin light demo, "The Page Nobody Saw": a founder's site sits at #11, the visitor's own domain stars in the story, and a pinned SERP reorders from #11 to #4 as the mission ships (illustrative data, labelled).

## Level fit
**L2 Lively.** For an L1 page, keep the structure and drop the pinned scenes and kinetic type.

**Best for:** most SaaS and app landing pages, developer tools, SEO-sensitive pages that must rank and be quoted by AI search, products whose story is told by their own UI and data, low budgets, and teams that want a page that is easy to maintain without media production.

**What makes it immersive:** immersion comes from pacing and motion, not media. The page is one continuous story told by real HTML UI: pinned scenes, interface that assembles itself, data visualizations that move with the scroll, and kinetic type. It should feel like a product film made of the product itself.

## Structure
1. A crisp hero in the brand palette (keep the brand's existing hero colors, even if they are dark): kinetic headline (the real value proposition), one-line subline, the real signup or scan form, and a first glimpse of the product UI in its "before" state. A quiet link to the form in the sticky header.
2. Tension scene: the problem shown inside a UI the visitor recognizes (a search result, an inbox, a dashboard, an AI answer), with the protagonist's item missing, low or broken.
3. Guide scene: the product enters; a card or panel assembles piece by piece (scan, setup, first result).
4. Core-moment scene: the key product object (a mission, a report, a workflow) builds itself, with callouts pointing at real features.
5. Transformation scene (usually the screenshot moment): a pinned scene where the UI changes state on scroll, for example a list reordering, a chart drawing, a status flipping from failing to fixed.
6. Proof scene: real outputs, integrations, supported platforms, pricing stated exactly; charts animate on scroll. Label illustrative data as illustrative.
7. Ending: callback to the opening UI, and a short story log or replay. The form in the hero was the ask, so this does not ask again.

## Beats to scenes
The structure above is already in beat order: hook, tension, guide, guide (core moment), transformation, proof, CTA and ending.

## Motion toolkit (code-driven, no video)
- CSS scroll-driven animations (`animation-timeline: scroll()` or `view()`, code in motion-rules.md) for reveals and progress, with the final state as the fallback. GSAP ScrollTrigger only for pinned scenes, if it fits the budget.
- position: sticky pinned scenes; animate only transform and opacity.
- Real HTML/CSS UI mockups that assemble (staggered reveals, terminal lines typed with CSS steps).
- SVG for charts (stroke-dashoffset line draws), progress rails, callout rings and connectors.
- Kinetic type: headline words or lines that slide, mask or scale in as they enter.
- Light depth: layered cards, soft shadows, subtle gradient backgrounds, small parallax offsets.
- Optional tiny accents: inline SVG logo, one or two small optimized images (under about 20 KB each). No background video, no WebGL, no heavy canvas.

**What to animate:** see [animation-patterns.md](../../references/animation-patterns.md) for a library of SaaS micro-animation patterns (agent tool-call chips, live product mocks, before/after toggles, reordering lists, charts drawing on scroll, counters, progress bars, logs, drawn paths). Map the product's real workflow to 6-10 of them and use the strongest 3-6.

## SaaS patterns worth borrowing (in your own design, never copied)
- **Agent-native hero:** an animated chat with tool calls, where checked steps (with real numbers) show the agent doing the work. Use it only if the product really works with agents (an MCP server, plugin or CLI). Keep the h1 and the real CTA or form in the hero.
- **A live product mock that runs on the page:** a small piece of the real UI that cycles through states by itself (a queue, a check-in, a job moving from queued to done). Pause it offscreen and show a static state with reduced motion.
- **A before/after toggle:** real buttons (keyboard accessible, aria-pressed) that switch a UI between "without" and "with" the product. Both states' text stays in the HTML.
- **Plain-words section headlines:** short, conversational headlines a customer would say or understand at a glance.
- **A step-by-step "follow one item through" flow:** follow one item (a mission, a clip, a post) through the product's real steps, with a progress rail that advances on scroll.
- **An honest comparison table:** a real HTML table comparing the product with the alternatives, including where an alternative fits better if the product says so.
- **The page is a live product demo:** let the visitor do the product's core action on the page itself (drag, type, toggle, inspect), not just watch it.
- **Small live widgets per feature:** a tiny working widget for each feature (a swatch, an inspector tooltip, an easing preview, a rank badge that updates), built in HTML/CSS/SVG.
- **A copyable one-line install or connect prompt:** the real install or connect command in a code block with a Copy button, near the CTA.

## Signature touches
Ideas to start from. Step 5 still asks for ONE signature move that only this brand could own.

- The visitor types their own domain, name or handle and the story personalizes around it client-side (textContent only, nothing sent or stored).
- A live list or SERP that reorders as you scroll.
- A metric that counts with the scroll.
- A UI that fixes itself mid-scroll.
- A before/after scrubber the visitor drags.

## References (look, don't copy)
WinAds (winads.app): light, friendly SaaS page with a live "posting at 9:00" product queue, plain-words headlines, a three-step setup and an agent section with a one-line connect prompt. ClipStyles (clipstyles.com): agent-native chat demo with checked tool-call steps and real numbers, a before/after comparison, a "follow one clip through" flow, an honest comparison table and a copyable install message. Note: ClipStyles opens a pricing popup over the page, which is a pitfall for a story page; don't cover the story with popups. MiroMiro (miromiro.app): the page is a live product demo (a sample brand card with a "drag from the design to its code" interaction), a concrete before/after table with real values ("Rebuilt from a screenshot" vs "Copied with MiroMiro"), small live widgets for each feature (token swatch, inspector tooltip, easing preview), and an agent chat demo.

## Craft defaults
Only for what the brand does not decide. Sizes are desktop / phone in px. Values and fluid sizes are in [tokens.css](tokens.css), other levels in [design-plan.md](../../references/design-plan.md).

| | Default |
|---|---|
| Fonts | Switzer or General Sans for both. Geist Mono for code |
| h1 | L2, 72 / 36, or L1, 52 / 32 |
| Section padding | Start at 112 / 64. Anything from 80 to 144 on desktop and 48 to 80 on a phone is fine: dense product sections low, story scenes high |
| Radii | Cards 12 to 24 px, controls 10 px or a pill |
| Motion | Controls 160 ms `--ease-ui`. Reveals 400 to 650 ms `--ease-reveal`, once |

## Pitfalls
- Looking like a plain template because the motion is subtle (commit to one strong pinned transformation).
- Personalization that sends the visitor's input anywhere or writes it with innerHTML.
- UI mockups that don't match the real product.
- Invented numbers, logos or testimonials.
- Pinned scenes that leave blank gaps on mobile.
- Scroll-driven animations with no fallback (content must be visible without them, with reduced motion and without JavaScript).
- Sticky headers covering headlines on phones.

## Recipe
1. **Brand audit first:** if the product has a site, match its real colors, type (subset its font if it fits the budget), logo or mascot, and visual language (for example a dark hero, uppercase display type, a grid texture). References inspire structure and motion only.
2. **Story and copy:** write story.md first (protagonist, stakes, turn, payoff, one screenshot moment, a rewarding ending). One idea per scene, a plain-words headline plus an optional short subline, the real CTA visible from first paint to the footer. Use only real product claims; label illustrative data "Illustrative example".
3. **Build the final state of every scene** as static HTML and CSS. This is also the reduced-motion and no-JS version.
4. **Add the pinned transformation** next, since it is the screenshot moment. Add the smaller motions only after it works on a phone.
5. **SEO and AI agents:** all story copy is real semantic HTML in the initial response (one h1, scene headlines as h2); title, meta description, canonical, lang; Open Graph and card tags using the screenshot moment as the share image; JSON-LD SoftwareApplication with the real offers; llms.txt at the root; sitemap.xml and robots.txt; a short plain-text FAQ. No popup or gate over the story.

**Budget (L2):** mobile first load under 500 KB (aim for under 200 KB); Lighthouse mobile performance at least 95; fonts within the level's budget (60 KB at L1, 90 KB at L2), subset; LCP under 2.5 s; CLS under 0.1.

Starting motion values are in [tokens.css](tokens.css).

## Checks for this style
- [ ] story.md approved; each scene maps to a beat; one signature move unique to this project.
- [ ] No background video, WebGL or heavy canvas; motion is HTML/CSS/SVG only.
- [ ] Mobile first load under 500 KB: run the weight check with `--level L2` and the real CTA text.
- [ ] Lighthouse mobile performance >= 95; LCP < 2.5 s; CLS < 0.1.
- [ ] seo-copy-check passes with copy.md; llms.txt present.
- [ ] At least one pinned transformation scene that works as the screenshot moment.
- [ ] Any personalization is client-side only: sanitized, written with textContent, nothing sent or stored.
- [ ] All content visible with reduced motion and with JavaScript off; the sticky header never covers headlines on phones.
- [ ] Shareability: screenshot moment readable on a phone, one satisfying scroll transition, one surprise, a rewarding ending, brand visible.

What a brand pass changed in this demo: [demo-notes.md](demo-notes.md).
