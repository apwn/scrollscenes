#!/usr/bin/env node
// ambition-check.mjs - does the page keep its promise after the hero? Measured on a desktop and a phone (Step 8).
//
// Usage:
//   node ambition-check.mjs <url, .html file or build folder> [--level L2..L5] [--cta "<button text>"] [--out qa] [--json <file>] [--no-pictures]
//
// Three must-pass checks. No waiver, no marker in the HTML and no reviewer can overrule them:
//   the climax keeps the treatment   the page opens with photos, film or a real product interface, and the climax falls back to
//                                    a flat drawing or to bare text on a color. A faint texture behind it does not count.
//                                    Line work on top of a photo or a product picture is fine
//   sections keep their scene on a phone   a text stands beside or on a visual on a desktop, and on the phone half a screen
//                                    or more of it has nothing but text. A visual at the start of the section is not enough
//   the climax is as strong as the hero   settled hero, climax and conversion moment compared, on both screens
// One warning, to fix or to overrule with a written reason:
//   the second act performs          on at least three of five equal windows between 50% and 85% of the scroll something is held in place,
//                                    changes by itself or with the scroll, or answers a press, on both screens. Static sections and cards
//                                    do not, and one late moment is too thin. What counts exactly, and how: lib/second-act.mjs
// How the climax is found: an element marked data-climax, and always the last held scene of the longest pinned stage before the
// conversion. Without a pinned stage: the last full-screen scene before the conversion. A marker adds a scene, it never removes one.
// Only settled moments count. A frame in the middle of a wipe is never judged.
//
// Scope: L2 to L5, where a centerpiece is required. At L1 it says so and stops. Not run in Polish mode.
// The normal, animated page is measured. Reduced motion and no JavaScript are covered by visual-qa.mjs.
//
// Pictures for the ambition review, in --out: moments-desktop.jpg and moments-mobile.jpg (hero, climax and conversion side by side,
// then every scene in order), sections-phone.jpg (each scene on the desktop, and next to it its whole length on the phone).
// --no-pictures measures only, for a quicker run while fixing.
// Exit code 0 = no FAIL, 1 = FAIL, 2 = error.
import fs from 'node:fs';
import path from 'node:path';
import { DESKTOP, MOBILE, Report, fatal, labels, launch, parse, sheet, toUrl, visit, scrollThrough, writeJson } from './lib/common.mjs';
import { company, inside, look, own, png, prepare, stages, weigh } from './lib/scenes.mjs';
import { secondAct } from './lib/second-act.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--level', '--cta', '--out', '--json'], flags: ['--no-pictures'], min: 1 });
if (opts.level && !/^L[1-5]$/i.test(opts.level)) fatal('--level must be L1 to L5');
const out = path.resolve(opts.out || 'qa'), pictures = !opts['no-pictures'], url = await toUrl(pos[0]), r = new Report('Ambition check: ' + url), KINDS = ['desktop', 'mobile'];
const NAMES = { treatment: 'the climax keeps the treatment of the page', phone: 'sections keep their scene on a phone', strength: 'the climax is at least as strong as the hero', second: 'the second act performs' };
if (/^L1$/i.test(opts.level || '')) {
  r.add('ambition checks', 'NOTE', 'not used at L1: a clear page needs no centerpiece'); r.print();
  if (opts.json) writeJson(opts.json, { url, level: 'L1', checks: r.checks }); process.exit(0);
}
fs.mkdirSync(out, { recursive: true });
const browser = await launch(), pct = n => Math.round(n * 100) + '%', wait = (page, ms) => page.waitForTimeout(ms);
const go = (page, y) => page.evaluate(async y => { const a = scrollY, n = Math.max(2, Math.min(8, Math.ceil(Math.abs(y - a) / 200))); for (let k = 1; k <= n; k++) { scrollTo({ top: a + ((y - a) * k) / n, behavior: 'instant' }); await new Promise(f => requestAnimationFrame(f)); } }, y);
const mode = (page, m) => page.evaluate(m => { m ? document.documentElement.setAttribute('data-ss-shot', m) : document.documentElement.removeAttribute('data-ss-shot'); }, m);
const SCALE = 0.5; // the measuring shots are half size: faster, and small noise averages out

