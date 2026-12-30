# Copywriting for story pages

Immersive pages are read in glances while things move. Copy has to land in one or two seconds per scene, and still say what the page sells.

## One idea per scene
- Each scene carries exactly one beat and one idea. If a scene needs two ideas, split it or cut one.
- Each scene has a **headline** (the idea) and optionally a **subline** (one supporting detail). Nothing else competes with them.

## Headlines and sublines
- Headline: about 3-9 words, concrete, readable at phone size over the visual.
- Subline: one sentence, under about 20 words, adds a fact, a detail or a feeling the headline doesn't.
- Prefer specific nouns and moments ("At 3:12 AM, checkout breaks") over abstractions ("Seamless reliability").
- Write headlines that make sense as a still in the screenshot moment.
- Keep text as real HTML, never baked into images or video, so it stays selectable, translatable, readable by screen readers and indexable.

## Voice
- Match the protagonist and the brand: calm and sensory for a lodge, direct and a bit wry for a developer tool, warm and funny for a parent newsletter, personal and honest for a personal page.
- Use the words customers use for their problem. Read the product's existing site, reviews or posts first.
- Avoid hype adjectives stacked together, and avoid claims you cannot back up. Never invent testimonials, user counts or results.

## Keeping it selling
- The first screen says what this is and who it is for, even inside a poetic line. A visitor from an ad should understand the offer in 5 seconds.
- Name the product or place early (wordmark plus a plain descriptor).
- Proof scenes use real details: real features, real rooms, real issues, real projects.
- The sticky CTA uses the same words as the final CTA, so the action is always recognizable.
- Price: follow the owner's preference. If prices are left out, make the next step clear instead.

## CTA microcopy
- Use a verb plus the outcome: "Book your stay", "Start free", "Read the letters", "Follow the build".
- Keep it short (2-4 words), specific, and identical across sticky, inline and final CTAs.
- Add a small reassurance near the final CTA only if true ("No card needed", "Free weekly letter").
- Secondary actions are visually quieter links, not competing buttons.

## Scene copy template (copy.md)

```markdown
# <H1: hook headline>
check: <a line that must appear on the page>

## Scene 2 - Tension
Headline: ...
Subline: ...

## Scene 3 - Guide
Headline: ...
Subline: ...

## Scene 4 - Transformation (screenshot moment)
Headline: ...
Subline: ...

## Scene 5 - Proof
Headline: ...

## Scene 6 - CTA and ending
Headline: ...
CTA: ...
```

Also write down here, with `check:` where the words must appear: button and form texts (label, errors, success), step titles inside a pinned scene, FAQ questions and answers.

Headline plus subline is the rule for story scenes. A facts scene (rooms, prices, what is in each issue) may hold a list or table. Never drop a fact people need to keep a scene short.

`scripts/seo-copy-check.mjs --copy` verifies the H1, every `Headline:`, `Subline:`, `CTA:` and `check:` line, and quoted lines against the raw HTML. Scene headings are labels and are skipped.

## Copy checklist
- [ ] One idea per scene; headline plus optional subline only.
- [ ] First screen says what it is and who it is for.
- [ ] Voice is consistent and fits the brand.
- [ ] No invented proof or numbers.
- [ ] CTA wording is identical everywhere and action-oriented.
- [ ] All copy is real HTML text.
