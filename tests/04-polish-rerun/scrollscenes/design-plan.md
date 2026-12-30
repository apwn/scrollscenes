# Design plan: Pullwick polish

- Mode: Polish
- Level: L2, the page's own level
- Style: keeps the page's own
- Signature move: Only Pullwick could do this, because it is the airer that comes down to be loaded and goes up when you pull its cord. The hero becomes a room: ceiling at the top, pine floor along the bottom, a loaded airer on red cord. The sentence that explains the product works it: "Load it at waist height" brings the airer down, "pull the cord" sends it up. The handle in the drawing can also be dragged, and the airer rises as far as the hand goes down, as on a real pulley.
- Quiet parts: everything below the hero. The fade-up on every block goes away and nothing takes its place.

## Color
From brand.md, no new ones.
- Wall #D5E2E0: the room
- Wall lit #EAF1EF: light from a window, folds
- Bottle #163632: outlines, steel, text
- Pine #E3B06D and #C98F45: rails, floor, handle, basket
- Cord #B23A22: the cord, the two phrases that work it, the button
- Cotton #FFFFFF and washing green #7FA8A2 (from the step drawings): washing

## Type
- Display: Epilogue 800, 67 px desktop, 42 px phone, as it is
- Text: Figtree 400, lede 19 px, as it is

## Wireframes

```
DESKTOP                                   PHONE
|== header = ceiling ================|    | header             |
|                      o---------o-o |    | Dry your washing   |
| Dry your washing     |  rails  | | |    | on the ceiling.    |
| on the ceiling.      =========== | |    | lede, [Order yours]|
| lede: _Load it_,     [][shirt][] O |    |== ceiling =========|
| _pull the cord_                    |    |  o---------o-o     |
| [Order yours]          (cat in     |    |  washing     O     |
| From 128               basket)     |    |  cat in basket     |
|######## pine floor ################|    |#### pine floor ####|
```

## Motion
| What | Now | Keep, fix or remove | New value and reason |
|---|---|---|---|
| Hero copy entrance | 1.6 s fade up, headline hidden at first paint | Remove | The headline shows at once |
| Hero art entrance | 1.6 s fade up after 0.6 s | Remove, replaced by the airer | Airer goes from waist height to the ceiling once, 1.2 s, `transition` with `@starting-style`, so a visitor can interrupt it. Shows what the product does |
| Airer up / down | none | New, signature move | transform, 1.2 s, `cubic-bezier(0.45, 0, 0.15, 1)`; follows the hand 1:1 while dragged |
| Washing | none | New, part of the signature move | Swings 2 to 3 degrees from its rail and settles, 1.9 s, once per move |
| Cat | none | New, part of the signature move | Opens its eyes when the washing comes down; opacity 150 ms |
| Phrases in the lede | none | New | Red cord underline, solid for the current position; hover, press, focus |
| Cord handle | none | New | Hover and press; vertical drag |
| Button (3 places) | `transition: all 0.5s`, hover fades the whole button, also on touch, no press, focus or disabled | Fix | Darker cord #962F1B on fine pointers, 150 ms; press moves it 2 px down like a tug, 100 ms; focus ring; disabled |
| Menu links | `transition: all 0.4s`, hover on touch | Fix | color 150 ms, fine pointers only; pressed, focus |
| Fade-up of every block (`.pw-rise`) | 1 s, 40 px, content invisible without JS | Remove | No job, hides copy |
| Size cards hover | jumps to 1.04 with a heavy shadow | Remove | Cards are not links, the hover promises a click |
| Question summary | `transition: all 0.4s`, hover shifts the padding | Fix | color only 150 ms, fine pointers; pressed, focus |
| Question answer | appears at once | Fix | opacity 180 ms with `@starting-style`; no height animation |
| Form fields | browser focus only | Fix | same focus ring as the rest |
| Smooth scroll | also with reduced motion | Fix | only without reduced motion; `scroll-padding-top` for the sticky header |

Reduced motion: the airer changes position at once, no entrance, no swing, no drag easing. Works without JS through two radio inputs; JS adds dragging only.

## Assets and weight
| Asset | Source | Phone | Desktop |
|---|---|---|---|
| Room, airer, washing | inline SVG, drawn by hand | about 3 KB gzip | same |

Expected mobile first load: 70 KB, cap for this level: 500 KB

## Generic-default review
- Would I produce this plan for any similar brief? No. The first idea was a panel with an airer that moves on scroll, which any product page could have. Changed: the product's own instruction sentence is the control.
- Patterns from anti-slop.md in this plan, and why each one stays or goes: the fade-up on every section and the card hover lift go. None are added.
- Could a competitor use it by swapping name and colors? Only another cord-operated ceiling airer.