async function film(kind) {
  const base = { ...(kind === 'mobile' ? MOBILE : DESKTOP), deviceScaleFactor: 1 }, scale = SCALE, vh = base.viewport.height, vw = base.viewport.width;
  const context = await browser.newContext(base), page = await context.newPage(); await visit(page, url, 800); await scrollThrough(page, 40); await page.evaluate(prepare);
  const cdp = await context.newCDPSession(page), small = async () => { const y = await page.evaluate(() => scrollY); return png(Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, clip: { x: 0, y, width: vw, height: vh, scale } })).data, 'base64')); };
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), held = await page.evaluate(stages), inStage = y => held.find(([a, b]) => y >= a - 2 && y <= b + 2);
  await mode(page, 'bare');
  const frame = async (y, ms = 90, both = true) => {
    await go(page, y); await wait(page, ms); const view = await page.evaluate(look), bare = await small(); let shown = null;
    if (both && (inStage(y) || y === 0) && view.heads.some(h => h.seen > 0.9 && h.box[3] > 0 && h.box[1] < vh)) { await mode(page, ''); shown = await small(); await mode(page, 'bare'); }
    return { y, view, shown, bare };
  };
  /** Is it this headline that can be read here, and not another one in the same place? */
  const reads = async (f, i) => {
    const box = f.view.heads[i].box.map(v => v * scale), tag = on => page.evaluate(([i, on]) => document.querySelector(`[data-ss-head="${i}"]`).toggleAttribute('data-ss-solo', on), [i, on]);
    if (!/^h/.test(f.view.heads[i].tag)) return true; // a marked scene without a headline: its opacity has to do
    await go(page, f.y); await wait(page, 80); await mode(page, ''); f.shown ||= await small(); await tag(true); const solo = await small(); await tag(false); await mode(page, 'bare');
    const mine = inside(f.shown, solo, box); return mine > 4 && mine >= inside(f.shown, f.bare, box) * 0.75;
  };
  // 1. The whole scroll: small steps where a scene is held, larger ones where the page only moves along.
  const flow = Math.max(0.33, (max / vh - held.reduce((n, [a, b]) => n + (b - a) / vh, 0)) / 90), frames = [];
  for (let y = 0; ; y = Math.min(max, y + Math.round(vh * (inStage(y) ? 0.15 : flow)))) { frames.push(await frame(y)); if (y >= max) break; }
  frames.forEach((f, i) => { const p = frames[i - 1]; f.moved = p ? own(p.bare, f.bare, Math.round((f.y - p.y) * scale)) : null; });
  // 2. One settled moment per headline: readable, uncovered, and as calm as it gets.
  const px = b => b.map(v => v * scale), ink = (f, h) => (f.shown ? inside(f.shown, f.bare, px(h.box)) : 20), heads = frames[0].view.heads, moments = [];
  for (const { i, text, marked, tag } of heads) {
    const at = f => f.view.heads[i], fits = f => { const b = at(f)?.box; return b && at(f).seen > 0.9 && b[3] - b[1] > 4 && b[1] >= -4 && b[3] <= vh + 4 && b[2] > 0 && b[0] < vw; };
    const could = frames.filter(fits); if (!could.length) continue;
    could.forEach(f => (f.ink = tag === 'h1' || tag === 'h2' ? ink(f, at(f)) : 1)); const best = Math.max(...could.map(f => f.ink)), ok = could.filter(f => f.ink >= best * 0.85); if (best < 1) continue;
    // Held in place: its box stays where it is while the page scrolls, also while it is still transparent.
    const pinned = frames.some((f, k) => { const p = frames[k - 1]; return p && inStage(f.y) && inStage(p.y) && f.y - p.y > 20 && could.some(c => Math.abs(c.y - f.y) < vh) && Math.abs(at(f).box[1] - at(p).box[1]) < (f.y - p.y) * 0.2; });
    const still = f => { const n = frames.indexOf(f); return Math.min(f.moved ?? 99, frames[n + 1]?.moved ?? 99); };
    let pick = i === 0 && ok.includes(frames[0]) ? frames[0] : [...ok].sort((a, b) => Math.abs(at(a).box[1] - vh * 0.18) - Math.abs(at(b).box[1] - vh * 0.18))[0];
    if (pinned && pick !== frames[0]) {
      const stay = could.filter(f => inStage(f.y)), calm = (stay.length ? stay : [...could]).sort((a, b) => still(a) - still(b)).slice(0, 8); pick = null; for (const f of calm) if (await reads(f, i)) { pick = f; break; }
      if (!pick) continue; // it never stands alone
      if (still(pick) > 0.4) { // the rest is shorter than one step: look closer
        const near = []; for (let k = -2; k <= 2; k++) { const y = Math.round(pick.y + k * vh * 0.06); if (y >= 0 && y <= max) near.push(await frame(y, 60, false)); }
        const gap = (p, q) => (p && q ? own(p.bare, q.bare, Math.round((q.y - p.y) * scale)) : 99); near.forEach((f, k) => (f.moved = Math.min(gap(near[k - 1], f), gap(f, near[k + 1]))));
        for (const f of near.filter(f => fits(f) && (!stay.length || inStage(f.y))).sort((a, b) => a.moved - b.moved).slice(0, 3)) if (await reads(f, i)) { pick = f; break; }
      }
    }
    moments.push({ text, marked, pinned, y: pick.y, stage: pinned ? held.indexOf(inStage(pick.y)) : -1 });
  }
  // A held stage without a headline still has a last scene.
  held.forEach(([a, b], s) => { if (moments.some(m => m.stage === s)) return; const late = frames.filter(f => f.y >= a + (b - a) * 0.6 && f.y <= b); if (late.length) { const f = late.sort((p, q) => (p.moved ?? 99) - (q.moved ?? 99))[0]; moments.push({ text: `held scene at ${pct(f.y / (max || 1))}`, pinned: true, stage: s, y: f.y }); } });
  moments.sort((a, b) => a.y - b.y);
  // 3. The conversion moment: where the main action leads.
  const goal = await page.evaluate(cta => {
    const norm = e => (e.innerText || e.value || '').replace(/\s+/g, ' ').trim().toLowerCase(), press = [...document.querySelectorAll('a, button, input[type=submit]')], mine = cta.length ? press.filter(e => cta.some(c => norm(e).includes(c.toLowerCase()))) : press.filter(e => e.matches('form [type=submit], form button'));
    const jump = mine.map(e => e.getAttribute('href')).find(h => /^#./.test(h || '')), to = jump && document.getElementById(jump.slice(1)), last = mine.filter(e => !e.closest('header, nav, [data-ss-bar]')).at(-1);
    const e = to && to.offsetHeight > 40 ? to : last?.closest('section') || last?.closest('form, main > *') || last; if (!e) return null; const b = e.getBoundingClientRect(); return [b.top + scrollY, b.bottom + scrollY];
  }, labels(opts.cta));
  const hero = moments[0] || { text: 'first screen', y: 0 }; hero.y = 0; if (!moments.length) moments.push(hero);
  const end = goal && moments.slice(1).filter(m => m.y >= goal[0] - vh * 0.6 && m.y < goal[1]).sort((a, b) => a.y - b.y)[0], convert = end || (goal && goal[0] > vh ? { text: 'conversion', y: Math.min(max, Math.round(goal[0])) } : moments.length > 1 ? moments.at(-1) : null);
  if (convert && !moments.includes(convert)) moments.push(convert);
  // 4. Every moment again, in four versions.
  const photo = () => page.screenshot({ type: 'jpeg', quality: 80 });
  for (const m of moments) {
    await mode(page, ''); await go(page, m.y); await wait(page, 500); const view = await page.evaluate(look), s = { shown: await small() }; if (pictures) m.jpg = await photo();
    // Photos that lie on top of each other: only the one that can be seen counts.
    const stack = view.things.filter(t => t.src), over = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 8 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 8;
    for (const k of ['bare', 'keyed', 'drawn']) { await mode(page, k === 'bare' ? k : 'bare ' + k); s[k] = await small(); }
    await mode(page, 'bare'); for (const t of stack.filter(t => stack.some(o => o !== t && over(o.box, t.box))).slice(0, 6)) { await page.evaluate(n => document.querySelectorAll('[data-ss-photo]')[n].toggleAttribute('data-ss-one'), t.n); t.alone = await small(); await page.evaluate(n => document.querySelectorAll('[data-ss-photo]')[n].toggleAttribute('data-ss-one'), t.n); }
    Object.assign(m, weigh(s, view, scale)); m.at = max ? m.y / max : 0;
    // How far is the main picture stretched on a phone with 3 pixels per CSS px?
    const main = view.things.filter(t => t.src && t.tiles && t.tones).sort((a, b) => b.tiles - a.tiles)[0];
    if (main && kind === 'mobile') m.soft = await page.evaluate(({ src, size }) => new Promise(done => { const i = new Image(); i.onload = () => done({ file: src.split('/').pop().slice(0, 60), real: [i.naturalWidth, i.naturalHeight], size, by: +(Math.max(size[0] / i.naturalWidth, size[1] / i.naturalHeight) * 3).toFixed(1) }); i.onerror = () => done(null); i.src = src; }), { src: main.src, size: main.size });
  }
  await mode(page, '');
  // 5. Which one is the climax? Only what comes after the hero and before the conversion.
  const between = moments.filter(m => m !== hero && m !== convert && (!convert || m.y < convert.y)), runs = held.map(([a, b], s) => ({ s, len: b - a, list: between.filter(m => m.stage === s) })).filter(x => x.list.length).sort((a, b) => b.len - a.len);
  const found = runs[0]?.list.at(-1) || between.filter(m => Math.max(m.picture, m.product, m.drawing) >= 0.25).at(-1) || [...between].sort((a, b) => b.score - a.score)[0] || null, climaxes = [...new Set([found, ...between.filter(m => m.marked)])].filter(Boolean);
  // 6. What comes between the scenes, for the reviewer: every screen on a phone, a few on a desktop.
  if (pictures) {
    let left = kind === 'mobile' ? 30 : 14; const step = Math.round(vh * (kind === 'mobile' ? 0.85 : 0.95)), most = kind === 'mobile' ? 8 : 5;
    for (const [k, m] of moments.entries()) { const stop = moments[k + 1]?.y ?? max + 1; m.more = []; for (let y = m.y + step; y < stop - vh * 0.25 && m.more.length < most && left-- > 0; y += step) { await go(page, Math.min(y, max)); await wait(page, 200); m.more.push({ y: Math.min(y, max), jpg: await photo() }); } }
  }
  await context.close();
  return { kind, vh, vw, max, frames, moments, hero, convert, climaxes, scale };
}

