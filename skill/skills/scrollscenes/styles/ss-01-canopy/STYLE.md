# SS-01 Canopy

Nature and hospitality cinematic: full-screen landscapes, scroll chapters, ambient mood. **Demo:** Casa Bruma, a fictional jungle eco-lodge.

## Level fit
**L4 Cinematic.** It can go to L5 when the place itself is the luxury product. Below L4 there is no budget for video loops: use stills with parallax, or another style.

**Best for:** lodges, hotels, travel, retreats, restaurants, physical products tied to a place, anything sold through atmosphere.

## Structure
1. Full-bleed hero: poster, then muted looping video; wordmark, one-line promise, scroll cue; a quiet booking link and the sound toggle in the sticky header.
2. Three to five scroll chapters, each a pinned or tall scene with its own background loop and a short headline plus subline.
3. Foreground parallax layers (leaves, mist, particles) for depth, low priority, never over text.
4. Proof section: rooms, products or experiences as stills with short descriptions.
5. The booking scene, the one loud ask, over the closing visual, with the rewarding ending.

## Beats to scenes
- Hook: full-screen landscape video with a one-line promise.
- Tension: a short line about what the visitor is escaping (noise, rush, screens).
- Guide: the place introduces itself through chapters (for a lodge: canopy, river, night).
- Transformation: the mood shifts scene by scene, for example day into firefly night. Good place for the screenshot moment.
- Proof: rooms, experiences, real details (stills with short descriptions).
- CTA: the final booking scene, plus a quiet "Book" link in the sticky header.

## Signature touches
Ideas to start from. Step 5 still asks for ONE signature move that only this brand could own.

- Time of day that follows the visitor's local time.
- Weather or season switch.
- A sound toggle that reveals a hidden layer.
- A map that draws itself between chapters.

## References (look, don't copy)
Explore Primland, Tengile MalaMala, Veluwe Nature Cabins, 100 Lost Species, Breathing with the Forest. The best of these keep Inquire / Book / Shop visible at all times.

## Craft defaults
Only for what the brand does not decide. Sizes are desktop / phone in px. Values and fluid sizes are in [tokens.css](tokens.css), other levels in [design-plan.md](../../references/design-plan.md).

| | Default |
|---|---|
| Fonts | Newsreader or Gambetta, 300 or lighter is allowed at poster size. Text: Hanken Grotesk or Switzer |
| h1 | L4 poster for a place with a big name, 112 / 44. L4 quiet, 56 / 34, or L5 quiet, 40 / 28, for luxury |
| Section padding | 160 / 80, or full-screen scenes |
| Radii | Cards 0 to 4 px, controls 2 to 4 px |
| Motion | Controls 200 ms `--ease-ui`. Scenes 800 to 1600 ms `--ease-scene`, once |

## Pitfalls
- Huge video weight (measured nature pages ranged from about 5 MB to over 300 MB on desktop first load).
- An "enter with sound" gate in front of the content.
- Text lost over bright video without a scrim.
- Chapters that repeat the same layout with no story progression.

## Without video
The style is one passage of time in one place, not a set of clips. It also works with drawn scenes or stills: one landscape drawn once, with several palettes for the hours, and light as the thing that moves. Skip the poster, loop and sound steps. The storyboard is then the asset work itself. See "Drawn scenes" in [build-recipes.md](../../references/build-recipes.md).

## Recipe
1. Pick one passage of time or distance to carry the page (dawn to night, gate to river). Every chapter is a stop on it.
2. Write the chapter headlines so they read as one sentence when put in order. Casa Bruma: "Wake up inside the rainforest", "Then the river calls you down", "After dark, the forest lights itself", "And the lodge leaves a lamp on".
3. Storyboard one still per chapter, in landscape and portrait. Leave a calm, dark area where the text goes.
4. Build with stills first. The page must work and sell before any video is added.
5. Add the hero loop, then chapter loops, in the order the budget allows. On phones, most chapters can stay stills with a slow transform.
6. Put a scrim under every headline. Check contrast against the brightest frame of the loop, not the poster.
7. Keep brand, sound toggle and booking CTA in one fixed header. Give each video a visible pause control.
8. Close on the opening place, changed (the same lodge with a lamp on), with the booking CTA beside it.

**Where the weight goes (L4):** posters, then one hero loop, then lazy chapters. File targets are in [asset-pipeline.md](../../references/asset-pipeline.md).
