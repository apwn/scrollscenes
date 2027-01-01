# Story framework for immersive pages

An immersive page is a short film the visitor plays by scrolling. Like any short film it needs someone to follow, something at stake, a turn, and an ending that pays off. Write this before picking a style.

## Step 1: the story core (story.md)

| Element | Question to answer | Example (fictional jungle lodge demo) |
|---|---|---|
| Protagonist | Who does the visitor follow or become? | A tired couple who need to disappear for a few days |
| Stakes | What is wrong, missing or at risk? Concrete beats abstract. | Another holiday spent answering email by the pool |
| Turn | What changes, and what causes it? | They arrive and the forest takes over: canopy, river, night |
| Payoff | How does it end, and what do they get? | Waking up inside the rainforest, with nothing to check |
| Screenshot moment | Which single frame would someone post? Describe it exactly. | Night chapter: fireflies over the river, headline "After dark, the forest lights itself" |
| Centerpiece (L2 to L5) | Which one monumental element or world fills the page, and what happens to it in 3 to 5 steps? | The river seen from the canopy: morning mist, noon heat, rain, night with fireflies |
| Rewarding ending | What rewards reaching the bottom? | A last look at the lodge with a lamp on, then "Your side of the forest is ready" and the booking CTA |

Rules:
- One protagonist, one through-line. If a scene does not move the story, cut it.
- The stakes must be understandable in the first screen.
- The screenshot moment must work as a still, with its headline visible, at phone size.
- The ending calls back to the opening (same place, time, object or line, changed).

## The centerpiece: one world, 3 to 5 transformations
**Every L2 to L5 page is built around one monumental element or world**, and scrolling changes it. Name it in `story.md`, repeat it in `design-plan.md`:
```
- Centerpiece: a paper wall that covers the whole screen, with the real house behind it
- Transformations, 3 to 5:
  1. 0%: the wall is closed and carries the headline
  2. 20%: it tears from the lower right, daylight comes through
  3. 45%: the wall is gone, the house stands in the evening sun
  4. 80%: the lamp goes on, the door is the button
```
- **Monumental:** it fills at least half of the first screen and comes back larger at the climax. An icon, a card or a floating mock-up is not a centerpiece.
- **A thing or a place, not a topic.** "Trust" is a topic. "The vault door" is a centerpiece.
- **A transformation changes what you see:** light, state, scale, material, season, inside to outside. Text that fades in beside a still picture is not one.
- **At L2 it can be the product:** one large piece of real UI that is rebuilt, sorted or repaired by the scroll. Not six small ones. For a newsletter or docs it is one real issue or page, large enough to read, that is opened, sorted or folded by the scroll.
- **The climax is the strongest frame, in the same material as the rest.** If the hero is a photograph, the climax is one too. Plan its picture first, not last: a page that runs out of plates ends in line art, and the gate fails it.
- **It stays on the phone.** Plan every section at 390 px first: the visual stands behind the text, or is held above it. The desktop then gives it more room. Not "the columns fold and it leaves".
- L1 pages do not need one. They need to be clear.

### Three stories, one of them light
The three directions of Step 5 are three stories about the same offer, and **at least one is told at L2**. A light story is not a shorter L4 story. It has the same parts at a smaller size:

| | L2 Lively | L3 and up |
|---|---|---|
| Protagonist | The reader, in their own week | A person, place or object to follow |
| Stakes | One small, familiar annoyance | Something that could be lost |
| Centerpiece | The product itself, large and real | A world |
| Turn | The product does its job in front of you | The world changes |
| Fun | One or two touches from the product, such as a plane folded from the issue | Carried by the scenes |
| Reading | The offer and a real sample on the first two screens | The offer on the first screen, the sample later |

Write one line under each: "L2 fits because...". The reason is about **conversion and readability**: what the visitor understands, reads or does sooner. Newsletters, docs and content-heavy offers stay at L2 or L3, and going higher needs a stated reason. See [immersion-levels.md](immersion-levels.md), "A lighter direction in every set".

