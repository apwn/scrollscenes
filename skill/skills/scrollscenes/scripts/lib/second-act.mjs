// Does the page still perform after the hero? Used by ambition-check.mjs. Not a command.
//
// The second act is the stretch from 50% to 85% of the scroll. It is cut into five equal windows, and at least three of them have to
// perform, on each screen size. One late control or one finale fills one window or two, so neither passes alone. A window performs when
//   held      a stage, or a large picture or product frame, stays in place on at least half of it while the page scrolls on
//   changes   a tenth of the picture becomes something else within a quarter of a screen of scrolling, more than the scrolling explains.
//             Or 2% of the screen moves by itself at rest: a film, a loop, a canvas, a demo that runs
//   answers   a control that stands there changes at least 2% of the screen when it is pressed
// It compares pixels and presses the real controls. It reads no marker and no class name. What does not count: content that fades or
// slides in on its way into the window, light parallax, a fixed background that never changes, a pinned heading without a visual, hover effects,
// accordions, menus, dialogs, forms, and buttons that only change their own label.
import { png, stages } from './scenes.mjs';

export const BAND = [0.5, 0.85], WINDOWS = 5, NEED = 3;
const SCALE = 0.5, T = 8, CHANGED = 10;    // half-size shots, tiles of 16 CSS px, mean difference of 0 to 255 that the eye sees
const TURN = 0.1, ALIVE = 0.02;            // a change of scene, as a share of what can be compared. Something moving or answering, as a share of the screen
const lum = (s, i) => 0.3 * s.d[i] + 0.59 * s.d[i + 1] + 0.11 * s.d[i + 2];

/**
 * Share of the tiles that became something else. dy: how far the page scrolled between the shots, in px of the shot. A tile that
 * is found in its old place, or anywhere near where the scroll took it (drift), is the same picture: held, moved along, or light parallax.
 * also: other shifts that explain a tile, for a stage that came to rest or let go between the two shots and made only a part of the way.
 * After a scroll only what was in the upper 60% of the window counts, because content that is still arriving has not settled.
 */
export function altered(a, b, dy = 0, drift = 0, also = []) {
  const shifts = dy ? [0, ...also.flatMap(d => [d, d - 1, d + 1])] : [0, 1, -1]; if (dy) for (let d = -drift; d <= drift; d += d >= -2 && d < 2 ? 1 : 2) shifts.push(dy + d);
  const same = (x, y, s) => { let sum = 0; for (let v = 0; v < T; v++) for (let u = 0; u < T; u++) sum += Math.abs(lum(a, ((y + v + s) * a.w + x + u) * a.n) - lum(b, ((y + v) * b.w + x + u) * b.n)); return sum / (T * T) < CHANGED; };
  const top = dy ? b.h * 0.1 : 0, end = dy ? b.h * 0.6 - dy : b.h; let hit = 0, all = 0;
  for (let y = Math.ceil(top / T) * T; y + T <= end; y += T) for (let x = 0; x + T <= b.w; x += T, all++) if (!shifts.some(s => y + s >= 0 && y + s + T <= a.h && same(x, y, s))) hit++;
  return all ? hit / all : 0;
}

