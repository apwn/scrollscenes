# Design plan: Hotel Duesere

- Mode: Overhaul
- Level: L4 Cinematic. A hotel is bought for how it feels, so it earns full-bleed scenes. Not L5: the job is sending dates, and the skill keeps L5 for launches. The scenes are drawn in code, so the page can look like L5 and weigh like L2.
- Style: SS-01 Canopy. The story is a place, and one passage of time (one evening) carries every scene. Its video loops are replaced by drawn layers with changing light.
- Signature move: Only Hotel Duesere could do this, because the sun passes behind the hole in Monte Orbo 33 minutes after it has set and shines on the house for eleven minutes. In scene 3 the scroll moves the sun behind the Eye; a thin ray crosses the lake, finds the house and opens into a wide beam, and everything it touches turns from blue back to its evening colors, until the house is yellow again. Scrolling back closes the Eye.
- Quiet parts: scenes 5 to 9 have still drawings on flat grounds. Only the shutters open, and the boat crosses once. No reveal on text anywhere.

## Color
- House yellow #F0B13C: evening sky, the facade section, the button on dark grounds
- Shutter green #17443D: text on yellow, shutters, the button on light grounds, the bell section
- Deep lake #14222B: dusk and night
- Lake #2F6470: water, the way here
- Roof wine #7C2A36: roof, the two suns, errors on light ground
- Plaster #FBF3E1: reading ground and text on dark

## Type
- Display: Young Serif 400, h1 116px on desktop and 58px on phones, h2 72px and 40px, tracking -0.02em, line height 0.98 to 1.05. Its old-style figures make the times look set by a printer.
- Text: Commissioner 400 and 600, 18px and 17px, line height 1.55.

## Wireframes
```
HERO, PHONE 390                HERO, DESKTOP 1440
+--------------------+         +------------------------------------------+
| DUESERE      [CTA] |         | DUESERE     House Rooms Way here   [CTA] |
| Where the          |         | Where the sun            o sun, sinks    |
| sun sets           |         | sets twice             /\                |
| twice              |         | subline              /  o\  the Eye      |
| subline      o sun |         | [CTA]              /      \__            |
|          /\        |         | house on quay ~~~~~~ lake ~~~~~~~        |
|  ~~~~~ / o \ ~~~~~ |         +------------------------------------------+
| house, full width  |
+--------------------+
SCENE 3, SCREENSHOT MOMENT     (sticky, hold 40%)
+--------------------+         +------------------------------------------+
| At 20:31 the       |         | At 20:31 the             /\              |
| mountain opens     |         | mountain opens         /  *\ sun in Eye  |
| its eye            |         | its eye            __/ ///  \            |
|          / * \     |         | subline       ____/////                  |
|  ~~~~~ ///~~~~~~~~ |         | HOUSE YELLOW ////// blue lake            |
| ///HOUSE YELLOW    |         +------------------------------------------+
+--------------------+
SCENE 4                        SCENE 10, ENDING
+--------------------+         +------------------------------------------+
| h2                 |         | Which evenings      | night view, lamps  |
| drawing, beam moves|         | are yours?          | lit, mountain dark |
| six month buttons  |         | arrive depart room  | suns light on      |
| time and place     |         | [Check availability]| success            |
+--------------------+         +------------------------------------------+
```
The phone drawing is a separate arrangement: mountain above, house across the full width below, beam steeper. Phone CTA lives in the header, so no bar covers the house.

## Motion
| What moves | Why | Trigger | Property | Duration and easing | With reduced motion |
|---|---|---|---|---|---|
| Sun, sky and land from yellow to blue | shows the first sunset, the problem | scroll, scenes 1 to 2 | transform, opacity | follows scroll, linear | hero stays yellow, scene 2 is a flat blue ground |
| Beam from the Eye to the house | signature move, the turn | scroll, scene 3, 60% change and 40% rest | clip-path, opacity | follows scroll, linear | scene 3 shows the finished beam as a still |
| Suns in the wordmark | thread, says where you are in the evening | scroll state | transform, opacity | 400ms, brand ease | states switch without movement |
| Beam to another place | answers the month button | click | clip-path | 900ms, brand ease | switches at once |
| Shutters | shows what each room looks at | first time in view | transform | 900ms, brand ease, once | open from the start |
| Boat and route line | shows the crossing and its 35 minutes | scroll | transform, stroke-dashoffset | follows scroll | boat has arrived |
| Bell | answers a press | click | transform | 1.2s, damped | no swing, the text answers |

## Assets and weight
| Asset | Source | Phone | Desktop |
|---|---|---|---|
| HTML with all drawings, gzip | drawn in code, one geometry with four palettes | 45 KB | 45 KB |
| CSS and JS, gzip | written by hand | 12 KB | 12 KB |
| Young Serif, Commissioner woff2 | OFL 1.1 | 66 KB | 66 KB |
| Print grain | generated noise tile | 6 KB | 6 KB |

Expected mobile first load: 130 KB, cap for this level: 1536 KB

## Generic-default review
- Would I produce this plan for any similar brief? Color: no, it is the yellow house from 1962 and not a cream page. Type: no, both faces are theirs. Layout: yes at first. The first draft had room cards in a grid and a horizontal clock with the time. The cards became four windows in the yellow facade, sized by room, and the clock was removed because the headlines already say the time. Signature move: a day to night fade is a stock idea, and the first draft was only that. It changed to the return of the light, with the beam repainting the scene.
- Patterns from anti-slop.md in this plan, and why each one stays or goes: capital labels, numbered labels, arrows and dots are all out. The room grid went. Nothing fades up. No allowed patterns are needed.
- Could a competitor use it by swapping name and colors? No. Without a mountain with a hole in it, scenes 1 to 4, the bell, the wordmark thread and the form's answer have no meaning.

Subtraction pass: scene 1 lost a scroll cue, scene 3 lost the clock, scene 5 lost a timeline of years, scene 7 lost a table drawing, scene 10 lost a second button.