**Banned from L2 up: stacks of explanatory sections.** Heading, text, three cards. Heading, text, picture on the right. Heading, text, three cards. Every check can pass on such a page, and nobody remembers it.

| Explains | Shows |
|---|---|
| "Fast setup", with three numbered cards | The setup runs on the page, and is done before the reader is |
| "Loved by hosts", with a grid of quotes | One guest's day, one line at each hour |
| "Before and after", as two columns of bullets | The old page is torn off the new one |
| Six feature cards with icons | One product, six things that happen to it |

Test: take away all text except the h1. Can you still tell what happens? If the page goes blank, it explains. At most one scene in four may be mainly text. FAQ, prices and legal facts are lists, and may look like lists. But a list that stands in a scene on the desktop keeps that scene on the phone. Moves with ready code: [recipes](../recipes/README.md).

## Step 2: the spine and the thread

**Spine.** Write the h1 and every h2 in order, one per line. Read them aloud as one story. Then join each line to the one before it:
- **so, but, then, until, because:** the line follows from the last one. Good.
- **and, also:** it is only the next item. Reorder it, merge it or cut it.

| Weak | Strong |
|---|---|
| Rooms for every guest | The road ends at the river |
| *and* Fine dining | *so* the last hour is by boat |
| *and* Our spa | *then* your phone loses its signal |
| *and* Book now | *until* you stop looking for it |

If the spine and the beat order below disagree, the spine wins: a turn that comes before the guide is fine if the lines join better. A FAQ or a list of facts may sit outside the spine, near the end.

The spine alone should tell the story to someone who reads only headings. Search engines and many visitors do exactly that.

**Travelling thread.** Choose one object, person or record from the hero and carry it through the page. It comes back **changed** at the turn and again at the end: a lamp that is off, then lit; an empty ledger line, then filled. The change shows the story without words.

**Signature move on the turn.** The strongest moment of the page belongs where the story turns. If it sits in the hero because it looks good there, the rest of the page goes downhill.

Facts must be true. For a real brand, stakes and turn come from the audit, reviews or the user. Do not invent a founder story.

## Step 3: map beats to scroll scenes

Six beats. Small pages can merge beats; long pages can split one beat into two scenes. Do not add scenes that carry no beat.

| Beat | Job | What the visitor should feel | Typical scroll position |
|---|---|---|---|
| 1. Hook | Open on the most striking image, state the promise, hint at the stakes | "I want to see more" | First screen |
| 2. Tension / problem | Show the stakes: the before state, the pain, the longing | Recognition | 15-35% |
| 3. Guide | Introduce the product, place or person as the thing that helps | Curiosity, trust | 35-50% |
| 4. Transformation | The turn: show the change happening, ideally with the signature move | Delight, surprise | 50-75% (often the screenshot moment) |
| 5. Proof | Evidence it is real: product details, rooms, real issues, real projects, numbers you can back up | Belief | 75-90% |
| 6. CTA | Ask for the one action, with the rewarding ending beside it | "I'll do it" | One place: the hero, or right after the peak. A quiet link in the header throughout |

**The page asks once.** The story earns the click in one clear place, and a quiet text link in the sticky header makes sure the click is always possible. No second button in the hero, the finale or the FAQ. Which place to choose: [copywriting.md](copywriting.md), "One ask, one quiet repeat". When the ask stands earlier, the ending gives its reward without asking again.

### The second act
**The page has to perform again after the middle.** The usual failure: everything theatrical happens in the opening pin, and from 40% down the page explains in stacked cards. Good pages do not stop there: of 55 measured pages in the directory, 46 still have animations running between 40% and 100% of the scroll.

Plan this scene in `story.md` before you plan the hero's details:

