// Empty scenes on a phone: a caption over a nearly uniform background, and no subject or product to look at. Used by visual-qa.mjs. Not a command.
//
// Every stop of the scroll is photographed without text, header and docks, so letters never count as a subject. A second picture with the
// text says where the captions stand. Two findings:
//   FAIL  a caption stands on one even field (flat color, gradient, soft water or sky) that is nearly the whole screen, and nothing else is there
//   WARN  in a held scene, captions stand on a field that is half the screen or more, and the only other thing is a strip of picture left
//         along the top edge. A picture above its text looks the same to a script, so the reviewer decides ("No empty scene" in qa-notes.md)
// Not empty: a figure on the field (product, person, chart, drawing, card) that is larger than a speck or a rule, more than a few words, a form or a
// button, display type on a quarter of the screen. And it has to last: a third of a screen of scrolling in a held scene, so a chart that
// is still being drawn is no finding. In the page flow the section has to fill the screen.
// It measures pixels, not meaning: a busy picture without a point passes.
import { png, prepare, stages } from './scenes.mjs';

const TILE = 8, CALM = 9, STEP = 9; // px of the half-size shot; spread of tones inside a calm tile; largest step between two tiles of one field
export const LIMITS = { words: 60, blank: 0.25, lasts: 0.35, figure: 0.012, type: 0.25, bare: 0.85, half: 0.5, strip: 0.45 };

/** The smooth field and what stands on it. bare: the shot without text. shown: the same one with text. Both from png(). drawings: boxes in CSS px. */
export function field(bare, shown = bare, drawings = []) {
  const t = TILE, cols = Math.floor(bare.w / t), rows = Math.floor(bare.h / t), N = cols * rows, mean = [], calm = new Uint8Array(N), text = new Uint8Array(N);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const m = [0, 0, 0]; let sum = 0, sq = 0, ink = 0;
    for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) { const i = ((r * t + y) * bare.w + c * t + x) * bare.n, d = bare.d, l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; for (let k = 0; k < 3; k++) { m[k] += d[i + k]; if (Math.abs(d[i + k] - shown.d[i + k]) > 40) ink++; } sum += l; sq += l * l; }
    const n = t * t, i = r * cols + c; mean[i] = m.map(v => v / n); calm[i] = Math.sqrt(Math.max(0, sq / n - (sum / n) ** 2)) <= CALM ? 1 : 0; text[i] = ink > 9 ? 1 : 0;
  }
  const beside = i => { const c = i % cols; return [i - cols, i + cols, c ? i - 1 : -1, c < cols - 1 ? i + 1 : -1].filter(j => j >= 0 && j < N); };
  const groups = join => { const id = new Int32Array(N).fill(-1), list = []; for (let i = 0; i < N; i++) { if (id[i] >= 0 || !join(i)) continue; const g = [i]; id[i] = list.length; for (let k = 0; k < g.length; k++) for (const j of beside(g[k])) if (id[j] < 0 && join(j, g[k])) { id[j] = list.length; g.push(j); } list.push(g); } return list; };
  const ground = new Uint8Array(N); (groups((i, from) => calm[i] && (from === undefined || Math.max(...mean[i].map((v, k) => Math.abs(v - mean[from][k]))) <= STEP)).sort((a, b) => b.length - a.length)[0] || []).forEach(i => (ground[i] = 1));
  let top = 0, bottom = 0, figure = 0;
  for (const g of groups(i => !ground[i])) {
    const at = g.map(i => [i % cols, Math.floor(i / cols)]), xs = at.map(a => a[0]), ys = at.map(a => a[1]), wide = Math.max(...xs) - Math.min(...xs) + 1, tall = Math.max(...ys) - Math.min(...ys) + 1;
    const up = Math.min(...ys) === 0, down = Math.max(...ys) === rows - 1;
    if (wide >= cols * 0.85 && (up || down)) { if (up) top += g.length; if (down) bottom += g.length; } else if (Math.min(wide, tall) >= 3) figure = Math.max(figure, g.length);
  }
  const lines = [...Array(rows).keys()].filter(r => text.subarray(r * cols, r * cols + cols).some(Boolean)); let blank = 0, last = -1; for (const r of [...lines, rows]) { blank = Math.max(blank, r - last - 1); last = r; }
  const ink = text.reduce((a, b) => a + b, 0), on = text.reduce((a, b, i) => a + (b && ground[i]), 0), share = v => +(v / N).toFixed(3), cell = t * 2;
  let drawn = 0; for (let i = 0; i < N; i++) { const x = (i % cols + 0.5) * cell, y = (Math.floor(i / cols) + 0.5) * cell; if (!ground[i] && drawings.some(b => x >= b[0] && y >= b[1] && x <= b[2] && y <= b[3])) drawn++; }
  return { ground: share(ground.reduce((a, b) => a + b, 0)), top: share(top), bottom: share(bottom), figure: share(Math.max(figure, drawn)), captions: share(ink), onGround: ink ? +(on / ink).toFixed(2) : 0, blank: +(blank / rows).toFixed(2) };
}

