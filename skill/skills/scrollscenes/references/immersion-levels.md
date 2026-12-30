# Immersion levels

**Clarity and conversions always come first.** Immersion is a dial set by the niche. It is never a reason to hide the offer.

| Level | Name | Typical niches | Motion | Styles that fit |
|---|---|---|---|---|
| L1 | Clear | SaaS, dev tools, utilities | Micro-UI animations only; CTA above the fold | SS-05 (calm version) |
| L2 | Lively | SaaS with personality (for example Serpkin) | Product-workflow animations plus scroll reveals | SS-05, SS-02 |
| L3 | Story | Founders, creators, newsletters, personal pages | Scroll-driven narrative and illustrated scenes | SS-03, SS-04, SS-02 |
| L4 | Cinematic | Hospitality, consumer brands, places | Video loops or scrub, full-bleed scenes | SS-01, SS-03 |
| L5 | Art piece | Luxury, culture, flagship launches | Experimental: painted, 3D, optional sound | SS-06, SS-01 |

## Pick the level
1. Start from the niche in the table.
2. Move **down** one level if visitors arrive to compare, look something up or buy quickly, if most traffic is paid search, or if the page has to rank for many queries.
3. Move **up** one level only if the product is bought for how it feels and there is real material to show.
4. State the choice and the reason in one or two sentences. Example: "Serpkin is a developer SaaS with personality, so L2: product-workflow animations and scroll reveals, no video."
5. If the user wants more spectacle than the niche supports, say so and recommend the level that converts. Then follow their decision.
6. If the user wants **less** spectacle than the style usually carries, or names a level and a style that do not match (for example L1 with SS-02), keep both and apply the precedence rule below.

## When level and style disagree
**The level decides how things move and how much they weigh. The style decides what is shown and in what order.**
- A style rated above the level keeps its scenes, order and signature idea, but drops pinned, scroll-scrubbed or looping motion for the calm version of the same idea: a state changed by a button or a control, plus at most one short move when the scene comes into view.
- A style rated below the level keeps its calm motion; the level may add atmosphere (light, texture, scale), not weight for its own sake.
- Write the adaptation in `design-plan.md` under Level or Style. `plan-check.mjs` warns when the pair is outside the style's rating and the plan does not explain it.

**Micro-UI animations (L1)** means: small changes inside a component (a state, a highlight, a copied label, a line typed), started by the visitor or once when it comes into view, each under about 800 ms, nothing pinned and nothing tied to the scroll position. The one signature move may be a little longer, up to 1.6 s, as motion-rules.md allows.

Hotels sit between L4 and L5. Use L4 when booking is the main job, which is the normal case. Use L5 when the page launches or repositions the place.

Level is about atmosphere and pacing, not about file types. L4 and L5 work with photos, video or drawn scenes.

## Guardrails at every level
- **Three seconds:** the headline and the offer are readable within 3 seconds of landing. No intro loader, no enter gate, no animation that delays the headline.
- **Persistent CTA:** the one conversion action is visible from first paint to the footer.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, all content shows in its final state.
- **No scroll-jacking:** never intercept the wheel or touch. Pin with `position: sticky`.
- **Sound** is off and not downloaded until the visitor asks for it.
- **Weight:** the budget below.

## Budget per level

This is the only budget table in the skill. `scripts/weight-check.mjs --level L1..L5` enforces it. 1 MB = 1024 KB, measured with a cold cache.

| Level | Mobile first load: target | Mobile first load: cap | Mobile full scroll: cap | Desktop first load: target | Desktop full scroll: cap | Lighthouse mobile performance |
|---|---|---|---|---|---|---|
| L1 | 200 KB | 300 KB | 600 KB | 500 KB | 1 MB | ≥ 95 |
| L2 | 200 KB | 500 KB | 1 MB | 500 KB | 1.5 MB | ≥ 95 |
| L3 | 750 KB | 1 MB | 2 MB | 2 MB | 4 MB | ≥ 90 |
| L4 | 1 MB | 1.5 MB | 3 MB | 3 MB | 6 MB | ≥ 90 |
| L5 | 1 MB | 1.5 MB | 3 MB | 3 MB | 6 MB | ≥ 90 |

- **Cap** is a hard fail. **Target** is a warning: explain it or fix it.
- **Fonts have a soft cap inside the budget** (mobile first load, a warning): **120 KB at L1 and L2, 200 KB at L3 to L5.** Two or three subset files at 15 to 45 KB each fit with room to spare; the higher cap leaves space for one large display face. Fonts are the weight nobody notices: 11 of the 20 measured reference pages load more than 150 KB of them, and 6 more than 300 KB. Aim lower: the budget per level in [build-recipes.md](build-recipes.md) is 60 to 150 KB, and craft-lint warns there. Over the cap, subset first, then drop a weight or an axis, then a family. If the brand's own font cannot get smaller, keep it and waive the warning with that reason.
- L5 gets no more weight than L4. An art piece earns its effect from craft, not from megabytes.
- Anything a visitor starts on purpose (sound, a full film) may load after that action. The check does not trigger it, so report its size separately.
- At every level: LCP under 2.5 s on mobile, CLS under 0.1.
- Lighthouse at every level: Accessibility ≥ 95, Best Practices ≥ 95, SEO 100.
- Award-winning and luxury sites are often far heavier than these caps: of 20 measured reference pages (30 Dec 2026), the L4 median mobile first load was about 15 MB and the L5 median about 4.7 MB, against caps of 1.5 MB. Borrow their craft, never their weight.
- A level's budget is never raised to fit a design. Cut the design, or choose another level for reasons other than weight.

**Existing pages.** Upgrade, Overhaul and New must meet the budget. In Polish mode you do not own the whole page: measure it before you start, stay under the cap if it was under, and add no more than 100 KB to the mobile first load. If the page was already over the cap, do not make it heavier, and tell the user what causes the weight.
