# SEO and AI-agent optimization for heavy, motion-driven pages

An immersive page can look amazing and still be invisible if its story only exists after JavaScript, canvas or video runs. The rule: **the whole story is readable in the HTML the server sends.**

## 1. Real HTML content in the initial response
- Put every headline, subline, caption, proof point and CTA in semantic HTML (`<main>`, `<section>`, `<h1>`- `<h3>`, `<p>`, `<a>`) delivered in the initial response: static HTML, SSG or SSR.
- Do not render story text only in `<canvas>`, WebGL, video frames, images, or DOM created by JavaScript after load.
- Google renders JavaScript, but rendering is a separate queued phase and app-shell pages that ship empty HTML make content harder to find. Many AI crawlers and link previewers do not run JavaScript at all, so server-sent HTML is the safe baseline.
  Source: Google Search Central, JavaScript SEO basics: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- Chapters revealed by interaction (explorable objects, panels, tabs) still keep their text in the DOM.
- Links are real `<a href>` links; avoid fragment routing like `#/page`.
- Check with `node <skill>/scripts/seo-copy-check.mjs <url> --copy scrollscenes/copy.md`: it reads the raw response without JavaScript and compares it with the rendered page.

## 2. Headings and metadata
- Exactly one `<h1>` (the hook). Each scene headline is an `<h2>`; items inside a scene are `<h3>`.
- `<title>` with the brand and the promise; meta description that summarizes the story and offer in plain words.
- `<html lang="...">`, viewport meta.
- Canonical URL: `<link rel="canonical" href="https://example.com/">`. Source: https://developers.google.com/search/docs/crawling-indexing/canonicalization
- Open Graph and Twitter/X card tags. Use the **screenshot moment** as the `og:image` (1200x630), so shared links show the frame designed to be shared.
- Every page has its own description, written for what that page answers. Descriptions made from a pattern ("X: measured, L2, 400 KB") are flagged by `content-check.mjs`.

## 3. Structured data (JSON-LD)
- Add JSON-LD that matches the page: `Organization` or `Person`, `WebSite`, `Product` or `SoftwareApplication` for products, `LodgingBusiness` or `Hotel` for stays, `FAQPage` only for real visible FAQs.
- If a scene video is meaningful content, `VideoObject` with name, description, thumbnail URL and upload date can help video indexing.
- Source: https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data

## 4. Images and video
- Every `<img>` has an `alt` attribute: descriptive for meaningful images, empty (`alt=""`) for decorative layers. Source: https://developers.google.com/search/docs/appearance/google-images
- Videos: poster image, stable URLs, not hidden behind other elements; add captions or a text transcript when a video carries speech or story information. Source: https://developers.google.com/search/docs/appearance/video
- Lazy-load below-the-fold media in a crawlable way (native `loading="lazy"` or real URLs in the markup). Source: JavaScript SEO basics, "Fix images and lazy-loaded content".

## 5. Core Web Vitals
- LCP within 2.5 s, INP under 200 ms, CLS under 0.1. Source: https://developers.google.com/search/docs/appearance/core-web-vitals
- LCP on a video hero is the poster image or first frame, whichever comes first (https://web.dev/articles/lcp). So: preload the right poster with `fetchpriority="high"`, keep it small, and do not lazy-load it.
- Give decorative layers low priority so they cannot become a late LCP. (On one demo, a low-priority foreground leaf still became the mobile LCP element; check which element LCP reports.)
- CLS: set `width`/`height` or `aspect-ratio` on media, reserve space for fonts, and avoid injecting banners above content.
- Scroll animations should use transforms and opacity, and must not block input. `inp-check.mjs` measures a lab stand-in for INP: presses during a scripted scroll, and long tasks.

## 6. Indexable fallback
- With JavaScript off, and with reduced motion on, the page shows posters and all story text in order, with working CTA links.
- Do not gate content behind an "enter" screen.
- `robots.txt` allows crawling; include the page in `sitemap.xml`; do not ship `noindex` on a live page (demos can be noindex on purpose).

## 7. AI agents and LLM optimization
- **llms.txt**: a Markdown file at `/llms.txt` with an H1 site name, a short blockquote summary, and sections of links to key pages, optionally with Markdown versions of pages. It is a proposal (Jeremy Howard, llmstxt.org), not a confirmed ranking factor. Source: https://llmstxt.org
- **Clean content without JS**: the same server-sent HTML that helps search also helps AI assistants and agents that fetch pages.
- **Structured data** gives machines explicit facts (who, what, price if shown, FAQ).
- **Answer real questions**: add a short, visible section in plain text that answers what people ask AI search engines about this product or place (what it is, who it is for, how it works, what it costs if public, how to start). Write direct answers, not slogans.
- **Crawler access**: make sure robots.txt and any bot protection do not block the search and AI crawlers the owner wants. Google says its generative AI features (AI Overviews, AI Mode) rely on core Search ranking and on crawlable, indexed content, so normal SEO remains the base. Source: https://developers.google.com/search/docs/appearance/ai-features
- Practical signal from SEO practitioners: crawlability and access for AI crawlers, semantic HTML and the presence of llms.txt or Markdown versions come up repeatedly as "agent readiness" checks. Treat them as readiness hygiene, not guaranteed citation boosts.

## Minimal head example

```html
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Casa Bruma · Jungle eco-lodge</title>
  <meta name="description" content="A fictional jungle eco-lodge. Scroll from the canopy to the river and firefly nights, then book your stay.">
  <link rel="canonical" href="https://example.com/">
  <meta property="og:title" content="Casa Bruma · Jungle eco-lodge">
  <meta property="og:description" content="Wake up inside the rainforest.">
  <meta property="og:image" content="https://example.com/og-screenshot-moment.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="alternate" type="text/markdown" href="/index.md">
  <script type="application/ld+json">
  {"@context":"https://schema.org","@type":"LodgingBusiness","name":"Casa Bruma","url":"https://example.com/"}
  </script>
</head>
```

## llms.txt example

```markdown
# Casa Bruma

> A fictional jungle eco-lodge. Stays, rooms and experiences in the rainforest.

## Pages
- [Home](https://example.com/): the story, rooms and booking
- [Rooms](https://example.com/rooms): Canopy Suite and River Treehouse
```