/** One stop: 'FAIL', 'WARN' or ''. f: field(). v: what(). */
export function rate(f, v, L = LIMITS) {
  if (!f.captions || v.words > L.words || v.action || v.thing || v.type >= L.type || f.figure >= L.figure || f.blank < L.blank) return '';
  if (f.ground >= L.bare && f.onGround >= 0.8) return 'FAIL';
  return v.held && f.ground >= L.half && f.onGround >= 0.4 && f.top < L.strip && f.top > f.bottom ? 'WARN' : '';
}

/** Runs in the page: the words, controls, large type and panels in the window, and the section that fills it. */
export function what() {
  const vw = innerWidth, vh = innerHeight, memo = new Map(), alpha = e => { if (!e || e === document.documentElement) return 1; if (!memo.has(e)) memo.set(e, +getComputedStyle(e).opacity * alpha(e.parentElement)); return memo.get(e); };
  const seen = e => !e.closest('[data-ss-bar], [hidden]') && e.checkVisibility({ visibilityProperty: true }) && alpha(e) > 0.5, cut = r => Math.max(0, Math.min(vw, r.right) - Math.max(0, r.left)) * Math.max(0, Math.min(vh, r.bottom) - Math.max(0, r.top)) / (vw * vh);
  let words = 0, type = 0, first = '', size = 0; const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const e = n.parentElement, t = n.data.trim(); if (!t || e.closest('script, style, noscript, template, option') || !seen(e)) continue;
    const range = document.createRange(); range.selectNodeContents(n); const a = [...range.getClientRects()].reduce((s, r) => s + cut(r), 0); if (a < 0.0005) continue;
    const z = parseFloat(getComputedStyle(e).fontSize); words += t.split(/\s+/).length; if (z >= 40) type += a; if (/^H[1-4]$/.test(e.closest('h1, h2, h3, h4')?.tagName) && z > size) { size = z; first = e.closest('h1, h2, h3, h4').textContent; } first ||= t;
  }
  const surface = (e, s) => !/^rgba\(.*, 0\)$|transparent/.test(s.backgroundColor) && s.backgroundColor !== getComputedStyle(e.parentElement).backgroundColor || parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderLeftWidth) > 0 || s.boxShadow !== 'none';
  const action = [...document.querySelectorAll('input:not([type=hidden]), select, textarea, button, a[href], [role=button]')].some(e => { if (!seen(e)) return false; const r = e.getBoundingClientRect(); return r.height >= 36 && cut(r) > 0.008 && surface(e, getComputedStyle(e)); });
  // Something to look at, also when it is as calm as the page: a card, an app window, a picture or drawing that is not the backdrop.
  const thing = [...document.querySelectorAll('main *, section *, article *, figure *')].some(e => { if (e.parentElement.closest('svg')) return false; const r = e.getBoundingClientRect(), a = cut(r), pic = /^(img|svg|video|canvas)$/i.test(e.tagName); return a >= (pic ? 0.03 : 0.1) && a <= 0.85 && r.width < vw - 8 && seen(e) && (pic || (e.children.length > 1 && surface(e, getComputedStyle(e)))); });
  const drawings = [...document.querySelectorAll('svg, img[src*=".svg"]')].filter(e => !e.parentElement.closest('svg') && e.id !== 'ss-scenes').map(e => [e, e.getBoundingClientRect()]).filter(([e, r]) => cut(r) >= 0.03 && seen(e)).map(([, r]) => [r.left, r.top, r.right, r.bottom].map(Math.round));
  const full = [...document.querySelectorAll('section, main > *, article')].some(e => { const r = e.getBoundingClientRect(); return r.top <= vh * 0.05 && r.bottom >= vh * 0.95; });
  return { words, type: +type.toFixed(3), action, thing, drawings, full, text: first.replace(/\s+/g, ' ').trim().slice(0, 50) };
}

