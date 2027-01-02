# How controls feel (Steps 7 and 8)

Buttons, links, fields and menus: what they do under a mouse, a thumb and the Tab key. Durations and curves are in [motion-rules.md](motion-rules.md), form states in [build-recipes.md](build-recipes.md).

**The brand's own controls win.** If its buttons already have a hover, a pressed look and a focus ring, reuse them. Fill in only what is missing. A different taste is no reason to change a consistent interface.

## Every control, five states

| State | Rule | Starting value |
|---|---|---|
| Hover | Only inside `@media (hover: hover) and (pointer: fine)`. On a phone it stays on after the tap | One property, usually the background, 150 to 200 ms |
| Press | Works without hover, on touch too. A color change carries it, movement is extra | A darker shade, plus `scale: 0.97` or 1 to 2 px down, 100 to 150 ms |
| Focus | Visible, at once or within 200 ms, in a brand color with 3:1 against what is around it | `outline: 2px solid`, `outline-offset: 2px` |
| Disabled | Looks disabled and does not press or hover | No `:hover` or `:active` change |
| Busy | Keeps its width and place | See "Keep the target still" |

```css
.btn { transition: background-color 150ms var(--ease-out), scale 120ms var(--ease-out); }
@media (hover: hover) and (pointer: fine) {
  .btn:hover:not(:disabled) { background: var(--btn-hover); }
}
.btn:active:not(:disabled) { background: var(--btn-press); }     /* after hover, so it wins */
.btn:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
@media (prefers-reduced-motion: no-preference) {
  .btn:active:not(:disabled) { scale: 0.97; }
}
```

- **Put the transition on the resting state.** Letting go early then runs back from where it is.
- **Name the property that changes.** `scale`, `translate` and `rotate` are properties of their own: `transition: transform` does not animate them, and the button snaps.
- **Not everything shrinks.** Wide rows, cards and links in text get a color change only. Under 0.95 it looks like a toy.
- **One set of timings.** The same kind of control has the same duration on the whole page. Three durations for hover, press and focus are enough.
- **Tap highlight:** set `-webkit-tap-highlight-color: transparent` only on a control with a pressed color of its own.
- **Never `outline: none` alone.** Replace it in the same rule set. `:focus:not(:focus-visible)` may drop it for the mouse. A shadow used as a ring disappears in forced colors, so keep a transparent outline under it.

## Keep the target still
- **A label that changes** ("Send", "Sending", "Sent") must not resize the button or push its neighbour. Put all labels in one grid cell and hide the others with `visibility: hidden`:
  ```css
  .btn { display: inline-grid; place-items: center; }
  .btn > span { grid-area: 1 / 1; }
  ```
- **A number that changes** has tabular figures, and room for one more digit.
- **Copy buttons** confirm only after the clipboard has answered. A second press starts the "Copied" time again.
- **No fake waiting.** A finished action never waits for its animation.

## Reach
- The target is 44 px on phones, also when the icon is 20 px: use padding, or an `::after` with a negative `inset`. Two targets never overlap. That holds for source links too. A link inside a sentence gets as much padding as the lines allow.
- Decoration over a control (a glow, a fade, grain) has `pointer-events: none`.
- Actions that appear on hover also appear on `:focus-within`, and are always visible on touch.
- A closed menu or drawer is `inert` or `display: none`. With `opacity: 0` alone, Tab still walks through it.
- A menu grows from its button, also when it flips to the other side. Set `transform-origin` after it is placed.

## Small things the eye catches
- **Icon beside a label:** about the same stroke weight as the text, sized 1 to 1.25em. One SVG in `currentColor`, not one file per state.
- **Optical centre:** a play triangle sits 1 to 2 px toward its point. A button with an arrow or icon at one end needs about 2 px less padding there.
- **A photo that melts into the ground:** `outline: 1px solid rgb(0 0 0 / .1); outline-offset: -1px`, white on dark. Not on cut-outs.

## What the script finds
`craft-lint.mjs` warns about these. It never fails a page for them:

| Check | Finds | Does not see |
|---|---|---|
| craft-25 | `:hover` styles that also apply on a phone. Underlines, cursors and paused marquees are ignored | Hover made by a script |
| craft-26 | Filled or outlined buttons without an `:active` rule. Toggles, tabs and disclosures are ignored: they answer with their new state | A pressed state set by a script: waive it |
| craft-27 | An outline taken away with nothing in its place, also in closed menus and dialogs | A ring too pale to notice. visual-qa tabs through the first 14 controls for real |
| craft-28 | `transition: transform` with a rule that changes `scale`, and the other way round | |
| craft-29 | More than 3 durations for hover, press and focus. Durations in `brand.md` are accepted | Whether they suit the brand |

## Try it by hand
Press and slide off before letting go. Press twice quickly. Tap on a phone and look at what stays lit. Tab through with your hands off the mouse. Turn on reduced motion and press again: something must still change.

Source: the ideas behind several of these rules come from [make-interfaces-feel-better](https://github.com/jakubkrehel/make-interfaces-feel-better) by Jakub Krehel (MIT). Wording, values and checks are ours.
