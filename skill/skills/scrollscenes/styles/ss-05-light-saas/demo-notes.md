# Notes from the Serpkin demo

How a brand pass changed a first build. An example, not values to copy.

## Serpkin light demo, first build (before brand pass)
- system-ui font (not Mona Sans), sentence-case headings, h1 w800 77.8/77.8 px desktop and 48.4 px mobile, ls about -0.045em; h2 w800 up to 92 px desktop.
- Light lavender backgrounds, 16 px card radius, violet-tinted shadows.
- Scroll-driven animations (about 130 elements) with keyframes word/rise/pop of 1 s, cubic-bezier(0.2, 0.7, 0.2, 1).

## What the brand audit asked for
- Use Mona Sans (subset latin woff2, about 42 KB) and Serpkin's uppercase, weight 850 display style with tight leading for the hero, so the page reads as Serpkin.
- Open on Serpkin's navy #070F2B hero with the grid texture and the pixel creature logo, then move into light scenes; keep the violet #6845F5 buttons with 10-11 px radius.
- Use Serpkin's easing cubic-bezier(0.2, 0.8, 0.2, 1) for UI transitions (0.12-0.2 s) and a slightly longer ease-out for reveals.
- Keep card radius 16 px and Serpkin's soft violet shadow.

## Serpkin light demo, final build (after brand pass, 28 Dec 2026)
- Self-hosted Mona Sans subset. h1 uppercase, weight 850, 60/57 px desktop and 35.9/34.1 px mobile, letter-spacing -0.015em.
- Navy #070F2B hero and climb scene, white and lavender #EEEAFE sections, violet #6845F5 ending; 16 px cards and 10-11 px violet buttons.
- UI transitions 0.12-0.2 s with Serpkin's cubic-bezier(0.2, 0.8, 0.2, 1); scroll reveals add cubic-bezier(0.16, 1, 0.3, 1).
- Lesson: fading words in place avoids letters overlapping mid-reveal. On phones use a solid full-width header. If adding scroll-padding-top for a fixed header, set view-timeline-inset explicitly so scroll-driven timelines don't shift.
