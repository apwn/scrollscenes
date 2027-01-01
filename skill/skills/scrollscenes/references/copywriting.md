# Copywriting for story pages

Immersive pages are read in glances while things move. Copy has to land in one or two seconds per scene, and still say what the page sells.

## Six questions, before and after
Dickie Bush answers six questions before he writes a word ([his post](https://x.com/dickiebush/status/1907086428984476010)). They work twice here: as a warm-up, and as the audit before the copy goes to the user for approval.

| Question | A good answer | A sign it is not ready |
|---|---|---|
| **Promise:** what changes for the reader? | One sentence they could repeat to a friend | It describes the product, not the change |
| **Problem:** what goes wrong today? | A moment, with a time, a place or a number | "Teams struggle with..." |
| **Whose problem?** | Words they use for themselves | "Modern businesses", "everyone" |
| **Benefits** | Results they can see or count | A list of features |
| **Emotion:** what should they feel? | One feeling, and the line that causes it | Three feelings, or an adjective in the headline |
| **Next action** | One thing to do now, and what happens after it | Two buttons of the same weight |

1. **Warm-up:** answer all six in the table "Six questions" of `story.md`, in plain words. If you cannot answer one from the brief, ask the user. Do not fill the gap with a guess.
2. Write `copy.md`.
3. **Audit:** put the line that carries each answer in the last column. A question without a line is missing from the page.
4. Run the check, then read the six lines aloud in page order. They should work as a very short pitch.

```bash
node <skill>/scripts/copy-check.mjs scrollscenes                # before approval (Step 4)
node <skill>/scripts/copy-check.mjs scrollscenes --page <url>   # on the built page (Step 8)
```

The script finds missing answers and missing lines. It cannot tell a strong line from a weak one.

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

## Patterns that convert
- **Problem before solution.** Show the moment that goes wrong before the product appears. A benefit means little to a reader who has not recognized the problem yet. The hero may state the promise first; the scene after it is then the problem.
- **Proof directly under the first CTA.** Clerk and Stripe put customer logos right below the hero buttons, where the doubt starts. Use what is true: logos with permission, one short quote with a name, a number with a source, a year. With no proof yet, show the product doing its job there. Never invent proof.
- **The CTA as an input.** If the first step is typing something (a URL, an email, a city), put that field in the hero, as WinAds does. The visitor starts instead of clicking to start. Keep one field, a visible label, and a button that names the result. Skip it when the first step is a choice or a purchase.
- Mark real proof with `data-proof` when it is a picture or an unusual sentence, so `copy-check.mjs` can find it.

## Two conversion anchors
Every level, L1 to L5, asks twice in a fixed place. The sticky button does not replace either one.

1. **In the first 900 px:** one unmistakable main action, in the hero itself. 40 of the 55 measured pages have it there: 9 of 11 at L1 (`raycast`, `resend`, `supabase`, `cursor`, `dub`, `deepgram`, `planetscale`) and 9 of 11 at L5 (`macbook-pro`, `apple-vision-pro`, `polestar`, `nothing-tech`, `bang-olufsen`, `airpods-pro`, `scout-motors`). An art piece is no reason to hide the button.
2. **Right after the peak:** the scene that follows the climax of the second or third act asks, while the feeling is still there. One line that turns the peak into the action, then the button. Not only in a color finale at 95% of the scroll: many visitors never get there.

- Same words in both places, and in the sticky button.
- Put something concrete next to the first one: a number, customer logos, a price or a free tier, as on `cursor`, `clay`, `cal`, `granola` and `rivian`. Only what is true. See "Proof directly under the first CTA".
- The second anchor is a beat, not a banner. It belongs to the scene it follows.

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
- [ ] All six questions have an answer and a line, and `copy-check.mjs` passes.
- [ ] The problem comes before the benefits.
- [ ] Real proof, or the product at work, sits within one screen below the first CTA.
- [ ] One idea per scene; headline plus optional subline only.
- [ ] First screen says what it is and who it is for.
- [ ] Voice is consistent and fits the brand.
- [ ] No invented proof or numbers.
- [ ] CTA wording is identical everywhere and action-oriented.
- [ ] The main action stands in the first 900 px, and again right after the climax.
- [ ] All copy is real HTML text.
