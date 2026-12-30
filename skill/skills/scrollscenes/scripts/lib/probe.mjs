// In-page measurements shared by brand-audit, brand-match, teardown and anti-slop-check. Not a command.
import { chroma, contrast, deltaE, hex, parseColor, renderedFont } from './common.mjs';

/** Runs in the page. Returns computed values only: no judgment. */
export function collect() {
  const vis = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const txt = el => (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ');
  const clear = c => /^(transparent|rgba\([^)]*, ?0\))$/.test(c);
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const memo = {};
  // Browsers may report oklch(), color-mix() and so on. Painting one pixel turns any of them into rgb.
  const rgb = c => memo[c] ??= (/^rgb/.test(c) ? c : (() => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = '#000'; canvas.fillStyle = c; canvas.fillRect(0, 0, 1, 1); const d = canvas.getImageData(0, 0, 1, 1).data; return `rgba(${d[0]}, ${d[1]}, ${d[2]}, ${(d[3] / 255).toFixed(3)})`; })());
  // Background of one element. A gradient counts as the average of its solid stops, so old gradient buttons and bands are read too.
  const fill = s => {
    if (/gradient/.test(s.backgroundImage) && !/text/.test(s.webkitBackgroundClip || '')) {
      const stops = [...s.backgroundImage.matchAll(/rgba?\([^)]*\)/g)].map(m => m[0].match(/[\d.]+/g).map(Number));
      if (stops.length && stops.every(c => (c[3] ?? 1) > 0.9)) return `rgb(${[0, 1, 2].map(i => Math.round(stops.reduce((a, c) => a + c[i], 0) / stops.length)).join(', ')})`;
    }
    return clear(s.backgroundColor) ? null : rgb(s.backgroundColor);
  };
  const ground = el => { for (let e = el; e; e = e.parentElement) { const f = fill(getComputedStyle(e)); if (f) return f; } return 'rgb(255, 255, 255)'; };
  const type = el => {
    if (!el) return null; const s = getComputedStyle(el);
    return { text: txt(el).slice(0, 90), family: s.fontFamily, size: s.fontSize, weight: s.fontWeight, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, textTransform: s.textTransform, color: rgb(s.color), on: ground(el) };
  };
  const box = el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return { background: fill(s) || rgb(s.backgroundColor), radius: s.borderTopLeftRadius, border: s.borderTopWidth === '0px' || s.borderTopStyle === 'none' ? 'none' : `${s.borderTopWidth} ${s.borderTopStyle} ${rgb(s.borderTopColor)}`, shadow: s.boxShadow, padding: s.padding, w: Math.round(r.width), h: Math.round(r.height) }; };
  const list = sel => [...document.querySelectorAll(sel)].filter(vis);
  const tally = {}; const count = (k, v, n = 1) => { (tally[k] ??= {})[v] = (tally[k][v] || 0) + n; };

  for (const el of document.querySelectorAll('body, body *')) {
    if (!vis(el) || el.closest('svg') && el.tagName !== 'svg') continue;
    const s = getComputedStyle(el), r = el.getBoundingClientRect(), area = Math.round(r.width * r.height);
    if (fill(s)) count('backgrounds', fill(s), area);
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join('');
    if (own) { count('grounds', ground(el), own.length); count('pairs', ground(el) + '|' + rgb(s.color), own.length); count('textColors', rgb(s.color), own.length); count('families', s.fontFamily, own.length); }
    for (const k of ['Top', 'Bottom']) if (s[`border${k}Width`] !== '0px' && s[`border${k}Style`] !== 'none') count('borders', rgb(s[`border${k}Color`]));
    if (s.borderTopLeftRadius !== '0px' && r.width > 24) count('radii', s.borderTopLeftRadius);
    if (s.boxShadow !== 'none') count('shadows', s.boxShadow);
    if (s.transitionDuration.split(', ').some(d => d !== '0s')) count('transitions', `${s.transitionProperty.slice(0, 80)} | ${s.transitionDuration.split(', ')[0]} | ${s.transitionTimingFunction.match(/^[a-z-]+(\([^)]*\))?/)?.[0]}`);
    if (s.animationName !== 'none') count('animations', `${s.animationName} | ${s.animationDuration} | ${s.animationTimingFunction} | ${s.animationIterationCount}`);
    if (s.backdropFilter && s.backdropFilter !== 'none') count('backdrop', s.backdropFilter);
  }
  const keyframes = new Set(), faces = new Set(), vars = {}; let scrollDriven = 0, reducedMotion = 0, transitionAll = 0, unreadable = 0;
  const walk = rules => { for (const r of rules) {
    if (r instanceof CSSKeyframesRule) keyframes.add(r.name);
    if (r instanceof CSSFontFaceRule) faces.add(r.style.getPropertyValue('font-family').replace(/["']/g, ''));
    if (r instanceof CSSStyleRule) {
      if (/(^|,)\s*:root\b/.test(r.selectorText)) for (const p of r.style) if (p.startsWith('--')) vars[p] = r.style.getPropertyValue(p).trim();
      if (/animation-timeline:|scroll-timeline|view-timeline/.test(r.cssText)) scrollDriven++;
      if (r.style.transitionProperty === 'all' && r.style.transitionDuration && r.style.transitionDuration !== '0s') transitionAll++;
    }
    if (r.conditionText && /prefers-reduced-motion/.test(r.conditionText)) reducedMotion++;
    if (r.cssRules) walk(r.cssRules);
  } };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch { unreadable++; } }

  const isBtn = el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return el.matches('button, [role=button], input[type=submit]') || (!!fill(s) || s.borderTopWidth !== '0px') && r.height >= 28 && r.height <= 90 && r.width <= 480; };
  const buttons = list('a, button, [role=button], input[type=submit]').filter(el => isBtn(el) && (txt(el) || el.value)).slice(0, 12).map(el => ({ ...type(el), text: (txt(el) || el.value).slice(0, 60), ...box(el), transition: getComputedStyle(el).transition }));
  const cards = list('article, li, [class*=card i], [class*=panel i], [class*=tile i]').filter(el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 140 && r.height > 80 && (!clear(s.backgroundColor) || s.borderTopWidth !== '0px' || s.boxShadow !== 'none'); }).slice(0, 12).map(box);
  const sections = list('main > *, body > section, body > header, body > footer, main section').slice(0, 24).map(el => { const s = getComputedStyle(el), h = el.querySelector('h1, h2, h3'); return { heading: h ? txt(h).slice(0, 70) : '', paddingTop: s.paddingTop, paddingBottom: s.paddingBottom, background: clear(s.backgroundColor) ? '' : rgb(s.backgroundColor), height: Math.round(el.getBoundingClientRect().height) }; });
  const widths = {}; for (const el of list('main *, header, header > *, footer > *')) { const m = getComputedStyle(el).maxWidth; if (/px$/.test(m) && parseFloat(m) >= 600) widths[m] = (widths[m] || 0) + 1; }
  const brandEl = document.querySelector('header a[href="/"], header [class*=logo i], header [class*=brand i], header [class*=wordmark i], [class*=logo i], nav a, header a');
  const images = [...document.querySelectorAll('img, svg, video')].filter(vis).map(el => { const r = el.getBoundingClientRect(); return { kind: el.tagName.toLowerCase(), src: el.currentSrc || el.src || '', alt: el.getAttribute('alt') || el.getAttribute('aria-label') || el.querySelector?.('title')?.textContent || '', w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top + scrollY), inHeader: !!el.closest('header, nav') || /logo|brand|wordmark/i.test((el.getAttribute('class') || '') + (el.parentElement?.getAttribute('class') || '') + (el.src || '')) }; });
  const top = (o, n) => Object.entries(o || {}).sort((a, b) => b[1] - a[1]).slice(0, n).map(([value, weight]) => ({ value, weight }));
  // The body size is the one most running text uses, not the first paragraph (often a larger lead).
  const bodyText = () => { const by = {}; for (const e of list('p, li, dd')) { const t = txt(e); if (t.length > 40) { const s = getComputedStyle(e), g = by[s.fontFamily + s.fontSize] ??= { n: 0, e }; g.n += t.length; } } return Object.values(by).sort((a, b) => b.n - a.n)[0]?.e || list('p')[0]; };
  const para = list('main p, section p, body p').map(txt).filter(t => t.length > 60);
  return {
    title: document.title, description: document.querySelector('meta[name=description]')?.content || '', lang: document.documentElement.lang,
    page: { background: ground(document.body), height: document.documentElement.scrollHeight },
    type: { h1: type(list('h1')[0]), h2: type(list('h2')[0]), h3: type(list('h3')[0]), body: type(bodyText()) },
    buttons, cards, sections, containerWidths: top(widths, 5),
    backgrounds: top(tally.backgrounds, 12), textColors: top(tally.textColors, 10), borders: top(tally.borders, 6), grounds: top(tally.grounds, 6), pairs: top(tally.pairs, 16), families: top(tally.families, 6),
    radii: top(tally.radii, 8), shadows: top(tally.shadows, 6), transitions: top(tally.transitions, 12), animations: top(tally.animations, 12), backdropFilters: top(tally.backdrop, 3),
    keyframes: [...keyframes].slice(0, 30), scrollDrivenRules: scrollDriven, reducedMotionRules: reducedMotion, transitionAllRules: transitionAll, unreadableStylesheets: unreadable,
    fontFaces: [...faces], fontsLoaded: [...new Set([...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family.replace(/["']/g, '')} ${f.weight}${f.style === 'italic' ? ' italic' : ''}`))],
    rootVariables: Object.fromEntries(Object.entries(vars).slice(0, 80)),
    logo: { text: brandEl ? (txt(brandEl) || brandEl.getAttribute('aria-label') || '').slice(0, 60) : '', images: images.filter(i => i.inHeader).slice(0, 5), icon: document.querySelector('link[rel~=icon]')?.href || '' },
    images: images.filter(i => !i.inHeader && i.w >= 120).slice(0, 16), counts: { img: document.images.length, svg: document.querySelectorAll('svg').length, video: document.querySelectorAll('video').length, canvas: document.querySelectorAll('canvas').length },
    voice: { h1: list('h1').map(txt)[0] || '', h2: list('h2').map(txt).slice(0, 10), nav: list('header a, nav a').map(txt).filter(Boolean).slice(0, 10), actions: [...new Set(buttons.map(b => b.text))].slice(0, 8), paragraphs: para.slice(0, 3).map(p => p.slice(0, 400)) },
  };
}

/** Runs in the page. Finds patterns that make a page look machine-made. Each hit is a hint, not proof. */
export function tells(unchosen = []) {
  const vis = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden'; };
  const txt = el => (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ');
  const all = sel => [...document.querySelectorAll(sel)].filter(vis);
  const own = el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
  const leaf = all('main *, body > *:not(main) *').filter(el => !el.closest('svg, script, style') && own(el));
  const out = {}; const hit = (id, items, min) => { if (items.length >= min) out[id] = { count: items.length, examples: items.slice(0, 3).map(x => (typeof x === 'string' ? x : txt(x)).slice(0, 60)) }; };

  const upper = el => { const t = own(el); return t.length > 2 && t.length < 50 && (getComputedStyle(el).textTransform === 'uppercase' || (t === t.toUpperCase() && /[A-Z]{3}/.test(t))); };
  const nextHeading = el => { let e = el; for (let i = 0; i < 3 && e; i++, e = e.parentElement) { const n = e.nextElementSibling; if (n) return n.matches('h1, h2, h3') || !!n.querySelector?.(':scope > h1:first-child, :scope > h2:first-child'); } return false; };
  hit('eyebrow-caps', leaf.filter(el => upper(el) && parseFloat(getComputedStyle(el).fontSize) <= 15 && !el.matches('h1, h2, h3, a, button') && nextHeading(el)), 2);
  hit('numbered-labels', leaf.filter(el => /^(0\d|0\d\s*[/.·—-].*)$/.test(own(el))), 3);
  hit('accent-word-headline', all('h1, h2').filter(h => { const c = getComputedStyle(h).color, st = getComputedStyle(h).fontStyle; return [...h.querySelectorAll('*')].some(e => { const s = getComputedStyle(e), t = txt(e); return t && t.split(' ').length <= 3 && t.length < txt(h).length * 0.6 && (s.color !== c || s.fontStyle !== st); }); }), 1);
  hit('arrow-buttons', all('a, button').filter(el => /[→↗➔›»]\s*$/.test(txt(el))), 2);
  hit('middle-dot-meta', leaf.filter(el => (own(el).match(/ · /g) || []).length >= 1 && own(el).length < 90), 3);
  const cards = {}; for (const el of all('main div, main li, main article, main a')) { const s = getComputedStyle(el), r = el.getBoundingClientRect(); if (parseFloat(s.borderTopLeftRadius) >= 8 && r.width > 160 && r.height > 100 && r.width < innerWidth * 0.6 && (s.boxShadow !== 'none' || s.borderTopWidth !== '0px')) (cards[[s.borderTopLeftRadius, s.boxShadow, s.backgroundColor, Math.round(r.width / 8)].join()] ??= []).push(el); }
  hit('identical-cards', Object.values(cards).sort((a, b) => b.length - a.length)[0] || [], 6);
  const grads = [...document.querySelectorAll('body, body *')].filter(el => /gradient/.test(getComputedStyle(el).backgroundImage) && vis(el));
  const hue = (r, g, b) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; if (d < 60) return -1; return (60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4)); };
  hit('purple-gradient', grads.filter(el => { const h = [...getComputedStyle(el).backgroundImage.matchAll(/rgba?\((\d+), (\d+), (\d+)/g)].map(m => hue(+m[1], +m[2], +m[3])).filter(x => x >= 0); return h.some(x => x > 250 && x < 320); }).map(el => '<' + el.tagName.toLowerCase() + ' class="' + (el.getAttribute('class') || '') + '">'), 1);
  hit('gradient-text', grads.filter(el => /text/.test(getComputedStyle(el).webkitBackgroundClip)), 1);
  hit('glass-panels', all('body *').filter(el => /blur/.test(getComputedStyle(el).backdropFilter || '') && !el.matches('header, nav, header *')), 2);
  hit('emoji-icons', leaf.filter(el => /^\p{Extended_Pictographic}\uFE0F?$/u.test(own(el))), 3);
  const sectionsCentered = all('main > section, main > div').filter(s => { const h = s.querySelector('h2'); return h && getComputedStyle(h).textAlign === 'center'; });
  hit('everything-centered', sectionsCentered, 5);
  const fam = getComputedStyle(all('h1')[0] || document.body).fontFamily.split(',')[0].replace(/["']/g, '');
  if (unchosen.some(f => f.toLowerCase() === fam.toLowerCase())) out['default-headline-font'] = { count: 1, examples: [fam] };
  hit('stock-phrases', leaf.map(own).filter(t => /\b(seamless(ly)?|supercharge|unlock the power|elevate your|game.?chang|effortless(ly)?|next.level|cutting.edge|in today's|look no further|revolutioni[sz]e)\b/i.test(t)), 1);
  hit('placeholder-copy', leaf.map(own).filter(t => /lorem ipsum|\bTODO\b|\bTBD\b|your (text|headline) here|\[[a-z ]+here\]/i.test(t)), 1);
  return out;
}

/** Counts elements that start faded and shifted. Must run before any scroll, with motion allowed. */
export function hiddenReveals() {
  const els = [...document.querySelectorAll('main *, section *')].filter(el => { const s = getComputedStyle(el); if (s.opacity !== '0' || s.transform === 'none') return false; const m = s.transform.match(/matrix\(([^)]+)\)/); return m && Math.abs(+m[1].split(',')[5]) > 4; });
  return { count: els.length, sections: new Set(els.map(e => e.closest('section'))).size };
}

/** Turns raw measurements into named brand roles. Heuristic: a person must confirm each one. */
export async function roles(page, d) {
  const c = v => { const p = parseColor(v); return p && p[3] > 0.5 ? p : null; };
  const list = a => a.map(x => ({ rgb: c(x.value), weight: x.weight })).filter(x => x.rgb);
  const bgs = list(d.backgrounds), page0 = c(d.page.background) || [255, 255, 255, 1], grounds = list(d.grounds);
  // The ground that carries most of the text is the brand's background, unless the page color carries nearly as much.
  const own = grounds.find(g => deltaE(g.rgb, page0) < 1)?.weight || 0, bg = grounds[0] && own < grounds[0].weight * 0.6 ? grounds[0].rgb : page0;
  const on = ground => { const sum = {}; for (const p of d.pairs) { const [g, t] = p.value.split('|'); if (c(g) && c(t) && deltaE(c(g), ground) < 1) sum[t] = (sum[t] || 0) + p.weight; } return Object.entries(sum).sort((a, b) => b[1] - a[1]).map(([v, weight]) => ({ rgb: c(v), weight })); };
  const texts = [...on(bg), ...list(d.textColors)];
  const ink = texts.find(t => contrast(t.rgb, bg) >= 7)?.rgb || texts.find(t => contrast(t.rgb, bg) >= 4.5)?.rgb || [17, 17, 17, 1];
  const filled = d.buttons.filter(b => c(b.background) && deltaE(c(b.background), bg) > 6);
  const main = filled.sort((a, b) => chroma(c(b.background)) - chroma(c(a.background)))[0] || d.buttons[0];
  const accent = main && c(main.background) ? c(main.background) : texts.filter(t => chroma(t.rgb) > 6)[0]?.rgb || null;
  const alt = bgs.find(b => deltaE(b.rgb, bg) > 1 && contrast(b.rgb, bg) < 1.6)?.rgb;
  const isDark = x => contrast(x, [255, 255, 255]) > 9;
  const dark = isDark(bg) ? bg : bgs.find(b => isDark(b.rgb))?.rgb;
  const muted = texts.find(t => deltaE(t.rgb, ink) > 8 && contrast(t.rgb, bg) >= 3 && chroma(t.rgb) < 8)?.rgb;
  const line = list(d.borders)[0]?.rgb;
  const h = v => (v ? hex(v) : null);
  const mono = d.families.find(f => /mono|menlo|consolas/i.test(f.value))?.value || null;
  return {
    name: (d.logo.text || d.logo.images[0]?.alt || d.title.split(/[|·:–—-]/)[0]).trim().slice(0, 40),
    colors: { bg: h(bg), bgAlt: h(alt), ink: h(ink), muted: h(muted), line: h(line), accent: h(accent), onAccent: main ? h(c(main.color)) : null, dark: h(dark), onDark: dark ? h(isDark(bg) ? ink : on(dark)[0]?.rgb || [255, 255, 255]) : null },
    fonts: { display: d.type.h1?.family || d.type.h2?.family || null, body: d.type.body?.family || null, mono, rendered: { h1: await renderedFont(page, 'h1'), body: await renderedFont(page, 'main p, section p, p', 40), button: main ? await renderedFont(page, 'button, a[class*=btn i], a[class*=button i], a[class*=cta i]') : null } },
    radius: { button: main?.radius || null, card: d.cards.find(x => x.radius !== '0px')?.radius || (d.cards.length ? '0px' : null) },
  };
}