/** Runs in the page: sticky and GSAP-pinned elements lower than a full stage, with a visual in them. [[from, to]] in px of the scroll. */
function rails() {
  const vw = innerWidth, vh = innerHeight, out = [];
  const visual = e => { let n = 0; for (const v of [e, ...e.querySelectorAll('[data-ss-photo], [data-ss-ground], svg, [data-ss-act-panel]')]) { if (v === e && !v.matches('[data-ss-photo], [data-ss-ground], [data-ss-act-panel]')) continue; const r = v.getBoundingClientRect(); n = Math.max(n, Math.min(r.width, vw) * Math.min(r.height, vh)); } return n >= vw * vh * 0.1; };
  for (const e of document.querySelectorAll('body *')) {
    const s = getComputedStyle(e);
    if (e.classList.contains('pin-spacer')) { const r = e.getBoundingClientRect(), long = parseFloat(s.paddingBottom) || 0; if (long && visual(e)) out.push([r.top + scrollY, r.top + scrollY + long]); continue; }
    if (s.position !== 'sticky' || s.top === 'auto' || e.hasAttribute('data-ss-bar') || e.offsetHeight < vh * 0.3 || !e.parentElement || !visual(e)) continue;
    let room = e.parentElement; while (getComputedStyle(room).display === 'contents' && room.parentElement) room = room.parentElement;
    const p = room.getBoundingClientRect(), top = parseFloat(s.top) || 0; out.push([p.top + scrollY - top, p.bottom + scrollY - top - e.offsetHeight]);
  }
  return out;
}
/** Runs in the page: marks product panels built in HTML, as look() in scenes.mjs finds them, and takes the marks of an earlier run away. */
function panels() {
  const face = s => (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent') || s.boxShadow !== 'none' || parseFloat(s.borderTopWidth) > 0;
  for (const e of document.querySelectorAll('main *, section *, article *, figure *')) {
    if (e.children.length < 2 || e.closest('svg, details, [data-ss-bar]') || e.querySelector('h1, h2, details') || !face(getComputedStyle(e))) continue;
    const r = e.getBoundingClientRect(); if (r.width * r.height < innerWidth * innerHeight * 0.1) continue; const all = [...e.querySelectorAll('*')];
    if (all.filter(x => [...x.childNodes].some(n => n.nodeType === 3 && n.data.trim())).length >= 5 && all.filter(x => /^(BUTTON|INPUT|SELECT|SVG|IMG|CODE|TD|METER|PROGRESS)$/i.test(x.tagName) || face(getComputedStyle(x))).length >= 4) e.setAttribute('data-ss-act-panel', '');
  }
}
/** Runs in the page: numbers the controls worth pressing between two scroll positions. Menus, forms, links and the main action stay alone. */
function controls([from, to, cta]) {
  const words = e => (e.innerText || e.value || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim(), out = [];
  for (const e of document.querySelectorAll('button, [role=button], [role=tab], [role=switch], [role=slider], [role=radio], input[type=range], input[type=checkbox], input[type=radio], select')) {
    const r = e.getBoundingClientRect(), y = r.top + scrollY;
    if (r.width < 4 || y < from || y > to || e.disabled || e.matches('a[href], [type=submit], [aria-haspopup]') || e.closest('header, nav, footer, form, details, dialog, [inert], [aria-hidden=true], [data-ss-bar]') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (cta.some(c => words(e).toLowerCase().includes(c.toLowerCase())) || e.matches('[aria-selected=true], [aria-pressed=true], [aria-checked=true], input[type=radio]:checked')) continue;
    e.setAttribute('data-ss-act', out.length); out.push({ name: words(e).slice(0, 40) || e.tagName.toLowerCase(), y: y + r.height / 2, kind: e.matches('input[type=range], [role=slider]') ? 'range' : e.matches('select') ? 'select' : 'press' });
  }
  return out;
}

/** Runs in the page: marks large fixed layers behind or over the page. They are looked at alone: content that passes over one is not a change. */
function layers() {
  const list = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return getComputedStyle(e).position === 'fixed' && !e.hasAttribute('data-ss-bar') && Math.min(r.width, innerWidth) * Math.min(r.height, innerHeight) >= innerWidth * innerHeight * 0.4; });
  list.forEach(e => e.setAttribute('data-ss-act-fixed', '')); const css = document.createElement('style'), M = m => `html[data-ss-shot~="${m}"]`;
  css.textContent = `${M('act')} [data-ss-act-fixed]{visibility:hidden!important}${M('act')},${M('act')} *{background-attachment:scroll!important}${M('ground')} body *:not([data-ss-act-fixed],[data-ss-act-fixed] *){visibility:hidden!important}${M('ground')} [data-ss-act-fixed]{visibility:visible!important}`;
  document.head.append(css); return list.length;
}
/** Runs in the page: an entrance tied to view() is over when the element has arrived. Put it there, so it does not pass for a change of scene. */
function settle() { for (const a of document.getAnimations()) try { if (a.timeline !== document.timeline && a.rangeEnd?.rangeName === 'entry') { a.timeline = document.timeline; a.finish(); } } catch {} }

/** Runs in the page: notes what the page changes by itself while nobody scrolls. */
function listen() {
  const act = (window.__ssAct = { spots: new Set(), last: 0, scrolled: performance.now() });
  addEventListener('scroll', () => (act.scrolled = performance.now()), { passive: true });
  new MutationObserver(list => { const now = performance.now(); if (now - act.scrolled < 200) return; for (const m of list) { const e = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (!e || e.closest('head, [data-ss-bar]') || e === document.documentElement || e === document.body) continue; act.last = now; if (act.spots.size < 200) act.spots.add(e); } }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
}
/** Runs in the page: can anything in the window be moving right now? */
function stirs() {
  const seen = e => { const r = e?.getBoundingClientRect?.(); return !!r && r.width * r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && !e.closest('[data-ss-bar]') && e.checkVisibility({ visibilityProperty: true }); }; // a layer that is hidden for the shots cannot move in them
  return [...document.querySelectorAll('canvas, iframe, video')].some(e => seen(e) && !(e.tagName === 'VIDEO' && e.paused)) || document.getAnimations().some(a => a.playState === 'running' && a.timeline === document.timeline && seen(a.effect?.target)) || performance.now() - window.__ssAct.last < 300 || [...document.images].some(e => seen(e) && /\.gif(\?|$)/i.test(e.currentSrc));
}
/** Runs in the page: scroll positions in one window of the scroll where at least half of something that changed by itself is in view. Three at most. */
function stepped([from, to]) {
  const out = []; for (const e of window.__ssAct.spots) {
    if (!e.isConnected) continue; const r = e.getBoundingClientRect(), vh = innerHeight, mid = r.top + scrollY + r.height / 2, y = Math.round(Math.min(to, Math.max(from, mid - vh / 2)));
    if (r.height && mid > y && mid < y + vh && !out.some(o => Math.abs(o - y) < vh * 0.25)) out.push(y);
  }
  return out.slice(0, 3);
}

/**
 * page: loaded, scrolled through once, and prepared (see prepare() in scenes.mjs). Returns { ok, how, text, screens, band, windows }.
 * ok is null when there is no second act. how: what most of the performing windows do, or thin (too few of them), static (none), short.
 * windows: [{ from, to, how, what, at, share }], from, to and at as shares of the scroll, share of the screen. how is null where nothing was found. Controls are pressed last,
 * and only until enough windows perform.
 */
export async function secondAct(page, { cta = [] } = {}) {
  const { width: vw, height: vh } = page.viewportSize(), cdp = await page.context().newCDPSession(page);
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), from = max * BAND[0], to = max * BAND[1], screens = +((to - from) / vh).toFixed(1), pct = y => Math.round((y / max) * 100) + '%';
  const size = (to - from) / WINDOWS, windows = Array.from({ length: WINDOWS }, (_, i) => ({ a: from + i * size, b: from + (i + 1) * size, how: null })), done = () => windows.filter(w => w.how), open = () => windows.filter(w => !w.how);
  const answer = (ok, how, text) => ({ ok, how, text, screens, band: [Math.round(from), Math.round(to)], windows: windows.map(w => ({ from: +(w.a / max).toFixed(2), to: +(w.b / max).toFixed(2), how: w.how, ...(w.how && { what: w.what }), ...(w.at !== null && w.how && { at: +(w.at / max).toFixed(2), share: +w.n.toFixed(2) }) })) });
  if (to - from < vh * 0.5) return { ...answer(null, 'short', `the page is only ${(max / vh + 1).toFixed(1)} screens long`), windows: [] };
  /** The window this scroll position falls in, if nothing was found there yet. */
  const free = y => open().find(w => y >= w.a && y < w.b), mark = (w, how, what, at = null, n = 0) => Object.assign(w, { how, what, at, n });

  // 1. Something is held. Stages that follow each other count together, a stage of less than 0.4 of a screen does not count.
  await page.evaluate(panels); const all = [...(await page.evaluate(stages)), ...(await page.evaluate(rails))], held = all.filter(([a, b]) => b - a >= vh * 0.4), rests = [];
  for (const [a, b] of held.map(([a, b]) => [Math.max(a, from), Math.min(b, to)]).filter(([a, b]) => b > a).sort((p, q) => p[0] - q[0])) { const l = rests.at(-1); if (l && a <= l[1]) l[1] = Math.max(l[1], b); else rests.push([a, b]); }
  for (const w of windows) { const on = rests.map(r => [Math.min(r[1], w.b) - Math.max(r[0], w.a), r]).filter(([n]) => n > 0); if (on.reduce((n, [m]) => n + m, 0) >= size * 0.5 - 1) mark(w, 'held', on.map(([, r]) => `a stage is held from ${pct(r[0])} to ${pct(r[1])}`).join(', ')); }

  // 2. Something changes: between two positions of the scroll, or while the page rests.
  const wait = ms => page.waitForTimeout(ms), go = y => page.evaluate(async y => { const a = scrollY; for (let k = 1; k <= 4; k++) { scrollTo({ top: a + ((y - a) * k) / 4, behavior: 'instant' }); await new Promise(f => requestAnimationFrame(f)); } }, y);
  const shot = async () => { const y = await page.evaluate(() => scrollY); return png(Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, clip: { x: 0, y, width: vw, height: vh, scale: SCALE } })).data, 'base64')); };
  const mode = m => page.evaluate(m => (m ? document.documentElement.setAttribute('data-ss-shot', m) : document.documentElement.removeAttribute('data-ss-shot')), m);
  await page.evaluate(settle); const ground = await page.evaluate(layers);
  // A quarter of a screen, or one window of a short page. Then less has to change, in proportion.
  const quarter = 4 * Math.round(vh / 16), step = Math.min(quarter, 4 * Math.floor(size / 4)), turn = (TURN * step) / quarter, drift = Math.round(step * SCALE * 0.3);
  // Moving by itself: a replayed entrance ends. A film, a loop or a running demo is still moving after two more seconds.
  // Several short looks, so a demo that flips back and forth is not met twice in the same state.
  const watch = async looks => { const a = await shot(); for (let k = 0; k < looks; k++) { await wait(400); const n = altered(a, await shot()); if (n >= ALIVE) return n; } return 0; };
  const still = async (w, y, looks = 2) => { if (!(await watch(looks))) return; await wait(1600); const n = await watch(looks); if (n) mark(w, 'changes', 'something moves by itself', y, n); };
  if (ground && open().length) {
    await mode('ground'); let last = null; // where one window ends, the next one starts
    for (const w of open()) {
      const seen = []; for (const y of [w.a, (w.a + w.b) / 2, w.b].map(Math.round)) { if (last?.y === y) { seen.push(last.now); continue; } await go(y); await wait(900); const now = await shot(), n = Math.max(0, ...seen.map(s => altered(s, now))); if (n >= TURN) { mark(w, 'changes', 'the fixed stage behind the page changes', y, n); break; } seen.push(now); last = { y, now }; }
      if (!w.how) await still(w, w.b);
    }
  }
  await mode('act'); await page.evaluate(listen); let before = null;
  // Two shots, one step apart, belong to the window their middle falls in. So one sudden change counts for one window.
  // A change has to come back when the same step is scrolled again. A photo that loads late, or a reveal that plays once, does not.
  for (let y = Math.round(from); y - step / 2 < to; y += step) {
    const w = free(y - step / 2); if (!w && !free(y) && !free(y + step / 2)) { before = null; continue; }
    await go(y); await wait(300); const alive = await page.evaluate(stirs), now = await shot();
    const part = all.flatMap(([a, b]) => [a - (y - step), y - b]).filter(d => d > 0 && d < step).map(d => Math.round(d * SCALE));
    if (w && before && altered(before, now, step * SCALE, drift, part) >= turn) { await go(y - step); await wait(900); const again = await shot(); await go(y); await wait(900); const n = altered(again, await shot(), step * SCALE, drift, part); if (n >= turn) mark(w, 'changes', 'the picture changes with the scroll', Math.min(y, to), n); }
    const here = alive && free(y); if (here) await still(here, y);
    before = alive ? await shot() : now;
  }
  // Demos that step once in a while: go back to every place where the page changed itself while it was at rest.
  for (const w of open()) for (const y of await page.evaluate(stepped, [w.a, w.b])) { if (w.how) break; await go(y); await wait(300); await still(w, y, 7); }

  // 3. Something answers. Nothing leaves the page: no navigation, and nothing is sent.
  const stop = r => { const q = r.request(); return q.isNavigationRequest() || q.method() !== 'GET' ? r.fulfill({ status: 204 }) : r.fallback(); }, touch = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
  const spot = y => Math.min(max, Math.max(0, y - vh / 2)), list = done().length >= NEED ? [] : (await page.evaluate(controls, [from, to + vh, cta])).map((c, i) => ({ ...c, i })), height = () => page.evaluate(() => document.documentElement.scrollHeight); let pressed = 0, late = 0;
  const PRESS = { timeout: 5000 };   // a busy computer needs more than a second for one press. A short limit would call a working demo static
  const used = (w, c, n) => mark(w, 'answers', `"${c.name}" answers a press`, spot(c.y), n);
  if (list.length) {
    await page.context().route('**/*', stop); page.on('dialog', d => d.dismiss().catch(() => {}));
    for (const w of open()) { let tried = 0; for (const c of list.filter(c => free(spot(c.y)) === w)) {
      if (w.how || tried >= 8 || done().length >= NEED) break;
      // Where it is now: an earlier press may have moved it.
      const i = c.i, e = page.locator(`[data-ss-act="${i}"]`), mid = await page.evaluate(i => { const r = document.querySelector(`[data-ss-act="${i}"]`)?.getBoundingClientRect(); return r?.height ? r.top + scrollY + r.height / 2 : null; }, i); if (mid === null) continue;
      const at = Math.round(spot(mid)); await go(at); await wait(250);
      // Covered by something else: a visitor cannot press it either, and waiting for it would cost the whole limit.
      if (!(await page.evaluate(i => { const e = document.querySelector(`[data-ss-act="${i}"]`), r = e?.getBoundingClientRect(), hit = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!hit && (e.contains(hit) || hit.contains(e) || !!hit.closest('label')?.contains(e) || [...(e.labels || [])].some(l => l.contains(hit))); }, i))) continue;
      const a = await shot(), h = await height(); let n = 0; pressed++; tried++;
      try { if (c.kind === 'range') { await e.focus(PRESS); await page.keyboard.press('Home'); await wait(300); const low = await shot(); await page.keyboard.press('End'); await wait(400); n = altered(low, await shot()); if (n >= ALIVE) used(w, c, n); continue; } if (c.kind === 'select') await e.selectOption({ index: 1 }, PRESS); else await (touch ? e.tap(PRESS) : e.click(PRESS)); } catch { late++; continue; }
      if (!touch) await page.mouse.move(1, 1); await wait(600);
      // Still the same place, the same length, and the control is not buried under a dialog.
      const over = await page.evaluate(i => { const e = document.querySelector(`[data-ss-act="${i}"]`), r = e?.getBoundingClientRect(), hit = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!document.querySelector('dialog[open], [aria-modal=true]:not([hidden])') || (!!hit && !e.contains(hit) && !hit.contains(e) && !hit.closest('label') && getComputedStyle(hit).position === 'fixed'); }, i);
      const y = await page.evaluate(() => scrollY); n = altered(a, await shot()); if (n < ALIVE && !over) { await wait(900); n = altered(a, await shot()); } if (over) { await page.keyboard.press('Escape'); continue; }
      if (Math.abs(y - at) < 3 && Math.abs((await height()) - h) < 24 && n >= ALIVE) used(w, c, n);
    } }
    await page.context().unroute('**/*', stop);
  }
  await mode('');
  const good = done(), n = good.length, what = [...new Set(good.map(w => w.what))].map(t => { const ws = good.filter(w => w.what === t), at = ws.filter(w => w.at !== null); return t + (at.length ? ` at ${at.map(w => pct(w.at)).join(', ')} (${at.length > 1 ? 'up to ' : ''}${Math.round(Math.max(...at.map(w => w.n)) * 100)}% of the screen)` : ''); }).join('; '), count = k => good.filter(w => w.how === k).length;
  if (n >= NEED) return answer(true, ['held', 'changes', 'answers'].sort((a, b) => count(b) - count(a))[0], `${n < WINDOWS ? 'at least ' : ''}${n} of ${WINDOWS} windows between 50% and 85% perform: ${what}`);
  const tries = pressed ? ` (${pressed} ${pressed > 1 ? 'controls' : 'control'} tried${late ? `, ${late} did not react in time, press by hand` : ''})` : '';
  if (n) { const gaps = []; for (const w of open()) { const l = gaps.at(-1); if (l && Math.abs(l[1] - w.a) < 1) l[1] = w.b; else gaps.push([w.a, w.b]); } return answer(false, 'thin', `thin from 50% to 85% of the scroll, ${screens} screens: only ${n} of ${WINDOWS} windows ${n > 1 ? 'perform' : 'performs'}, ${NEED} are needed. Found: ${what}. Static: ${gaps.map(g => g.map(pct).join(' to ')).join(', ')}${tries}`); }
  const end = held.map(r => r[1]).filter(b => b <= from + size).sort((a, b) => b - a)[0];
  return answer(false, 'static', `static from 50% to 85% of the scroll, ${screens} screens: nothing is held, changes or answers a press${tries}. ${end ? `The last held stage ends at ${pct(end)}` : 'The page has no held stage before it either'}`);
}