/** In a window of its own, because it presses the page's controls. */
async function act(kind) {
  const context = await browser.newContext({ ...(kind === 'mobile' ? MOBILE : DESKTOP), deviceScaleFactor: 1 }), page = await context.newPage(); await visit(page, url, 800); await scrollThrough(page, 40); await page.evaluate(prepare);
  const a = await secondAct(page, { cta: labels(opts.cta) }); await context.close(); return a;
}

let D, acts; try { const films = Promise.all(KINDS.map(async k => [k, await film(k)])); [D, acts] = await Promise.all([films.then(Object.fromEntries), Promise.all(KINDS.map(async k => [k, await act(k)]))]); } catch (e) { console.error('ERROR: ' + e.stack); await browser.close(); process.exit(2); }

// ---------- the three checks ----------
const at = m => `"${m.text}" at ${pct(m.at)}`, made = m => ({ picture: `pictures on ${pct(m.picture)} of the screen`, product: `a product interface on ${pct(m.product)} of the screen`, drawing: `a flat drawing on ${pct(m.drawing)} of the screen, real pictures on ${pct(m.picture)}`, type: m.type >= 0.25 ? `display type on ${pct(m.type)} of the screen` : 'text on a plain ground' })[m.kind] + (m.faint.length ? ` (${m.faint.length > 1 ? 'textures' : 'texture'} too faint to count: ${m.faint.join(', ')})` : '');
const rich = m => m.kind === 'picture' || m.kind === 'product', bad = { treatment: [], phone: [], strength: [] }, fine = { treatment: [], strength: [] };
for (const k of KINDS) {
  const { hero, moments, climaxes } = D[k];
  for (const c of climaxes) {
    const before = moments.filter(m => m.y < c.y && m !== c), promised = rich(hero) || before.filter(rich).length > before.length / 2;
    (promised && !rich(c) && !(c.kind === 'type' && c.type >= 0.25) ? bad : fine).treatment.push(`${k}: ${at(c)} is ${made(c)}${promised ? `, ${before.filter(rich).length} of ${before.length} scenes before it are pictures or product` : ', and the page is drawn or typeset from the start'}`);
  }
  const c = [...climaxes].sort((a, b) => b.score - a.score)[0];
  if (c) (c.score < hero.score * 0.75 ? bad : fine).strength.push(`${k}: hero ${hero.score}, climax ${c.score}${D[k].convert && D[k].convert !== c ? `, conversion ${D[k].convert.score}` : ''} of 100 (climax: ${at(c)})`);
}
// Every text: is there a visual beside or behind it on the desktop, and nothing but text around it on the phone?
const middle = ({ frames, vh }) => { const best = new Map(); for (const f of frames) for (const t of f.view.texts) { const off = Math.abs((t.box[1] + t.box[3]) / 2 - vh / 2), b = best.get(t.id); if (!b || off < b.off) best.set(t.id, { ...t, off, f }); } return best; };
const wide = middle(D.desktop), slim = [...middle(D.mobile).values()].map(t => ({ ...t, top: t.f.y + t.box[1], end: t.f.y + t.box[3] })).sort((a, b) => a.top - b.top), room = new Map(), around = (f, scale) => { if (!room.has(f)) room.set(f, company(f, scale)); return room.get(f); }, runs = [];
let line = null; for (const t of slim) {
  const w = wide.get(t.id), lost = !!w && around(w.f, D.desktop.scale).beside(w.box) && around(t.f, D.mobile.scale).plain;
  if (!lost) line = null; else if (line) { line.end = Math.max(line.end, t.end); line.n++; } else runs.push((line = { under: t.under, first: t.text, top: t.top, end: t.end, n: 1 }));
}
for (const x of runs) { x.screens = +((x.end - x.top) / D.mobile.vh).toFixed(2); if (x.screens >= 0.5) bad.phone.push(`"${x.under}": ${x.screens.toFixed(1)} screens and ${x.n} texts with nothing but text on a phone, from "${x.first}". On a desktop a visual stands beside them`); }
r.add(NAMES.treatment, bad.treatment.length ? 'FAIL' : fine.treatment.length ? 'PASS' : 'NOTE', (bad.treatment.length ? bad.treatment : fine.treatment).join('; ') || 'no scene found between the hero and the conversion. Only the reviewer can judge it');
r.add(NAMES.phone, bad.phone.length ? 'FAIL' : 'PASS', bad.phone.join('; ') || `${slim.length} texts compared with the desktop`);
r.add(NAMES.strength, bad.strength.length ? 'FAIL' : fine.strength.length ? 'PASS' : 'NOTE', [...bad.strength, ...fine.strength].join('; ') || 'no scene found between the hero and the conversion. Only the reviewer can judge it');
const still = acts.filter(([, a]) => a.ok === false), tell = still.length ? still : acts;
r.add(NAMES.second, still.length ? 'WARN' : acts.every(([, a]) => a.ok === null) ? 'NOTE' : 'PASS', tell.map(([k, a]) => `${k}: ${a.text}`).join('; ') + (still.length ? '. Put held or interactive scenes there: see story-framework.md, "The second act"' : ''));
const soft = D.mobile.moments.filter(m => m.soft?.by > 2); if (soft.length) r.add('phone pictures are sharp', 'NOTE', soft.map(m => `${m.soft.file} (${m.soft.real.join(' x ')}) is stretched ${m.soft.by} times on a phone with 3 pixels per point, in ${at(m)}`).join('; ') + '. Give phones a portrait crop or a larger file');

