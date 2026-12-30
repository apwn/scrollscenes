# Design plan: Underbrook

- Mode: Upgrade
- Level: L3 Story. A creator newsletter is bought for its voice and subject, and it has a real process to show. Not L4: the visitor is on a phone and the action is one email field.
- Style: SS-03 World, used as a street you walk along instead of a room you click through. Its rules for layers and a scroll path that works without a click fit. SS-04 Comic is the index's default for newsletters, but panels, captions and bubbles are not in this brand.
- Signature move: Only Underbrook could do this, because Wilma finds each stream by setting a wooden listening stick on the pavement and drawing what she hears. The visitor scrolls, she walks. Where she stops, a round opening grows from the foot of the stick and shows the ground below. At the last stop it opens to the full street and the view pulls back. Driven by scroll position, works backwards too.
- Quiet parts: the letter, the issues, the questions. Flat color, no scroll reveals. The ending has one slow move, the culvert mouth coming closer.

## Color
From brand.md, nothing added.
- Culvert green #143A33: ink, ground below the street, the ending
- Mist #EAF1EE: sky, page ground, text on green, water
- Paper white #FFFFFF: the letter and the questions
- Coat yellow #F3C331: the button and Wilma's coat
- Rule #C5D5CF: lines
- Pencil tints for drawings only: #2B5148, #5B7F76, #9DB8AF, all mixes of green and mist

## Type
- Display: Petrona 700. h1 88 px desktop, 46 px phone, line height 0.98, tracking -0.02em. h2 60 / 36 px. Issue titles 26 / 21 px
- Text: Work Sans 400, 18 px / 1.6 desktop, 17 px / 1.55 phone; 600 for buttons and stop titles

## Wireframes
```
HERO, PHONE 390                HERO, DESKTOP 1440
+--------------------+         +--------------------------------------------+
| Underbrook   [CTA] |         | Underbrook           Issues  About   [CTA] |
| H1 three lines     |         | H1 two lines            subline, 3 lines   |
| subline            |         |                         [CTA]              |
| roofs of the street|         |  roofs, Water Lane, pub ...                |
| ==Wilma==pavement==|         | ====Wilma=============pavement============ |
| solid green ground |         | solid green ground, nothing to see         |
+--------------------+         +--------------------------------------------+

STOPS (pinned, street moves, Wilma stays)
+--------------------+         +--------------------------------------------+
| H2 two lines       |         | H2 left, 2 lines     | stop title, one line|
| stop title + line  |         |                      | letter no. + title  |
| pub      Wilma     |         |        pub       Wilma (listening)         |
| =========|=========|         | =================|======================== |
|       ( hole )     |         |            (  round hole  ) cellar, brook  |
+--------------------+         +--------------------------------------------+

SCREENSHOT MOMENT               the same, pulled back
+--------------------+         +--------------------------------------------+
| H2 The whole       |         | H2 The whole street opens up.    subline   |
| street opens up.   |         |                                            |
| [pub][bingo hall]  |         | [houses][pub][ bingo hall ][car park][brdg]|
| ================== |         | ========================================== |
| brook, cellar,     |         | roots, cellar, brick culvert, brook, clay  |
| clay, stones       |         | layers, stones, down to the bottom edge    |
+--------------------+         +--------------------------------------------+

ENDING: inside the culvert, looking out
+--------------------+         +--------------------------------------------+
| dark bricks        |         | dark bricks    ______________    bricks    |
|  /------------\    |         |             /  H2             \            |
| | H2           |   |         |            |   line            |           |
| | field        |   |         |            |   [field][CTA]    |           |
| | [CTA]        |   |         |            |   hills, reeds    |           |
| | reeds, Wilma |   |         |            |   Wilma on bank   |           |
|  ~~~~ brook ~~~~   |         |  ~~~~~~~~~~~~ brook ~~~~~~~~~~~~~~~        |
+--------------------+         +--------------------------------------------+
```

## Motion
| What moves | Why | Trigger | Property | Duration and easing | With reduced motion |
|---|---|---|---|---|---|
| Street slides under Wilma | She walks the route | scroll, pinned 2.5 screens | transform | follows the scroll | no pin, full street shown open |
| Wilma's step and listening pose | Shows walking against listening | scroll position | opacity of three drawn poses | instant swap | listening pose |
| Opening at the stick | Signature move: hearing becomes seeing | scroll position | clip-path | follows the scroll | fully open |
| Pull back to the full street | The turn | scroll position | transform | follows the scroll | full street |
| Stop texts | One idea at a time | scroll position | opacity | 0.2 s ease (brand) | all three listed |
| Brook surface | Shows which way it flows | on screen only | stroke-dashoffset | scroll-tied | still |
| Culvert mouth comes closer | Leaving the dark, the callback | scroll | transform | follows the scroll | final size |
| Letter floats out | Confirms the subscription | form success | transform, opacity | 1.2 s ease-out, once | shown at rest |
| Buttons | Feedback | hover, press | background-color, transform | 0.2 s ease (brand) | color only |

## Assets and weight
| Asset | Source | Phone | Desktop |
|---|---|---|---|
| Petrona latin, variable | OFL 1.1, from the brand | 46 KB | 46 KB |
| Work Sans latin, variable | OFL 1.1, from the brand | 54 KB | 54 KB |
| HTML with inline SVG drawings | drawn for this page, gzip | 70 KB | 70 KB |
| CSS and JS | hand-written, gzip | 8 KB | 8 KB |
| og.jpg | rendered from the page, not loaded by visitors | 0 KB | 0 KB |

Expected mobile first load: 180 KB, cap for this level: 1024 KB

## Generic-default review
- Would I produce this plan for any similar brief? Color and type: they are the brand's, so not my choice. Layout: the first version was hero, three steps, sample, list, FAQ, form, which is every newsletter page. Changed: hero and steps are now one continuous street, the three feature cards became parts of one letter sheet, and the form moved into the mouth of the culvert. The issue list was going to be six equal cards; now the newest is large and the rest are a list. Signature move: a cross-section that opens on scroll could be used for any underground subject, so I tied it to the foot of Wilma's stick instead of a wipe across the screen.
- Patterns from anti-slop.md in this plan, and why each one stays or goes: numbered labels stay, because letters 36 to 41 are real issue numbers. Everything-centered goes: only the ending is centered, because the arch is. Identical cards go. No small capital labels, no arrows.
- Could a competitor use it by swapping name and colors? No. Another newsletter has no stick, no street and no stream. A drainage company could use the section, but not the walk or the letter coming out of the pipe.
