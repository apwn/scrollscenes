# Recording (Step 9)

Two tools, two jobs. The **motion sheet** is for judging the motion while you can still fix it (Step 8). The **clip** is for sharing it (Step 9).

## Judge the motion: the motion sheet
```bash
node <skill>/scripts/motion-sheet.mjs <url or build folder> --out qa
node <skill>/scripts/motion-sheet.mjs <url or build folder> --out qa/scene --only desktop --from 20% --to 40%
```
You get `motion-desktop.jpg` and `motion-mobile.jpg`: 24 to 60 frames, one for about every 40% of a screen. Each is labelled with its scroll position and with `own`, the change that plain scrolling does not explain. It needs no ffmpeg and takes about a minute, so run it in the background.

Read it like a film strip, one scene at a time:

| Look for | How it shows | What to do |
|---|---|---|
| **Rests** | Each text or picture that must be read stays complete for one or two frames | None: give the scene more hold (60% change, 40% rest) |
| **Dead scroll** | Three or more frames in a row marked `STILL` | Shorten the pin, or let something happen |
| **Jumps** | `JUMP`, or two neighbours that do not follow from each other | Fine for a cut on purpose. Otherwise the step is too short, or it is not tied to the scroll position |
| **Half states** | Two texts on top of each other, a word cut by a mask, an empty stage | Fade the old one out first. Check the frame before and after with `--from` and `--to` |
| **Pace** | `MOVES` in every frame from top to bottom | Nothing leads. Calm the scenes around the signature move |
| **Reload and way back** | The last rows: scrolled down, after a reload, on the way back up. All three must match | Work out the scene from the scroll position, never from counted events |

**Stutter does not show in still pictures.** The script scrolls once without a stop and reports long gaps between frames. On a busy machine that says nothing. Watch the page itself, or the clip, before you call it smooth.

## Record the clip

A page is shared as a clip. Record it on both screens, with the old page beside it if there was one.

```bash
node <skill>/scripts/record.mjs <url or build folder> --out scrollscenes/recordings --hold 55%
node <skill>/scripts/record.mjs <url> --before <old url or folder> --out scrollscenes/recordings
```

You get `scroll-desktop.mp4`, `scroll-mobile.mp4`, `contact-sheet.jpg`, and `before-after-desktop.mp4` and `before-after-mobile.mp4` with `--before`.

- **Length:** 15 to 25 seconds. Long pages feel rushed: use `--seconds 25`, or record the best part from a short demo page.
- **`--hold`** rests at given scroll positions, `--hold-mobile` at others for the phone. Rest on the screenshot moment. The motion sheet shows its position.
- **ffmpeg** is found through `$FFMPEG_PATH`, then PATH, then the project's `ffmpeg-static` package. Playwright's own bundled ffmpeg cannot write H.264 or WebP, so it is not a fallback.
- **No ffmpeg at all:** say so in the log, and hand over `motion-desktop.jpg` and `motion-mobile.jpg` as the still storyboard of the scroll. Do not install software without asking.
- **Slow machines:** the script films in slow motion and speeds the clip up again, so a clip can take a few minutes. Run it in the background. It films again more slowly if too many frames are missing.
- **Old fixed-width pages** look zoomed out on a phone and may hardly scroll there. That is what visitors saw, so the "before" half stands still.
- **Long pages:** a clip of the one best scene is often better than the whole page.

## Before you hand it over
- Watch each clip from start to end. `contact-sheet.jpg` only shows six moments. Timing is judged on the motion sheet, stutter only by watching.
- The first frame works as a thumbnail: headline visible, nothing half-loaded.
- The signature move is complete, and the headline of the screenshot moment can be read.
- No cookie banner, test data, private name or local address is visible.
- Before and after show the same content at the same size. Do not make the old page look worse than it was.

Save recordings outside the published build. Posting them needs the user's approval.