// ---------- pictures for the reviewer ----------
const role = (d, m) => (m === d.hero ? 'HERO' : d.climaxes.includes(m) ? 'CLIMAX' : m === d.convert ? 'CONVERSION' : 'scene');
if (pictures) {
  const cell = (d, m, role, width) => ({ label: `<b>${role}</b> ${pct(m.at)} · ${m.text.replace(/[<&]/g, '').slice(0, width > 300 ? 48 : 22)}`, png: m.jpg, type: 'jpeg', width });
  for (const k of KINDS) { const d = D[k], w = k === 'mobile' ? 300 : 620, first = [d.hero, ...d.climaxes, d.convert].filter(Boolean), all = d.moments.map(m => cell(d, m, role(d, m), k === 'mobile' ? 190 : 380)), per = k === 'mobile' ? 8 : 5, rows = [first.map(m => cell(d, m, role(d, m), w))]; for (let i = 0; i < all.length; i += per) rows.push(all.slice(i, i + per)); await sheet(browser, rows, path.join(out, `moments-${k}.jpg`)); }
  // Section by section, numbered: on the desktop, then down the whole phone length. No verdict on the picture: the reviewer has to see it alone.
  const strip = (d, m, who, width) => [cell(d, m, who, width), ...m.more.map(p => ({ label: `<b>${who}</b> ${pct(p.y / d.max)}`, png: p.jpg, type: 'jpeg', width }))], rows = [[]];
  D.mobile.moments.forEach((m, i) => {
    const d = D.desktop.moments.find(x => x.text === m.text), cells = [...(d ? strip(D.desktop, d, `${i + 1} desktop`, 400) : []), ...strip(D.mobile, m, `${i + 1} phone`, 210)], wide = list => list.reduce((n, c) => n + c.width + 12, 0);
    if (rows.at(-1).length && wide(rows.at(-1)) + wide(cells) > 1700) rows.push([]);
    for (const c of cells) { if (wide(rows.at(-1)) + c.width > 1700) rows.push([]); rows.at(-1).push(c); }
  });
  await sheet(browser, rows, path.join(out, 'sections-phone.jpg'));
}
await browser.close();
r.print(); if (pictures) console.log(`Pictures for the ambition review: ${['moments-desktop.jpg', 'moments-mobile.jpg', 'sections-phone.jpg'].map(f => path.relative(process.cwd(), path.join(out, f))).join(', ')}`);
if (opts.json) writeJson(opts.json, { url, level: opts.level, checks: r.checks, textOnly: runs.filter(x => x.screens >= 0.2), secondAct: Object.fromEntries(acts), ...Object.fromEntries(KINDS.map(k => [k, D[k].moments.map(m => { const { jpg, more, ...rest } = m; return { role: role(D[k], m).toLowerCase(), ...rest }; })])) });
process.exit(r.exitCode);
