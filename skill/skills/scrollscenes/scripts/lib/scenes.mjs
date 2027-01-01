// What a screen is made of: pictures, drawings, product interface or only type. Used by ambition-check.mjs. Not a command.
//
// It measures pixels and layout. It never reads data-exhibit, data-mockup or data-diagram, so a marker cannot turn a flat scene
// into a rich one. The same screen is photographed four times:
//   shown   as a visitor sees it
//   bare    without text, header bars and docks
//   keyed   bare, with every photo, video and canvas painted in one key color: where pictures are, through clips, masks and scrims
//   drawn   bare, without photos, videos and canvases: what is left is drawn in code
// A fifth one, act, only hides the bars. second-act.mjs uses it.
import zlib from 'node:zlib';

export const TILE = 16; // CSS px

/** Reads a PNG screenshot (8 bit, RGB or RGBA) into { w, h, n, d }. */
export function png(buf) {
  let w, h, n, i = 8; const parts = [];
  while (i < buf.length) { const size = buf.readUInt32BE(i), kind = buf.toString('latin1', i + 4, i + 8), at = i + 8; if (kind === 'IHDR') { w = buf.readUInt32BE(at); h = buf.readUInt32BE(at + 4); n = buf[at + 9] === 6 ? 4 : 3; } if (kind === 'IDAT') parts.push(buf.subarray(at, at + size)); i = at + size + 4; }
  const raw = zlib.inflateSync(Buffer.concat(parts)), row = w * n, d = new Uint8Array(row * h);
  for (let y = 0, p = 0; y < h; y++) {
    const f = raw[p++], o = y * row;
    for (let x = 0; x < row; x++, p++) {
      const a = x >= n ? d[o + x - n] : 0, b = y ? d[o + x - row] : 0, c = x >= n && y ? d[o + x - row - n] : 0; let v = 0;
      if (f === 1) v = a; else if (f === 2) v = b; else if (f === 3) v = (a + b) >> 1; else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      d[o + x] = raw[p] + v;
    }
  }
  return { w, h, n, d };
}
const lum = (s, i) => 0.3 * s.d[i] + 0.59 * s.d[i + 1] + 0.11 * s.d[i + 2];

/** Mean difference of two shots, 0 to 100. dy: the page moved up by dy px between them. step: compare every nth pixel. */
export function change(a, b, dy = 0, step = 3) {
  let sum = 0, k = 0;
  for (let y = 0; y < a.h - dy; y += step) for (let x = 0; x < a.w; x += step) { sum += Math.abs(lum(a, ((y + dy) * a.w + x) * a.n) - lum(b, (y * b.w + x) * b.n)); k++; }
  return k ? sum / k / 2.55 : 100;
}
/** The change that scrolling alone does not explain. */
export const own = (a, b, dy) => { let m = change(a, b); for (const d of [dy - 1, dy, dy + 1]) if (d > 0 && d < a.h * 0.8) m = Math.min(m, change(a, b, d)); return m; };
/** Mean difference inside one box, in px of the shot. */
export function inside(a, b, [x0, y0, x1, y1]) {
  let sum = 0, k = 0; x0 = Math.max(0, Math.round(x0)); y0 = Math.max(0, Math.round(y0)); x1 = Math.min(a.w, Math.round(x1)); y1 = Math.min(a.h, Math.round(y1));
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { sum += Math.abs(lum(a, (y * a.w + x) * a.n) - lum(b, (y * b.w + x) * b.n)); k++; }
  return k ? sum / k : 0;
}

/**
 * Tiles with something to look at. Flat color does not count, and neither does a straight edge or a plain vertical or horizontal
 * gradient: borders, rules, the sides of cards and form fields are layout, not a scene.
 */
