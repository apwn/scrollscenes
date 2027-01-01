# SS-03 World

Explorable 2.5D world: one scene, several objects, each object a chapter. **Demo:** The Jungle Desk.

## Level fit
**L3 Story.** Light 3D or a denser world moves it to L4. It is a poor fit for L1 and L2, where visitors want the answer without exploring.

**Best for:** personal sites, portfolios, studios, creator pages, "about" pages with a point of view.

## Structure
1. One establishing view of a world (a desk, a room, a street, an island) in 2.5D layers or light 3D.
2. Objects in the world are chapters; clicking or tapping one opens a panel with real HTML text.
3. A visible progress hint ("2 / 6 explored") so visitors know there is more.
4. A reward when everything has been explored (stamp, hidden note, secret card).
5. The ask (follow, subscribe, contact) stands in the reward, and is reachable at any time through a quiet link.

**Two forms.** The *room* above, with objects to open, or the *walk*: one long street, coast or workshop that moves sideways or opens as the visitor scrolls. The walk needs no clicks, dock or counter. A character or object travels through it, and each stop is a chapter. Choose the walk when there is one path to tell, and the room when there are several equal topics.

## Beats to scenes
- The beats are placed in space instead of only in scroll order. Each object is a chapter.
- Hook: the whole world in one view, with a hint to explore.
- Tension and guide: objects that show the "before" and the turning point.
- Transformation: an object that reveals the change (for example a notebook where a vow writes itself). Good screenshot moment.
- Proof: objects that open real projects or work.
- CTA: the payoff object (subscribe, follow), plus a reward for exploring everything.

## Signature touches
Ideas to start from. Step 5 still asks for ONE signature move that only this brand could own.

- Lighting that follows real local time.
- Handwritten text that inks itself.
- Objects that react to the pointer.
- A clock or note that changes with the time of day.

## References (look, don't copy)
explorable illustrated worlds and room scenes such as The Manor and Paodao.

## Craft defaults
Only for what the brand does not decide. Sizes are desktop / phone in px. Values and fluid sizes are in [tokens.css](tokens.css), other levels in [design-plan.md](../../references/design-plan.md).

| | Default |
|---|---|
| Fonts | Newsreader or Source Serif 4. Text: Switzer or General Sans |
| h1 | L3, 48 / 32 |
| Section padding | 112 / 56, or full-screen scenes |
| Radii | 4 to 8 px for cards and controls |
| Motion | Controls 180 ms `--ease-ui`. Reveals 350 ms, 80 ms apart, `--ease-camera` |

## Pitfalls
- Visitors who don't realize objects are clickable.
- Content hidden inside interactions and missing from the HTML (keep every chapter's text in the DOM, even if visually inside a panel).
- Keyboard users locked out.
- Heavy 3D on phones. Always offer a linear "read it as a page" path.

## Recipe
1. List the real things this person or brand owns or makes. Pick four to six that can sit in one place. Each becomes a chapter.
2. Order them as a story anyway. Most visitors scroll straight through, so the scroll path must work without a single click.
3. Storyboard the establishing view with three separate layers: background, midground, foreground. The camera can then move through it.
4. Build the page as ordinary sections with headings first. Then add the camera: `transform` on the layers, driven by scroll.
5. Add a dock with one real link per object and a visible count ("2 / 6 explored"). It is the keyboard path and the progress hint.
6. On phones, compose a portrait version with its own layers. Do not crop the desktop scene.
7. Give one object the best moment and make it the screenshot (the notebook that writes itself). Offer a replay.
8. Put the reward for exploring everything inside the card that holds the ask, in a slot that never covers text.

Quote real people word for word, with a source. Never generate a real person's face.

Motion values from the demo's brand are in [tokens.css](tokens.css).