/** page: loaded at 390 px and scrolled through once. Every stop, with its measurements where it could be empty. keep: also return the two pictures. */
export async function emptyStops(page, { keep = false } = {}) {
  await page.evaluate(prepare); const held = await page.evaluate(stages), cdp = await page.context().newCDPSession(page);
  const { vw, vh, max, tops } = await page.evaluate(() => { const max = Math.max(0, document.documentElement.scrollHeight - innerHeight); return { vw: innerWidth, vh: innerHeight, max, tops: [...document.querySelectorAll('section, main > *, article')].filter(e => e.offsetHeight >= innerHeight * 0.9).map(e => Math.min(max, Math.max(0, Math.round(e.getBoundingClientRect().top + scrollY)))) }; });
  const stage = y => held.findIndex(([a, b]) => y >= a - 2 && y <= b + 2), done = new Map(), fix = y => Math.round(Math.max(0, Math.min(max, y)));
  const mode = m => page.evaluate(m => new Promise(f => { m ? document.documentElement.setAttribute('data-ss-shot', m) : document.documentElement.removeAttribute('data-ss-shot'); requestAnimationFrame(() => requestAnimationFrame(f)); }), m);
  const shot = async (m, y) => { await mode(m); return Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, clip: { x: 0, y, width: vw, height: vh, scale: 0.5 } })).data, 'base64'); };
  const visit = async ys => { for (const y of [...new Set(ys.map(fix))].filter(y => !done.has(y)).sort((a, b) => a - b)) {
    await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(90); const v = await page.evaluate(what), s = { y, at: max ? y / max : 0, stage: stage(y), vh, ...v, rated: '' }; s.held = s.stage >= 0; done.set(y, s);
    if (!v.words || v.words > LIMITS.words || v.action || v.thing || !(s.held || v.full)) continue;
    const bare = await shot('bare', y), b = png(bare); let f = field(b, b, v.drawings), shown = null;
    if (f.ground >= LIMITS.half && f.figure < LIMITS.figure) { shown = await shot('act', y); f = field(b, png(shown), v.drawings); }
    await mode(''); Object.assign(s, f); s.rated = rate(f, s); if (keep) Object.assign(s, { shown, bare });
  } };
  const ys = [0, max, ...tops], flow = Math.max(vh * 0.3, max / 70), slow = Math.max(vh * 0.25, held.reduce((n, [a, b]) => n + b - a, 0) / 60);
  for (let y = 0; y < max; y += flow) ys.push(y); for (const [a, b] of held) for (let y = a; y <= b; y += slow) ys.push(y);
  await visit(ys); await visit([...done.values()].filter(s => s.rated && s.held).flatMap(s => [s.y - vh * 0.12, s.y + vh * 0.12])); // a closer look at how long it lasts
  return [...done.values()].sort((a, b) => a.y - b.y);
}

/** The findings: stretches of a held scene that stay empty, and sections in the flow that fill the screen with nothing. */
export function judgeEmpty(stops, L = LIMITS) {
  const found = []; let run = null;
  for (const s of stops) { if (!s.rated) { run = null; continue; } if (run && run.stage === s.stage && run.rated === s.rated) run.to = s; else found.push((run = { stage: s.stage, rated: s.rated, from: s, to: s })); }
  return found.filter(r => r.stage < 0 || r.to.y - r.from.y >= r.from.vh * L.lasts).map(r => ({ status: r.rated, text: r.from.text, from: r.from.at, to: r.to.at, ground: r.from.ground }));
}
/** [name, status, detail] for the report. */
export function emptyCheck(stops) {
  const all = judgeEmpty(stops), bad = all.filter(x => x.status === 'FAIL'), list = bad.length ? bad : all, pct = n => Math.round(n * 100) + '%', tell = x => `"${x.text}" at ${pct(x.from)}${pct(x.to) === pct(x.from) ? '' : ' to ' + pct(x.to)} of the scroll, an even background on ${pct(x.ground)} of the screen`;
  return ['phone: scenes show a subject, not only a caption [empty-scene]', bad.length ? 'FAIL' : list.length ? 'WARN' : 'PASS', list.length ? list.map(tell).join('; ') + (bad.length ? '. Nothing else is in the picture. Bring the product, person, chart or place into the frame, or cut the scene' : '. Only a strip of the picture is left above it. Move the subject into the frame, or say why the strip is enough') : `${stops.length} stops`];
}
