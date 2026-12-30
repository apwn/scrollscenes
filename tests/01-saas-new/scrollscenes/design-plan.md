# Design plan: Outnote

- Mode: New
- Level: L2. A developer tool would start at L1, but the pitch is about a feeling (being woken up) and the page only has to win a sign-up, not a comparison. One pinned scene in code, no video.
- Style: SS-05 Light SaaS. The product's own object, the note, carries the story in HTML and SVG. SS-02 was considered and dropped: its lit dark stage is close to the usual dev tool look.
- Signature move: Only Outnote could do this, because it does the job of the person who took your calls and left one slip: many calls in, one written message out. Forty alert strips lie across a blank message slip. As you scroll, each group of eight flies onto one ruled line and turns into one handwritten sentence, then a tick is drawn. Tied to scroll position, so it runs backwards too.
- Quiet parts: the ticks section, the questions and the footer are type on a flat ground. No reveal on headings. The hero has one short movement.

## Color
- Desk #CBD8CB: page ground, as an old steel office desk
- Ink #14211B: text, printed form, phone
- Blotter #1C4636: ground for the turn only
- Slip #F9C3CD: the note, and lit line keys. Never a decoration
- Canary #F6DF7C: the carbon copy, wherever raw log lines are
- Ballpoint #2B36C2: whatever is written by hand or asks for a hand: note, ticks, button

## Type
- Display: Archivo 760, width 84, 100px on desktop, 52px on phone, tracking -0.028em
- Text: Archivo 430, 19px on desktop and 17px on phone, line height 1.52
- Third role: Recursive at its two ends. Mono linear for log lines, casual slanted for the note. The job: the reader sees machine words become human words.

## Wireframes
```
HERO, PHONE 390                HERO, DESKTOP 1440
+--------------------+         +--------------------------------------------+
| Outnote   [Join..] |         | Outnote                [Join the waitlist] |
| H1, 3-4 lines      |         | H1, 4 lines       |   phone, cropped right |
| subline            |         |                   | +-----------+  (lamps) |
| [Join the waitlist]|         | subline           | | pink slip |  cord    |
| not open yet       |         | [Join the w.]     | | 1 line    |          |
| slip, tilted, over |         |                   | | written   |  pen     |
| the phone, cropped |         |                   | +-----------+          |
+--------------------+         +--------------------------------------------+

TURN, PHONE (pinned)           TURN, DESKTOP (pinned)
+--------------------+         +--------------------------------------------+
| H2 (swaps once)    |         | H2 swaps once     |  strips everywhere,    |
| 40 waiting -> 0    |         | subline           |  then the slip, 560 px |
| slip, full width   |         |                   |  line by line          |
| strips over it     |         | 40 -> 0           |  tick last             |
+--------------------+         +--------------------------------------------+

CARBON, PHONE                  CARBON, DESKTOP
| H2                 |         | H2                       | subline         |
| pink sentence      |         | pink sentence 1 | its log lines, canary    |
| its log lines      |         | pink sentence 2 | its log lines            |
| pink sentence ...  |         | (one long slip) | (one long carbon)        |

ENDING, PHONE                  ENDING, DESKTOP
| H2                 |         | H2                | slip as the form:      |
| slip as the form   |         | subline           | To: [your email]       |
| [Join the waitlist]|         | phone, lamps off  | [Join the waitlist]    |
| phone, dark        |         |                   |                        |
```

## Motion
| What moves | Why | Trigger | Property | Duration and easing | With reduced motion |
|---|---|---|---|---|---|
| Hero: first line of the note is written | Shows that the product writes | load, once | clip-path | 700ms after 500ms, brand ease | already written |
| Hero: handset shakes | Says "ringing" without sound | load, once | transform | 2 short rings in 1.4s | still |
| Turn: strips fly to their line | Shows many becoming one | scroll position | transform, opacity | linear to scroll | strips lie in a neat list, slip is complete |
| Turn: words are written | Effect of the strips landing | scroll position | clip-path | linear to scroll | complete |
| Turn: tick | The decision | scroll position | stroke-dashoffset | linear to scroll | ticked |
| Carbon: bracket between sentence and lines | Points at the source | row enters | stroke-dashoffset | 700ms once | drawn |
| Ticks: the mark of the example is drawn | Repeats the gesture the reader just learned | row enters | stroke-dashoffset | 700ms once | drawn |
| Form: message is written, box ticked | Answers the sign-up | success | clip-path, stroke-dashoffset | 700ms | shown at once |
| Button | Feels like a phone key | press | transform | 140ms | color only |

## Assets and weight
| Asset | Source | Phone | Desktop |
|---|---|---|---|
| archivo.woff2 | OFL, width 75-100 and weight 400-800 kept | 30 KB | 30 KB |
| recursive-hand.woff2 | OFL, one fixed instance | 14 KB | 14 KB |
| recursive-log.woff2 | OFL, one fixed instance | 11 KB | 11 KB |
| HTML with inline drawings, gzip | hand-written | 14 KB | 14 KB |
| CSS and JS, gzip | hand-written | 9 KB | 9 KB |

Expected mobile first load: 80 KB, cap for this level: 500 KB

## Generic-default review
- Would I produce this plan for any similar brief? Color: no. Pink, canary and office green come from the message pad and the desk. Type: the first idea was a mono for logs and a script font for the note, which I would do anywhere. Changed to one typeface at its two ends. Layout: yes at first. The first draft had hero, three feature cards, a pinned mock and a form. The three cards became three very large tick boxes in a list, and the form became the slip itself. Signature move: no, it needs the slip and its ruled lines.
- Patterns from anti-slop.md in this plan, and why each one stays or goes: small capitals appear only as field labels printed on the form, where a real form has them. No label above headings, no numbered sections, no arrows, no cards in a grid. The hero with text left and image right is common; it stays because the slip has to be readable next to the headline, and the desk is cropped by the edge so it is a place and not a card.
- Could a competitor use it by swapping name and colors? Not without the pad. A tool that sends alerts or dashboards has no single written slip to put at the center, no tick with three outcomes, and no carbon.
- Taken out in the subtraction pass: a coffee mug on the desk, a ringing sound button, a comparison table, an integrations row (nothing true to show).
