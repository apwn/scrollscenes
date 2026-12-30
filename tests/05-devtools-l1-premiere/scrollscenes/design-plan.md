# Design plan: Halyard

- Mode: New
- Level: L1 Clear. Visitors are developers who compare and decide quickly, often from search. The client asked for it too
- Style: SS-02 Premiere, calm version, on the client's request. See "Where level and style disagree"
- Signature move: Only Halyard could do this, because its name is the line that lowers what you hoisted, and it checks exactly the settings that jam the way down. The deploy flies a real signal flag on a rope beside its own config file. The flag drops and jams at the line that would break the rollback. Each edit the visitor makes frees one knot, and the flag comes down to the next one, until it turns from U ("You are running into danger") to C ("Yes")
- Quiet parts: header, install box, facts table and questions have no motion and no illustration. No scroll effects anywhere

## Where level and style disagree
Decision: **the level decides how things move and weigh, the style decides what is shown and in what order.**

| SS-02 asks for | L1 allows | On this page |
|---|---|---|
| Stage tied to scroll position, pinned build-up | Micro-UI animations only | Not pinned, not scroll-driven. The visitor presses one button; the flag also drops once on arrival |
| Dark, studio-lit opening with the product as hero object | Clear offer and CTA above the fold | Light hero with offer, command and button. The dark stage is scene 2 only |
| Ground travels from dark to light | - | Kept by section: dark scene, then light to the end. Nothing fades |
| Bold display type | - | Kept |
| Product breaks, works and resolves | - | Kept: this is the signature move |
| Status line in the header | One clear CTA | Dropped. The status sits under the file it describes |
| Replay button | - | Kept, as "Start again" |
| 900 ms stage timing | 150 to 250 ms for micro-UI | One exception: the flag takes 800 ms, because it is the signature move |

## Color
- Sailcloth #EDF1F2: page ground
- Ink #10212E: text
- Signal blue #1746A2: buttons, links, flag C
- Signal red #C4202B: snags and flags, never a button
- Deep water #0C2030: ground of the rig scene
- White #FFFFFF: install box, flags
- Tints: muted #4A5D69, line #C4CED3, muted on dark #A9BAC4, red text on dark #FF9C98, snag row #3A1F2B, blue text on dark #9CC0FF, cleared row #14305A, rope #B98F57 and #8C6839

## Type
- Display: Halyard Display (Archivo width 118, weight 760), 76 / 40 px, -0.02em
- Text: Halyard Text (Archivo 400 and 650), 18 / 17 px, line height 28 / 26 px
- Third role, only if needed: Halyard Mono (Red Hat Mono) for commands, config and printed output. A command-line tool needs it

## Wireframes
```
HERO, PHONE 390                HERO, DESKTOP 1440
+--------------------+         +------------------------------------------+
| halyard     [CTA]  |         | halyard                           [CTA]  |
| H1, four lines     |         | H1, three lines       |  rope            |
| subline            |         | subline               |==[ FLAG U ]      |
| [ command      ]   |         | [ command  ][CTA]     |                  |
| [ CTA, full    ]   |         | runs in any CI        |  what U means    |
| |==[FLAG U] means  |         |                       |                  |
+-|------------------+         +-----------------------|------------------+
  rope goes on into scene 2      the same rope, same x, enters scene 2

RIG (screenshot moment + signature move)
PHONE                          DESKTOP
+--------------------+         +------------------------------------------+
| H2, three lines    |         | H2, three lines       | |  1 services:   |
| subline            |         | subline               | |  2   web:      |
| |  1 services:     |         |                       |=[U] ...          |
| |=[U] ...          |         | $ halyard check       | @  healthcheck?  | <- red
| @ + healthcheck?   |         | 3 settings would...   | |  ...           |
| |  ...             |         | line 2  ... fix       | @  7 command     | <- red
| @ 7 command        |         | line 7  ... fix       | |  ...           |
| @ 10 image         |         | line 10 ... fix       | @ 10 image       | <- red
| U  cleat           |         | No files changed.     | U  cleat         |
| status  [edit]     |         |                       | status    [edit] |
| printed list       |         +------------------------------------------+
+--------------------+         MOVES: flag along the rope. Nothing else travels

ENDING, PHONE                  ENDING, DESKTOP
+--------------------+         +------------------------------------------+
| H2                 |         | H2, two lines         | |                |
| subline            |         | subline               | |==[ FLAG C ]    |
| [ command ][CTA]   |         | [ command  ][CTA]     | |                |
| |==[FLAG C] means  |         |                       | U cleat, means   |
+--------------------+         +------------------------------------------+
```

## Motion
| What moves | Why | Trigger | Property | Duration and easing | With reduced motion |
|---|---|---|---|---|---|
| Flag drops and jams | Shows that the rollback stops halfway | Rig enters the view, once | transform | 800 ms, cubic-bezier(.6, 0, .2, 1) | Already at the knot |
| Flag goes to the next knot | Cause and effect of an edit | Button press | transform | 800 ms, same | Jumps there |
| Knot lets go | Shows which setting is solved | Button press | opacity, transform | 160 ms, cubic-bezier(.2, .8, .2, 1) | Instant |
| Config line changes | Shows the edit itself | Button press | opacity | 160 ms, same | Instant |
| Flag U becomes C | The verdict | Last edit, on arrival | opacity | 160 ms | Instant |
| Copy button says "Copied" | Confirms the one action | Press | opacity | 160 ms | Instant |

## Assets and weight
| Asset | Source | Phone | Desktop |
|---|---|---|---|
| Three font files | Archivo, Red Hat Mono, OFL, subset | 28 KB | 28 KB |
| HTML with CSS, JS and SVG inline, gzip | drawn in code | 8 KB | 8 KB |
| Share image, not loaded by the page | render of the rig scene | 0 KB | 0 KB |

Expected mobile first load: 36 KB (measured after the build; the plan said 50 KB), cap for this level: 300 KB

## Generic-default review
- Would I produce this plan for any similar brief? Partly yes at first. The first idea was a dark hero with a terminal that types a check, which any developer tool could use. Changed: the hero is light and shows a signal flag, the terminal became a plain printed list, and the drama moved into the config file. The three equal cards for the three checks were cut and became lines in a file. Navy and blue are common for developer tools; they stay because the flags bring their own fixed blue, red and white. The headline-left, visual-right hero stays because it is the fastest to read, and the rope that runs out of it into the next scene is not a common layout.
- Patterns from anti-slop.md in this plan, and why each one stays or goes: none kept. No small labels above headings, no arrows on buttons, no rounded cards. Line numbers are real line numbers.
- Could a competitor use it by swapping name and colors? No. Without the name Halyard the rope and flags have no reason, and the knots sit on the three settings this tool checks.
- Subtraction pass: cut the status line in the header, a navigation menu, a section per config format and an animated terminal.
