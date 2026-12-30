# SS-02 Premiere

Cinematic product story: a lit stage where the real product breaks, works and resolves as you scroll. **Demo:** BugOtter, "The Night Watch".

## Level fit
**L2 to L3.** Use L2 when the story is carried by real UI and one illustrated character. Use L3 when it has several illustrated scenes. The chosen level sets the budget.

**Best for:** SaaS, apps, developer tools, AI products.

## Structure
1. Dark or studio-lit stage with the product as the hero object; bold display type.
2. Problem scene where the product or page shows the pain (a glitch, a messy state, a slow flow).
3. Product reveal: real UI builds up piece by piece as the visitor scrolls; callouts point at real features.
4. Transformation: the problem resolves live; before/after toggle or interactive moment.
5. Proof: real outputs, integrations, supported platforms.
6. Ending callback plus CTA (start, install command, trial).

## Beats to scenes
- Hook: the product in its best state, or the moment before something breaks.
- Tension: the page or product visibly shows the problem (for example a UI that glitches at a specific time).
- Guide: the product appears and starts working, shown as real UI, not stock art.
- Transformation: the problem is fixed live as the visitor scrolls; the broken element heals. Usually the screenshot moment.
- Proof: real outputs, logs, before/after states, integrations.
- CTA: start / install / try, with an ending callback (a log, a replay button).

## Signature touches
Ideas to start from. Step 5 still asks for ONE signature move that only this brand could own.

- The landing page itself breaks and is repaired during the scroll.
- A mascot that follows or plays with the cursor (desktop only, off with reduced motion).
- A live terminal or log that types the real flow.
- A replay button at the end.

## References (look, don't copy)
Oryzo AI (studio-lit product stage, callout rings), Why Zero (continuous narrative pacing, interactive UI inside the story), Apple AirPods Pro product pages (scroll-controlled product film).

## Craft defaults
Only for what the brand does not decide. Sizes are desktop / phone in px. Values and fluid sizes are in [tokens.css](tokens.css), other levels in [design-plan.md](../../references/design-plan.md).

| | Default |
|---|---|
| Fonts | Bricolage Grotesque, 600 to 800. Text: the same, or Switzer. Geist Mono for logs and numbers |
| h1 | L2, 72 / 36, heavy. The calm L1 version: 52 / 32 |
| Section padding | 144 / 64 (L1: 128 / 64) |
| Radii | Cards 12 to 16 px, controls 12 px or a pill |
| Motion | Controls 150 ms `--ease-ui`. Stage 900 ms, the character arrives in 1200 and leaves in 700 ms |

## Pitfalls
- Fake UI that does not match the real product.
- 3D scenes that tank mobile performance.
- Scroll-jacking that traps the visitor.
- Jokes that hide what the product does.
- CTA hidden until the end.

## Recipe
1. Find the product's worst real moment and give it a time and a place ("3:12 AM, checkout is failing").
2. Choose one real UI object to break and repair (a card, a chart, an inbox). Build it in HTML from the real product.
3. Give the page a state that every part reads, for example `calm`, `broken`, `fixing`, `fixed`. Sky, character, status pill and the UI object all follow it, so they never disagree.
4. Tie the state to scroll position, and let visitors trigger it by hand too (break it, apply the fix, replay).
5. Let the light tell the time: move the brand's own dark ground to its light ground by the end.
6. Let the brand's mascot or product do the acting. Do not invent a character when the brand has one.
7. Keep a status line in the header ("3:14 AM, Claude is on it") beside the CTA, so the story and the offer stay visible together.
8. Check the plot against the product: order of events, timings, prices. A story that contradicts the product loses the sale.

Motion values measured on the demo's brand are in [tokens.css](tokens.css).

## Calm version (L1)
Use this when the page must stay L1 Clear, for example a developer tool whose visitors arrive to compare and decide quickly.
- Keep the story: the worst real moment, the product that catches it, the fix, the ending callback.
- No pinned stage and no state tied to the scroll. The scene changes when the visitor presses a control ("Make the first edit", "Replay"), plus one short move when it comes into view.
- Light hero with the headline, the offer and the CTA first. The dark stage, if the brand has one, is one scene below.
- Merge tension, guide and transformation into one scene with states, so the page stays short.
- Check the plot against how the product really works: a tool that checks before a deploy must not be staged as fixing a failure while it happens.
- Ask the client for the product's real output. If there is none, label the sample as an illustrative example.

## Checks for this style
- [ ] The UI shown matches the real product, or is labelled as an illustration.
- [ ] Every state of the scene (calm, broken, fixing, fixed) was screenshotted and looked at.
- [ ] The CTA is visible in every state.
- [ ] At L1: nothing pinned, nothing scrubbed by scroll.
