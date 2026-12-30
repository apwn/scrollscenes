# Design plan: Pullwick, hero polish

- Mode: Polish
- Level: L2, the page's own. Consumer product with personality, no video.
- Style: keeps the page's own
- Signature move: Only Pullwick could do this, because its product is a cord that trades floor for ceiling. The hero becomes a room: the header is the ceiling, a pine strip is the floor. The loaded airer is hoisted once on arrival and uncovers a chair and a cat. The red cord then stays usable: press it and the washing comes down, press again and it goes up. As on a real pulley, the cord moves the opposite way.
- Quiet parts: everything below the hero. Reveals are removed, not restyled. The headline does not move.

## Wireframe
```
PHONE 390                  DESKTOP 1440
+--------------------+     +--------------------------------------------+
| wordmark     [CTA] |     | wordmark        nav                  [CTA] |
| H1 three lines     |     |=ceiling====================o=======o====o==|
| lede               |     | H1 three lines        |  rails + washing |  |
| [CTA] note         |     | lede                  |                  |  |
|=ceiling==o====o==o=|     | [CTA]                 |  chair    cat  cord|
| washing      cord  |     | note                  |                    |
|_chair__cat_________|     |_floor______________________________________|
+--------------------+     +--------------------------------------------+
```

## Existing motion and states
| What exists | Decision | Reason |
|---|---|---|
| `.pw-hero__copy`, `.pw-hero__art` fade up, 1.6 s, art after 0.6 s | remove | Delays the headline for no reason |
| `.pw-rise` on 16 blocks, 1 s fade up | remove | One effect everywhere has no job. Without JS it hid the page |
| `.pw-btn` `transition: all 0.5s`, hover to 85% opacity | fix | Slow, fades the label too, sticks after a tap, no press or focus style |
| `.pw-nav a` `transition: all 0.4s` | fix | Color only, 150 ms, fine pointers only |
| `.pw-card:hover` scale and heavy shadow | remove | The card is not a link, so it promises a click that does nothing |
| `.pw-q summary` padding slides, `transition: all` | fix | Moves layout. Keep the color change |
| `html` smooth scroll | fix | Off with reduced motion |

## Motion
| What moves | Why | Trigger | Property | Duration and easing | With reduced motion |
|---|---|---|---|---|---|
| Airer and washing | Shows what the product does: floor back | Once on arrival, then the cord button | transform | 1.2 s, cubic-bezier(0.5, 0, 0.2, 1) | Starts raised, switches at once |
| Cord handle, opposite way | Cause and effect | Same | transform | Same | Same |
| Washing sways | Weight; one settle, no loop | Same | transform (rotate, 3 degrees at most) | 1.7 s, once | None |
| Cat lifts its head while the washing is low | The surprise, and a reason to try the cord | Same | transform, opacity | 0.15 s, ease-out | Instant |
| Cord gives a little on hover and press | Shows it can be pulled | Pointer, press | translate | 0.15 s, ease-out | None |
| Button darkens, sinks on press | Answers the action | Hover, press | background-color, transform | 0.15 s, ease-out | Color only |

## Weight
Inline SVG and CSS, 2 KB gzipped (measured). No new file. Page is 62 KB now, cap 500 KB, allowed extra 100 KB.

## Review
- Any similar brief? A product drawing beside a headline, yes. A room with the header as its ceiling and a working red cord, no: it needs this product.