| Level | What has to be there | Seen on |
|---|---|---|
| L1, L2 | At least **two live product demos** in the middle third that answer a press. Not a static feature grid. One of them sits past 50% | `raycast`, `resend`, `supabase`, `family`, `rive`, `framer`, `subframe`. 19 of the 22 pages at L1 and L2 still animate past 40% |
| L3 | Held or kinetic scenes on **most of the way from 50% to 85%**. Held pictures and text beats alternate down to the footer | No L3 page passed on both screens, see below. Take the held stage of `white-desert` and make it shorter |
| L4, L5 | Held or kinetic scenes on **most of the way from 50% to 85%**: one long stage, or several scenes in a row | `white-desert`, `onsen-spa`, `scout-motors`, `tengile` |

- **One moment is not an act.** A level picker at 74%, or a color finale at 84%, with stacked sections before it, is a thin second act.
- **The L4 and L5 pages above were measured** with `ambition-check.mjs` on 1 January 2027, with any cookie notice left open. Each performs in at least three of the five windows on both screens. That is all it says: every one of them fails another ambition check. Sites change, so look again before you borrow.

  | Page | Desktop | Phone | What performs |
  |---|---|---|---|
  | `white-desert`, L4 | 3 of 5 | 5 of 5 | One held stage: the camps pass sideways over the ice, then a wall of ice takes the screen |
  | `onsen-spa`, L4 | 5 of 5 | 5 of 5 | Films and a changing ground, then a held journey from Tokyo to the snow |
  | `scout-motors`, L5 | 3 of 5 | 5 of 5 | A held film: the truck drives towards you, then the evening sky opens |
  | `tengile`, L4 | 4 of 5 | 4 of 5 | No held stage: a slideshow, photos that drift apart, a moving strip of portraits |

- **A famous page is no proof.** Of the L3 pages in the directory, none that we could measure passes on both screens. The nearest is `koto`, with a stage held from 50% to 68%, on the desktop only. The L1 and L2 pages show the kind of demo. This check was not run on them.
- **It carries a beat,** usually the transformation or the proof. It is the centerpiece in a later state, or a frame that holds while the facts pass. It is not a second signature move.
- **Merge before you add.** Three sections that explain one thing become one scene that shows it.
- **On the phone first.** Plan it at 390 px. A frame that is held on the desktop and turns into a list on the phone is missing.
- Text that fades in, parallax and hover effects do not count. A FAQ does not either.
- Ready code: [chapter-sticky-split](../recipes/chapter-sticky-split.md), [interactive-product-bento](../recipes/interactive-product-bento.md), [ambient-clip-wall](../recipes/ambient-clip-wall.md).

`ambition-check.mjs` measures it from L2 up, on both screens, and warns when 50% to 85% is static or thin: it cuts the stretch into five equal windows, and at least three have to be held, change or answer a press. Two demos at L1 and L2 are your job to count.

## How each style applies the beats

Each style's own beat mapping is in its folder: `styles/ss-NN-name/STYLE.md`, section "Beats to scenes". Pick from [styles/index.md](../styles/index.md).

## Story checklist
- [ ] story.md names protagonist, stakes, turn, payoff, screenshot moment and rewarding ending.
- [ ] Every scene maps to a beat; no decorative scene without a beat.
- [ ] The spine reads as one story, with no "and" or "also" between scenes.
- [ ] The thread appears in the hero, at the turn and at the end, changed each time.
- [ ] The signature move sits on the turn.
- [ ] Second act: on most of the way from 50% to 85% something is held, changes or can be used. L1 and L2: two live demos in the middle third.
- [ ] One loud ask, in the hero or right after the peak, and at most one quiet text link that repeats it.
- [ ] L2 to L5: one centerpiece with 3 to 5 transformations, the same in story.md and design-plan.md.
- [ ] One of the three directions is L2, and each says why its level fits, by conversion and readability.
- [ ] No stack of explanatory sections: with the text removed, the page still shows what happens.
- [ ] The stakes are clear on the first screen.
- [ ] The screenshot moment is identified by scene and looks good as a phone-size still.
- [ ] The ending calls back to the opening. It sits next to the ask if the ask is there, and asks nothing otherwise.
