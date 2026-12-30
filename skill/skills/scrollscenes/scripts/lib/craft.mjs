// In-page measurements for craft-lint.mjs: type, spacing, shape and motion. Not a command.
// Each function runs in the page and returns values, not judgments about taste.

/** Display and body faces that read as unchosen when no brand asked for them. */
export const UNCHOSEN = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Poppins', 'Source Sans', 'Source Sans 3', 'Source Sans Pro', 'Nunito', 'Montserrat', 'Raleway', 'Work Sans', 'DM Sans', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif', 'serif', 'Arial', 'Helvetica', 'Helvetica Neue',
  'Merriweather', 'Lora', 'Georgia', 'Playfair Display', 'Cormorant Garamond', 'DM Serif Display', 'Fraunces', 'Instrument Serif', 'Space Grotesk', 'Bebas Neue', 'Unbounded'];

/** Before any scroll: remember what starts hidden, so an entrance can be told from a state change. */
export function arm() {
  window.__hidden = new Set([...document.querySelectorAll('body *')].filter(e => +getComputedStyle(e).opacity < 0.1));
}

export function craft() {
  // ---------- helpers ----------
  const px = v => parseFloat(v) || 0, round = v => Math.round(v * 10) / 10;
  const split = s => { const out = []; let d = 0, cur = ''; for (const c of s || '') { if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += c; } if (cur.trim()) out.push(cur.trim()); return out; };
  const sec = t => (/ms$/.test(t) ? parseFloat(t) : parseFloat(t) * 1000) || 0;
  const name = e => { const c = (e.getAttribute('class') || '').trim().split(/\s+/)[0]; return e.tagName.toLowerCase() + (e.id ? '#' + e.id : c ? '.' + c : ''); };
  const words = e => (e.textContent || '').replace(/\s+/g, ' ').trim();
  const alpha = e => { let o = 1; for (let p = e; p; p = p.parentElement) o *= +getComputedStyle(p).opacity; return o; };
  const srOnly = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p), r = p.getBoundingClientRect(); if ((s.overflow !== 'visible' || s.clipPath !== 'none') && (r.width < 3 || r.height < 3)) return true; } return false; };
  const boxed = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const html = [...document.querySelectorAll('body *')].filter(e => e instanceof HTMLElement && !e.closest('script, style, noscript, template, svg'));
  const seen = html.filter(boxed);
  const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 0);
  // Copy a visitor reads. Drawings and screen-reader-only text have their own rules.
  const copy = seen.filter(e => own(e) && !e.closest('[aria-hidden=true]') && !srOnly(e));
  const paints = s => (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent') || s.backgroundImage !== 'none' || s.borderTopWidth !== '0px' || s.boxShadow !== 'none' || s.overflow !== 'visible';
  const ctx = document.createElement('canvas').getContext('2d');
  const advance = (s, t) => { ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; return ctx.measureText(t).width; };
  const linesOf = e => { const r = document.createRange(); r.selectNodeContents(e); const rows = []; for (const b of r.getClientRects()) { if (b.width < 1) continue; const row = rows.find(x => Math.abs(x.mid - (b.top + b.bottom) / 2) < b.height * 0.5); if (row) { row.l = Math.min(row.l, b.left); row.r = Math.max(row.r, b.right); } else rows.push({ mid: (b.top + b.bottom) / 2, l: b.left, r: b.right }); } return rows; };
  const out = { vw: innerWidth };

  // ---------- stylesheets ----------
  const rules = [], frames = {}, faces = []; let unreadable = 0, reducedCss = 0, scrollDriven = 0;
  const active = r => { try { return r instanceof CSSMediaRule ? matchMedia(r.media.mediaText).matches : r instanceof CSSSupportsRule ? CSS.supports(r.conditionText) : true; } catch { return true; } };
  const walk = (list, on, parent) => { for (const r of list) {
    if (r instanceof CSSMediaRule && /prefers-reduced-motion/.test(r.media.mediaText)) reducedCss++;
    if (r instanceof CSSKeyframesRule && on) frames[r.name] = r;
    if (r instanceof CSSFontFaceRule) faces.push({ family: r.style.getPropertyValue('font-family').replace(/["']/g, ''), weight: r.style.getPropertyValue('font-weight'), src: r.style.getPropertyValue('src'), display: r.style.getPropertyValue('font-display'), urls: [...r.style.getPropertyValue('src').matchAll(/url\(["']?([^"')]+)/g)].map(m => { try { return new URL(m[1], r.parentStyleSheet?.href || document.baseURI).href; } catch { return m[1]; } }) });
    const here = on && active(r), sel = r instanceof CSSStyleRule ? (parent ? (r.selectorText.includes('&') ? r.selectorText.replace(/&/g, `:is(${parent})`) : `:is(${parent}) ${r.selectorText}`) : r.selectorText) : parent;
    if (r instanceof CSSStyleRule && here) { rules.push({ sel, style: r.style }); if (/animation-timeline:|scroll-timeline|view-timeline/.test(r.cssText)) scrollDriven++; }
    if (r.styleSheet) { try { walk(r.styleSheet.cssRules, here, null); } catch { unreadable++; } } else if (r.cssRules && !(r instanceof CSSKeyframesRule)) walk(r.cssRules, here, sel);
  } };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules, true, null); } catch { unreadable++; } }
  const query = sel => { try { return [...document.querySelectorAll(sel)]; } catch { return []; } };
  const TR = ['transition-property', 'transition-duration', 'transition-timing-function', 'transition-delay'];
  const trans = s => { const p = split(s.transitionProperty), d = split(s.transitionDuration), f = split(s.transitionTimingFunction), l = split(s.transitionDelay); return p.map((prop, i) => ({ prop, dur: sec(d[i % d.length]), fn: f[i % f.length], delay: sec(l[i % l.length]) })).filter(t => t.dur > 0 && t.prop !== 'none'); };
  /** What a rule's own transition works out to, with its variables resolved where it applies. */
  const ruleTrans = (style, host) => {
    if (!style.getPropertyValue('transition') && !style.getPropertyValue('transition-duration')) return null;
    const i = document.createElement('i'); for (const p of ['transition', ...TR]) { const v = style.getPropertyValue(p); if (v) i.style.setProperty(p, v, 'important'); }
    (host || document.body).append(i); const t = trans(getComputedStyle(i)); i.remove(); return t;
  };
  const touches = (t, prop) => t === 'all' || t === prop || prop.startsWith(t + '-');

  // ---------- fonts ----------
  const fam = s => split(s.fontFamily)[0]?.replace(/["']/g, '') || '', fams = {};
  for (const e of copy) { const s = getComputedStyle(e), f = fam(s); if (!f) continue; fams[f] ??= { family: f, chars: 0, mono: Math.abs(advance(s, 'iiii') - advance(s, 'WWWW')) < 0.5, first: false }; fams[f].chars += words(e).length; if (e.getBoundingClientRect().top < innerHeight) fams[f].first = true; }
  const h1 = copy.find(e => e.closest('h1')) || copy.find(e => e.closest('h2'));
  out.fonts = { families: Object.values(fams).sort((a, b) => b.chars - a.chars), display: h1 ? fam(getComputedStyle(h1)) : '', unreadable,
    noDisplay: [...new Set([...faces.filter(f => !f.display && f.urls.length).map(f => `${f.family} ${f.weight || ''}`.trim()), ...(unreadable ? [...document.fonts].filter(f => f.display === 'auto' && !faces.some(x => x.family === f.family.replace(/["']/g, ''))).map(f => f.family.replace(/["']/g, '')) : [])])], faces: faces.filter(f => f.urls.length).length,
    preload: [...document.querySelectorAll('link[rel~=preload][as=font]')].map(l => { const f = faces.find(f => f.urls.includes(l.href)); return { file: l.href.split('/').pop(), family: f?.family || '', used: !!f && !!fams[f.family]?.first }; }) };

  // ---------- type ----------
  const running = copy.filter(e => e.matches('p, li, dd, blockquote') && words(e).length >= 40), sizes = {};
  for (const e of running) { const k = round(px(getComputedStyle(e).fontSize)); sizes[k] = (sizes[k] || 0) + words(e).length; }
  out.body = +(Object.entries(sizes).sort((a, b) => b[1] - a[1])[0]?.[0] || 0);
  out.smallBody = running.filter(e => words(e).length >= 120 && px(getComputedStyle(e).fontSize) < 15.95).map(e => `${round(px(getComputedStyle(e).fontSize))}px "${words(e).slice(0, 30)}"`);
  const tiny = {}; for (const e of copy) { const z = px(getComputedStyle(e).fontSize); if (z < 11.95 && z > 0) (tiny[`${round(z)}px ${name(e)}`] ??= words(e).slice(0, 24)); }
  out.tiny = Object.entries(tiny).map(([k, t]) => `${k} "${t}"`);
  out.measure = [];
  for (const e of copy) {
    if (!e.matches('p, li, dd, blockquote') || words(e).length < 80 || e.querySelector('p, li, div')) continue;
    const s = getComputedStyle(e), ch = advance(s, '0'), rows = linesOf(e); if (!ch) continue;
    const wide = Math.max(...rows.map(r => r.r - r.l)) / ch, room = (e.clientWidth - px(s.paddingLeft) - px(s.paddingRight)) / ch;
    if (rows.length >= 2 && wide > 75.5) out.measure.push(`${Math.round(wide)}ch "${words(e).slice(0, 28)}"`);
    else if (rows.length >= 3 && room < 44.5 && px(getComputedStyle(e).fontSize) < 32 /* a quote in display type may be narrow */) out.measure.push(`${Math.round(room)}ch "${words(e).slice(0, 28)}"`);
  }
  out.leading = []; out.tracking = [];
  for (const e of copy) {
    const s = getComputedStyle(e), z = px(s.fontSize), head = !!e.closest('h1, h2'); if (!head && z < 32) continue;
    const t = words(e), upper = s.textTransform === 'uppercase' || (t.length > 3 && t === t.toUpperCase() && /[A-Z]{3}/.test(t)), lh = s.lineHeight === 'normal' ? 1.2 : px(s.lineHeight) / z;
    if ((head || linesOf(e).length > 1) && lh < (upper ? 0.995 : 0.895)) out.leading.push(`${lh.toFixed(2)}${upper ? ' uppercase' : ''} "${t.slice(0, 28)}"`);
    const ls = px(s.letterSpacing) / z; if (ls < -0.0705) out.tracking.push(`${ls.toFixed(3)}em "${t.slice(0, 28)}"`);
  }

  // ---------- spacing ----------
  const vh = innerHeight, sections = seen.filter(e => e.matches('main > section, main > div, main > article, body > section') && e.getBoundingClientRect().height > 80), sectionPad = new Set();
  const isCard = c => { const s = getComputedStyle(c); return px(s.borderTopLeftRadius) > 0 || px(s.borderTopWidth) > 0 || s.boxShadow !== 'none' || !/, 0\)$|transparent/.test(s.backgroundColor); };
  out.sections = [];
  for (const e of sections) {
    const chain = []; for (let p = e, k = 0; p && k < 3; k++) { chain.push(p); const kids = [...p.children].filter(c => boxed(c) && !/absolute|fixed/.test(getComputedStyle(c).position)); p = kids.length === 1 || k === 0 ? kids[0] : null; if (p && p.closest('svg')) p = null; }
    const r = e.getBoundingClientRect(), side = k => { let sum = 0; for (const c of chain) { const b = c.getBoundingClientRect(), v = px(getComputedStyle(c)['padding' + k]); if (c !== e && (!/^(DIV|HEADER|ARTICLE)$/.test(c.tagName) || isCard(c))) break; /* the padding inside a card is not the section's */ if (c !== e && Math.abs(k === 'Top' ? b.top - r.top - sum : r.bottom - sum - b.bottom) > 2) break; if (v) sectionPad.add(c); sum += v; } return round(sum); };
    const top = side('Top'), bottom = side('Bottom');
    const scene = r.height >= vh * 0.9 && ([...e.querySelectorAll('*')].some(c => getComputedStyle(c).position === 'sticky' && c.getBoundingClientRect().height > vh * 0.6) || chain.some(c => px(getComputedStyle(c).minHeight) >= vh * 0.8 || px(getComputedStyle(c).height) >= vh * 0.99 && !top && !bottom));
    const h = e.querySelector('h1, h2, h3'); out.sections.push({ name: h ? words(h).slice(0, 28) : name(e), top, bottom, scene });
  }
  const space = {}; for (const e of seen) {
    if (srOnly(e)) continue;
    const s = getComputedStyle(e), m = e.computedStyleMap(), add = (p, v) => { v = Math.abs(v); if (v > 4) (space[p.replace(/-(top|bottom|left|right)$/, '') + '|' + round(v)] ??= { n: 0, at: name(e) }).n++; };
    for (const p of ['padding-top', 'padding-bottom', 'padding-left', 'padding-right', 'margin-top', 'margin-bottom', 'margin-left', 'margin-right']) {
      if (sectionPad.has(e) && /^padding-(top|bottom)/.test(p)) continue; // check 12 looks at these
      const v = m.get(p); if (v?.unit === 'px') add(p, v.value); // auto and % are not design values
    }
    if (/flex|grid/.test(s.display) && e.children.length > 1) for (const p of ['row-gap', 'column-gap']) { const v = m.get(p); if (v?.unit === 'px') add('gap', v.value); }
  }
  out.space = space;
  const block = e => { const r = document.createRange(); r.selectNodeContents(e); const a = r.getBoundingClientRect(); return a.width && a.height && !e.matches('img, svg, video, canvas, input, button, a, table, ul, ol, dl') ? a : e.getBoundingClientRect(); };
  out.headings = [];
  for (const h of seen.filter(e => e.matches('h2, h3') && !srOnly(e) && !e.closest('[aria-hidden=true]') && alpha(e) > 0.5)) {
    if (/absolute|fixed|sticky/.test(getComputedStyle(h).position)) continue;
    const b = block(h), meets = r => r.width && r.height && Math.min(r.right, b.right) - Math.max(r.left, b.left) > 4, flow = c => c && boxed(c) && !/absolute|fixed/.test(getComputedStyle(c).position);
    const find = dir => { for (let p = h, k = 0; p && k < 3 && !p.matches('section, article, main'); p = p.parentElement, k++) for (let c = p[dir]; c; c = c[dir]) if (flow(c)) return dir === 'nextElementSibling' && k ? null : block(c); return null; };
    const up = find('previousElementSibling'), down = find('nextElementSibling'); if (!up || !down || !meets(up) || !meets(down)) continue;
    const above = b.top - up.bottom, below = down.top - b.bottom; if (above < -2 || below < 4) continue;
    if (below > above + 1.5) out.headings.push(`${Math.round(above)}px above, ${Math.round(below)}px below "${words(h).slice(0, 28)}"`);
  }

  // ---------- radii ----------
  const radii = {}, nested = {}; const rad = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(), v = s.borderTopLeftRadius; if (v === '0px' || r.width <= 24 || !paints(s) && !/^(IMG|VIDEO)$/.test(e.tagName)) return null; const n = /%/.test(v) ? (parseFloat(v) / 100) * r.width : px(v); return n * 2 >= Math.min(e.offsetWidth || r.width, e.offsetHeight || r.height) - 1 ? 'pill' : round(n); };
  for (const e of seen) { const n = rad(e); if (n === null || n === 'pill') continue; (radii[n] ??= { n: 0, at: name(e) }).n++; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = rad(p); if (o === null) continue; if (o !== 'pill' && n > o + 0.5) nested[`${n}px ${name(e)} inside ${o}px ${name(p)}`] = [n, o]; break; } }
  out.radii = radii; out.nested = nested;

  // ---------- motion ----------
  const M = { all: {}, linear: {}, slow: {}, over: {}, layout: {}, easeIn: {}, exit: {}, stagger: {}, zero: {} }, put = (k, id, v) => { M[k][id] ??= v; };
  const LAYOUT = /^(width|height|min-width|max-width|min-height|max-height|inline-size|block-size|top|left|right|bottom|inset|margin|padding)(-|$)/;
  const bez = f => f.match(/^cubic-bezier\(([^)]+)\)/)?.[1].split(',').map(Number), over = f => { const b = bez(f); if (b) return b[1] < 0 || b[1] > 1 || b[3] < 0 || b[3] > 1; const l = f.match(/^linear\((.+)\)/); return !!l && split(l[1]).some(x => parseFloat(x) > 1.001 || parseFloat(x) < -0.001); };
  const slowStart = f => { if (f === 'ease-in' || f === 'ease-in-out') return true; const b = bez(f); return !!b && Math.abs(b[1]) < 0.011 && b[0] > 0.4; };
  let moves = scrollDriven > 0 || !!document.querySelector('video[autoplay]');
  const every = [...document.querySelectorAll('body *')].filter(e => !e.closest('script, style, template, defs')), groups = new Map();
  const queue = (e, key, delay) => { const g = groups.get(e.parentElement) || groups.set(e.parentElement, {}).get(e.parentElement); (g[key] ??= []).push(delay); };
  for (const e of every) {
    const s = getComputedStyle(e);
    for (const t of trans(s)) {
      const id = `${name(e)} ${t.prop} ${t.dur}ms`;
      if (t.prop === 'all') put('all', `${name(e)} ${t.dur}ms`, 1);
      if (t.fn === 'linear' && t.prop !== 'visibility') put('linear', id, 1);
      if (over(t.fn)) put('over', `${name(e)} ${t.fn}`, t.fn);
      if (LAYOUT.test(t.prop)) put('layout', id, 1);
      if (!/color|visibility|opacity|fill|stroke$|shadow|text-decoration|all/.test(t.prop)) moves = true;
      if (window.__hidden?.has(e) && +s.opacity > 0.9 && /^(opacity|transform|translate|scale|clip-path|all)$/.test(t.prop)) { if (slowStart(t.fn)) put('easeIn', `${id} ${t.fn}`, 1); queue(e, 'transition', t.delay); }
    }
    if (s.animationName !== 'none') split(s.animationName).forEach((n, i, all) => {
      const at = p => { const l = split(p); return l[i % l.length]; }, kf = frames[n], tied = at(s.animationTimeline || 'auto') !== 'auto', fn = at(s.animationTimingFunction), dur = sec(at(s.animationDuration)); if (!kf) return;
      moves = true; if (over(fn)) put('over', `${n} ${fn}`, fn);
      const list = [...kf.cssRules], from = list.find(k => /(^|,)\s*(0%|from)/.test(k.keyText)), still = from && /(100%|to\b)/.test(from.keyText);
      const enters = from && !still && at(s.animationIterationCount) !== 'infinite' && ((from.style.opacity !== '' && +from.style.opacity < 0.2) || from.style.clipPath || /scale|translate/.test(from.style.transform + (from.style.scale ? 'scale' : '') + (from.style.translate ? 'translate' : '')));
      if (enters && !tied && dur > 20) { const f = from.style.animationTimingFunction || fn; if (slowStart(f)) put('easeIn', `${n} ${dur}ms ${f}`, 1); queue(e, n, sec(at(s.animationDelay))); }
      for (const k of list) for (const p of k.style) if (LAYOUT.test(p)) put('layout', `@keyframes ${n} ${p}`, 1);
    });
  }
  for (const [parent, g] of groups) for (const [key, raw] of Object.entries(g)) {
    const d = [...new Set(raw.map(Math.round))].sort((a, b) => a - b); if (d.length < 2) continue;
    const step = Math.max(...d.slice(1).map((v, i) => v - d[i])), spread = d.at(-1) - d[0];
    if (step > 81 || spread > 501) put('stagger', `${key} in ${name(parent)}: ${step}ms between items, last starts ${spread}ms after the first`, 1);
  }
  const STATE = /:(hover|focus-visible|focus-within|focus|active)\b/g, OPEN = /(\.(?:is-|has-)?(?:open|opened|on|active|show|shown|visible|in|entered|expanded)\b|\[open\]|\[aria-expanded="?true"?\])/;
  for (const { sel, style } of rules) {
    if (/scale\(\s*0(\.0+)?\s*(,\s*0(\.0+)?\s*)?\)|scale3d\(\s*0\s*,\s*0/.test(style.transform) || /^0(\.0+)?( 0(\.0+)?)?$/.test(style.scale)) put('zero', sel.slice(0, 50), 1);
    for (const one of split(sel)) {
      const pseudo = one.match(/::(before|after)/)?.[0], bare = one.replace(/::(before|after)/, '');
      if (STATE.test(bare)) {
        STATE.lastIndex = 0; const e = query(bare.replace(STATE, '') || '*')[0]; STATE.lastIndex = 0; if (!e) continue;
        const rest = trans(getComputedStyle(e, pseudo)), there = ruleTrans(style, e), use = there || rest, changed = [...style].filter(p => !p.startsWith('transition'));
        for (const p of changed) for (const t of use.filter(t => touches(t.prop, p))) {
          const id = `${one.slice(0, 44)} ${t.prop} ${t.dur}ms`; if (t.dur > 200) put('slow', id, t.dur); if (t.fn === 'linear') put('linear', id, 1);
          const back = there && rest.find(x => touches(x.prop, p)); if (back && back.dur > t.dur + 1) put('exit', `${one.slice(0, 44)} ${p}: in ${t.dur}ms, out ${back.dur}ms`, 1);
        }
      } else {
        const t = ruleTrans(style, query(bare)[0]?.parentElement); if (!t) continue;
        for (const x of t) { const id = `${one.slice(0, 44)} ${x.prop} ${x.dur}ms`; if (x.prop === 'all') put('all', id, 1); if (x.fn === 'linear' && x.prop !== 'visibility') put('linear', id, 1); if (over(x.fn)) put('over', `${one.slice(0, 44)} ${x.fn}`, x.fn); if (LAYOUT.test(x.prop)) put('layout', id, 1); }
        if (OPEN.test(bare)) { const e = query(bare.replace(OPEN, ''))[0]; if (e) for (const x of t) { const back = trans(getComputedStyle(e, pseudo)).find(b => b.prop === x.prop); if (back && !e.matches(bare) && back.dur > x.dur + 1) put('exit', `${one.slice(0, 44)} ${x.prop}: in ${x.dur}ms, out ${back.dur}ms`, 1); } }
      }
    }
  }
  for (const [n, kf] of Object.entries(frames)) for (const k of kf.cssRules) if (/scale\(\s*0(\.0+)?\s*(,\s*0(\.0+)?\s*)?\)|scale3d\(\s*0\s*,\s*0/.test(k.style.transform) || /^0(\.0+)?( 0(\.0+)?)?$/.test(k.style.scale)) put('zero', `@keyframes ${n} ${k.keyText}`, 1);
  // Exits written as their own keyframes: fade-out next to fade-in.
  const used = {}; for (const { style } of rules) if (style.animationName) split(style.animationName).forEach((n, i) => { const d = split(style.animationDuration); used[n] = Math.max(used[n] || 0, sec(d[i % d.length] || '0')); });
  for (const n in used) { const m = n.match(/^(.*?)(in|enter|open|show)(.*)$/i); if (!m) continue; const x = [['in', 'out'], ['enter', 'exit'], ['enter', 'leave'], ['open', 'close'], ['show', 'hide']].filter(([a]) => a === m[2].toLowerCase()).map(([, b]) => m[1] + b + m[3]).find(b => used[b]); if (x && used[x] > used[n]) put('exit', `${n} ${used[n]}ms, ${x} ${used[x]}ms`, 1); }
  out.motion = M; out.moves = moves; out.reducedCss = reducedCss;
  return out;
}
