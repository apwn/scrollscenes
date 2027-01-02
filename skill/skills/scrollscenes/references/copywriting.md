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
- **The h1 states the promise:** it names the reader and what they get. The brand name alone is a label, and it already stands in the header.

  | Only the name | A promise |
  |---|---|
  | Harbour Letter | One letter a week for people who miss the water |
  | Welcome to Loft & Line | Dry your washing on the ceiling and get your floor back |

  `content-check.mjs` warns when the h1 is only the name (`brand-h1`). It cannot tell a strong promise from a weak one.
- Few words in the hero: headline, one line, the action. What does not fit there is a later scene.
- Name the product or place early (wordmark plus a plain descriptor).
- Proof scenes use real details: real features, real rooms, real issues, real projects.
- The quiet link in the header uses the same words as the main ask, so the action is always recognizable.
- Price: follow the owner's preference. If prices are left out, make the next step clear instead.

## Patterns that convert
- **Problem before solution.** Show the moment that goes wrong before the product appears. A benefit means little to a reader who has not recognized the problem yet. The hero may state the promise first; the scene after it is then the problem.
- **Proof directly under the first CTA.** Clerk and Stripe put customer logos right below the hero buttons, where the doubt starts. Use what is true: logos with permission, one short quote with a name, a number with a source, a year. With no proof yet, show the product doing its job there. Never invent proof.
- **The CTA as an input.** If the first step is typing something (a URL, an email, a city), put that field in the hero, as WinAds does. It is then the one loud ask. The visitor starts instead of clicking to start. Keep one field, a visible label, and a button that names the result. Skip it when the first step is a choice or a purchase.
- Mark real proof with `data-proof` when it is a picture or an unusual sentence, so `copy-check.mjs` can find it.

## One ask, one quiet repeat
The main ask (sign up, follow, buy, book, unlock) lives in **one clear place**. A page that asks in the header, the hero, the finale and the FAQ reads as pushy, and no single place feels like the moment to act.

- **One loud ask:** the filled button or the form. Once on the page.
- **At most one quiet repeat:** a plain text link, best in the sticky header, which leads to the same place. It keeps the action in reach from first paint to the footer, so a visitor who is ready never has to search. A link in the footer does not count.
- **Everything else stays silent.** FAQ answers, proof and scenes in between do not ask again. Secondary actions are text links with other words.

**Where the loud ask goes.** Choose one and write it in `story.md`:

| Place | When | The header link |
|---|---|---|
| **In the hero** | The visitor knows the product type, or the first step is an input (L1, L2, most SaaS) | Leads back up to it |
| **Right after the peak** | The story has to earn it: a follow, a reservation, a launch (most of L3 to L5) | Leads down to it, and is the action on the first screen |

- The first screen always offers the action: the loud ask itself, or the quiet link. Do not add a second button to get there.
- After the peak means in the scene that follows the climax, while the feeling is still there. Not only at 95% of the scroll: many visitors never get there. It is a beat of the story, not a banner.
- Both use the same words.
- Something concrete stands next to the loud ask: a number, customer logos, a price or a free tier. Only what is true. See "Proof directly under the first CTA".

`content-check.mjs` counts the places and warns from the second loud one, and from the second quiet one. A reason to keep two, such as a very long comparison page, goes into `qa-notes.md` as a waiver.

## CTA microcopy
- Use a verb plus the outcome: "Book your stay", "Start free", "Read the letters", "Follow the build".
- Keep it short (2-4 words), specific, and identical in the main ask and its quiet repeat.
- Add a small reassurance near the main ask only if true ("No card needed", "Free weekly letter").
- Secondary actions are visually quieter links, not competing buttons.

## Promise only what is set up
- The thank-you page and the success message say what really happens next. "Check your inbox" only if a mail is sent, and you have seen it arrive.
- Is the welcome mail switched off or not wired? "You're on the list. The next letter comes on Tuesday."
- No "free with signup" for something anyone can read without it. Say what the signup adds: "Every issue is public. Sign up to get it on Tuesday morning."
- Not connected yet? Say so on the page: "This is a preview. Nothing is sent."

`content-check.mjs` compares such lines with the form's address (`promise`): a placeholder behind a promise fails, an empty action warns. It cannot see whether a mail arrives, or whether content is already public. Check both by hand.

## Placeholders
One mark for everything that is still open: **`TODO:` and what is missing**, as in `TODO: price per night, from Ana`. No TBD, "xxx", lorem ipsum or invented stand-in. List them in `qa-notes.md`, "Open before launch", and tell the user before anything ships. `content-check.mjs` finds them in the text, the attributes, `llms.txt` and the sitemap (`leftover`, must-pass), in comments (warning), and example.com wherever the real domain belongs.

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
- [ ] First screen says what it is and who it is for. The h1 is a promise, not the brand name.
- [ ] No promise of a mail, download or access that is not set up. No "free with signup" for public content.
- [ ] Voice is consistent and fits the brand.
- [ ] No invented proof or numbers.
- [ ] Newsletter or content site: the list in [newsletters.md](newsletters.md).
- [ ] CTA wording is identical everywhere and action-oriented.
- [ ] The main ask stands in one place, with at most one quiet text link that repeats it. The first screen offers one of the two.
- [ ] All copy is real HTML text.