export function detail(s, scale) {
  const t = Math.max(4, Math.round(TILE * scale)), cols = Math.floor(s.w / t), rows = Math.floor(s.h / t), on = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const at = (x, y) => lum(s, ((r * t + y) * s.w + c * t + x) * s.n); let sum = 0, sq = 0, across = 0, down = 0;
    for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) { const v = at(x, y); sum += v; sq += v * v; across = Math.max(across, Math.abs(v - at(0, y))); down = Math.max(down, Math.abs(v - at(x, 0))); }
    const m = sum / (t * t); on[r * cols + c] = Math.sqrt(Math.max(0, sq / (t * t) - m * m)) >= 2.5 && across > 4 && down > 4 ? 1 : 0;
  }
  return { cols, rows, on, share: on.reduce((a, b) => a + b, 0) / on.length };
}

/** Runs in the page once: marks pictures, bars and gradient text, and adds the styles for the bare, keyed and drawn shots. */
export function prepare() {
  document.getElementById('ss-scenes')?.remove(); const vw = innerWidth, vh = innerHeight, root = document.documentElement;
  const svg = (t, a = {}, p) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
  const box = svg('svg', { id: 'ss-scenes', width: 0, height: 0, style: 'position:absolute' }, document.body), f = svg('filter', { id: 'ss-key', x: 0, y: 0, width: 1, height: 1, 'color-interpolation-filters': 'sRGB' }, box);
  svg('feFlood', { 'flood-color': '#f0f' }, f); svg('feComposite', { in2: 'SourceAlpha', operator: 'in' }, f);
  const photo = u => /url\(|image-set\(/.test(u) && !/^[^(]*url\(["']?(data:image\/svg|[^"')]*\.svg)/i.test(u);
  for (const e of document.querySelectorAll('body, body *')) {
    const s = getComputedStyle(e), tag = e.tagName.toLowerCase();
    if (['img', 'video', 'canvas'].includes(tag) ? !(tag === 'img' && /\.svg(\?|#|$)|^data:image\/svg/i.test(e.currentSrc || e.src)) : tag === 'image' && !/\.svg(\?|#|$)|^data:image\/svg/i.test(e.href?.baseVal || '')) e.setAttribute('data-ss-photo', '');
    if (photo(s.backgroundImage)) e.setAttribute('data-ss-ground', '');
    for (const p of ['before', 'after']) if (photo(getComputedStyle(e, '::' + p).backgroundImage)) e.setAttribute('data-ss-' + p, '');
    if (/text/.test(s.webkitBackgroundClip || '')) e.setAttribute('data-ss-clip', '');
    const r = e.getBoundingClientRect();
    if ((s.position === 'fixed' && r.width * r.height < vw * vh * 0.4) || (s.position === 'sticky' && r.height < 140 && r.width > vw * 0.6 && s.top !== 'auto')) e.setAttribute('data-ss-bar', '');
  }
  // The headlines, and a scene marked data-climax. A mark around a headline counts for the headline.
  [...document.querySelectorAll('h1, h2, [data-climax]')].filter(e => /^H[12]$/.test(e.tagName) || !e.querySelector('h1, h2')).forEach((e, i) => e.setAttribute('data-ss-head', i));
  const M = m => `html[data-ss-shot~="${m}"]`, key = 'background:linear-gradient(#f0f,#f0f)!important', none = 'background-image:none!important';
  const css = document.createElement('style'); css.id = 'ss-scenes-css';
  css.textContent = `html{scroll-behavior:auto!important}${M('bare')} *,${M('bare')} *::before,${M('bare')} *::after{-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;transition:none!important}
${M('bare')} [data-ss-clip]{background-image:none!important}${M('bare')} [data-ss-bar],${M('bare')} [data-ss-bar] *,${M('act')} [data-ss-bar],${M('act')} [data-ss-bar] *{visibility:hidden!important}
${M('keyed')} [data-ss-photo]{filter:url(#ss-key)!important}${M('keyed')} [data-ss-ground]{${key}}${M('keyed')} [data-ss-before]::before{${key}}${M('keyed')} [data-ss-after]::after{${key}}
[data-ss-one]{filter:url(#ss-key)!important}[data-ss-solo],[data-ss-solo] *{-webkit-text-fill-color:transparent!important;text-shadow:none!important}
${M('drawn')} [data-ss-photo]{opacity:0!important}${M('drawn')} [data-ss-ground]{${none}}${M('drawn')} [data-ss-before]::before{${none}}${M('drawn')} [data-ss-after]::after{${none}}`;
  document.head.append(css); root.removeAttribute('data-ss-shot');
}

/** Runs in the page at one scroll position. Boxes are [x0, y0, x1, y1] in CSS px of the window, cut at its edges. */
export function look() {
  const vw = innerWidth, vh = innerHeight, memo = new Map();
  const seen = e => { if (!e || e === document.documentElement) return 1; if (memo.has(e)) return memo.get(e); const s = getComputedStyle(e), o = s.display === 'none' ? 0 : +s.opacity * seen(e.parentElement); memo.set(e, o); return o; };
  const shown = e => getComputedStyle(e).visibility !== 'hidden' && !e.closest('[data-ss-bar]') && seen(e) > 0.2;
  const cut = e => { const r = e.getBoundingClientRect(), b = [Math.max(0, r.left), Math.max(0, r.top), Math.min(vw, r.right), Math.min(vh, r.bottom)]; return b[2] > b[0] && b[3] > b[1] ? b.map(Math.round) : null; };
  const area = b => (b[2] - b[0]) * (b[3] - b[1]) / (vw * vh), words = e => (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim(), name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : '');
  const things = [], add = (kind, e, extra = {}) => { const b = shown(e) && cut(e); if (b && area(b) >= 0.02) things.push({ kind, box: b, name: name(e), ...extra }); };
  for (const [n, e] of [...document.querySelectorAll('[data-ss-photo]')].entries()) {
    const r = e.getBoundingClientRect();
    add('photo', e, { n, src: e.currentSrc || e.src || '', size: [Math.round(r.width), Math.round(r.height)] });
  }
  for (const e of document.querySelectorAll('[data-ss-ground], [data-ss-before], [data-ss-after]')) add('photo', e, { ground: true });
  for (const e of document.querySelectorAll('svg:not(#ss-scenes), img:not([data-ss-photo])')) if (!e.parentElement?.closest('svg')) add('drawing', e);
  // A product interface built in HTML is a panel with its own surface, several texts and several small parts. The page itself, a list of
  // questions or a text card is not one, whatever it is marked as.
  const surface = s => (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent') || s.boxShadow !== 'none' || parseFloat(s.borderTopWidth) > 0;
  const panels = [];
  for (const e of document.querySelectorAll('main *, section *, article *, figure *')) {
    if (e.children.length < 2 || e.closest('svg, details, [data-ss-bar]') || e.querySelector('h1, h2, details') || panels.some(p => p.contains(e))) continue;
    const s = getComputedStyle(e), b = cut(e); if (!b || area(b) < 0.1 || area(b) > 0.95 || !surface(s) || !shown(e)) continue;
    const all = [...e.querySelectorAll('*')].filter(x => !x.closest('svg') || x.tagName === 'svg'), texts = all.filter(x => [...x.childNodes].some(n => n.nodeType === 3 && n.data.trim())), long = texts.filter(x => words(x).length > 90).length;
    const parts = all.filter(x => { const r = x.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.width * r.height > vw * vh * 0.2) return false; return /^(BUTTON|INPUT|SELECT|TEXTAREA|SVG|IMG|CODE|TD|METER|PROGRESS)$/i.test(x.tagName) || surface(getComputedStyle(x)); }).length;
    if (texts.length >= 5 && parts >= 4 && long <= texts.length * 0.25) { panels.push(e); add('product', e); }
  }
  const heads = [...document.querySelectorAll('[data-ss-head]')].map((e, i) => { const size = parseFloat(getComputedStyle(e).fontSize), r = e.getBoundingClientRect(); return { i, text: words(e).slice(0, 70) || name(e), tag: e.tagName.toLowerCase(), marked: !!e.closest('[data-climax]'), display: /^H/.test(e.tagName) && size >= Math.max(40, vw * 0.045), box: [r.left, r.top, r.right, r.bottom].map(Math.round), seen: +seen(e).toFixed(2) }; });
  // Texts a visitor reads. Forms are the action, footers and captions are not scenes.
  const T = 'h1,h2,h3,h4,h5,p,li,dt,dd,summary,blockquote,td', count = {}, texts = [];
  for (const e of document.querySelectorAll(T)) {
    if (e.closest('header, footer, nav, form, figcaption, svg, [hidden], [data-ss-bar], [aria-hidden="true"]') || e.querySelector(T)) continue;
    const w = words(e); if (!w) continue; const id = e.tagName + w.slice(0, 80); count[id] = (count[id] || 0) + 1;
    const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > vh || seen(e) < 0.5) continue;
    const room = e.closest('section') || e.parentElement; texts.push({ id: id + count[id], text: w.slice(0, 60), under: words(room.querySelector('h1, h2, h3') || e).slice(0, 60), box: [r.left, r.top, r.right, r.bottom].map(Math.round) });
  }
  return { y: Math.round(scrollY), vw, vh, things, heads, texts };
}

/** Runs in the page: the stretches of the scroll where a screen-high element is held in place, merged. [[from, to]] in px. */
export function stages() {
  const vh = innerHeight, list = [];
  for (const e of document.querySelectorAll('body *')) {
    const s = getComputedStyle(e); if (s.position !== 'sticky' || s.top === 'auto' || e.offsetHeight < vh * 0.75 || !e.parentElement) continue;
    // A grid cell is the room that a sticky element has. Its end is where the parent, or the row, ends.
    let room = e.parentElement; while (getComputedStyle(room).display === 'contents' && room.parentElement) room = room.parentElement; // it has no box of its own
    const p = room.getBoundingClientRect(), top = parseFloat(s.top) || 0, from = p.top + scrollY - top, to = p.bottom + scrollY - top - e.offsetHeight;
    if (to - from > vh * 0.4) list.push([from, to]);
  }
  list.sort((a, b) => a[0] - b[0]); const out = [];
  for (const r of list) { const l = out.at(-1); if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else out.push([...r]); }
  return out.map(r => r.map(Math.round));
}

/**
 * What fills the screen, from the four shots of one moment. Shares are parts of the window, 0 to 1.
 *   picture  photo, film or canvas with real tones. A faint texture over a flat color is measured and left out
 *   product  an interface built in HTML
 *   drawing  SVG that does not lie on a picture. Line work on top of a photo belongs to the photo
 *   type     display type on a plain ground
 * score, 0 to 100: how much of the window these fill together, up to half less when light and dark lie close together.
 */
export function weigh({ shown, bare, keyed, drawn }, view, scale) {
  const t = Math.max(4, Math.round(TILE * scale)), line = detail(drawn, scale), { cols, rows } = line, total = cols * rows, all = detail(bare, scale);
  const cover = new Uint8Array(total), sum = new Float32Array(total), sq = new Float32Array(total);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    let there = 0, a = 0, b = 0;
    for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) { const i = ((r * t + y) * bare.w + c * t + x) * bare.n, k = Math.abs(keyed.d[i] - drawn.d[i]) + Math.abs(keyed.d[i + 1] - drawn.d[i + 1]) + Math.abs(keyed.d[i + 2] - drawn.d[i + 2]), full = Math.abs(255 - drawn.d[i]) + drawn.d[i + 1] + Math.abs(255 - drawn.d[i + 2]); if (k > full * 0.15) there++; const v = lum(bare, i) - lum(drawn, i); a += v; b += v * v; }
    const i = r * cols + c; cover[i] = there > t * t * 0.4 ? 1 : 0; sum[i] = a; sq[i] = b;
  }
  const tiles = b => { const out = []; for (let r = Math.max(0, Math.round(b[1] / TILE)); r < Math.min(rows, Math.round(b[3] / TILE)); r++) for (let c = Math.max(0, Math.round(b[0] / TILE)); c < Math.min(cols, Math.round(b[2] / TILE)); c++) out.push(r * cols + c); return out; };
  const size = b => (b[2] - b[0]) * (b[3] - b[1]), photos = view.things.filter(x => x.kind === 'photo').sort((a, b) => size(a.box) - size(b.box)), used = new Uint8Array(total), picture = new Uint8Array(total), faint = [];
  const top = (p, i) => { if (!p.alone) return true; const c = i % cols, r = Math.floor(i / cols); return inside(p.alone, bare, [c * t, r * t, c * t + t, r * t + t]) > 6; };
  for (const p of photos) {
    const mine = tiles(p.box).filter(i => cover[i] && !used[i] && top(p, i)); if (!mine.length) continue; mine.forEach(i => (used[i] = 1)); p.tiles = mine.length;
    const calm = mine.filter(i => !line.on[i]), n = calm.length * t * t || 1, m = calm.reduce((a, i) => a + sum[i], 0) / n; p.tones = +Math.sqrt(Math.max(0, calm.reduce((a, i) => a + sq[i], 0) / n - m * m)).toFixed(1);
    if (p.tones >= FAINT) mine.forEach(i => (picture[i] = 1)); else faint.push(p);
  }
  const fill = (kind, need) => { const on = new Uint8Array(total); for (const x of view.things.filter(x => x.kind === kind)) { const ts = tiles(x.box); if (ts.length && ts.filter(i => all.on[i]).length >= ts.length * need) ts.forEach(i => { if (!picture[i]) on[i] = 1; }); } return on; };
  const drawing = fill('drawing', 0.03), product = fill('product', 0.01), share = a => +(a.reduce((x, y) => x + y, 0) / total).toFixed(3);
  for (let i = 0; i < total; i++) if (product[i]) drawing[i] = 0;
  const L = []; for (let i = 0; i < bare.d.length; i += bare.n * 7) L.push(lum(bare, i)); L.sort((a, b) => a - b);
  const o = { picture: share(picture), product: share(product), drawing: share(drawing), detail: +all.share.toFixed(3), range: Math.round(L[Math.floor(L.length * 0.98)] - L[Math.floor(L.length * 0.02)]), faint: faint.map(p => `${p.name} (${p.tones})`) };
  // Display type counts as a visual when it is really that large. Body text never does.
  const type = new Uint8Array(total); for (const h of view.heads) if (h.display && h.seen > 0.5) for (const i of tiles(h.box)) if (!picture[i] && !product[i] && !drawing[i]) { const r = Math.floor(i / cols), c = i % cols; if (inside(shown, bare, [c * t, r * t, c * t + t, r * t + t]) > 4) type[i] = 1; }
  o.type = share(type); o.score = Math.round(Math.min(1, o.picture + o.product + o.drawing + o.type) * (0.5 + 0.5 * Math.min(1, o.range / 128)) * 100);
  o.kind = o.picture >= 0.18 && o.picture >= o.drawing * 0.6 ? 'picture' : o.product >= 0.15 && o.product >= o.drawing ? 'product' : o.drawing >= 0.12 ? 'drawing' : o.picture >= 0.18 ? 'picture' : 'type';
  return o;
}
/** Spread of the tones a picture adds to the screen (standard deviation, 0 to 255). Below this it is a tint, not a picture. */
export const FAINT = 9;

/** Is the screen at this scroll position empty apart from text? And which texts have a visual beside or behind them? */
export function company(frame, scale) {
  const { bare, view } = frame, d = detail(bare, scale), area = view.vw * view.vh, on = new Uint8Array(d.on.length), good = [];
  for (const x of view.things) {
    const [x0, y0, x1, y1] = x.box, ts = []; for (let r = Math.round(y0 / TILE); r < Math.min(d.rows, Math.round(y1 / TILE)); r++) for (let c = Math.round(x0 / TILE); c < Math.min(d.cols, Math.round(x1 / TILE)); c++) ts.push(r * d.cols + c);
    if (ts.length && ts.filter(i => d.on[i]).length >= ts.length * (x.kind === 'product' ? 0.01 : 0.03)) { ts.forEach(i => (on[i] = 1)); if ((x1 - x0) * (y1 - y0) >= area * 0.1) good.push(x); }
  }
  const visual = on.reduce((a, b) => a + b, 0) / on.length;
  return { plain: visual < 0.08 && d.share < 0.03, beside: b => good.some(x => Math.min(b[3], x.box[3]) - Math.max(b[1], x.box[1]) > Math.min(b[3] - b[1], x.box[3] - x.box[1]) * 0.5) };
}
