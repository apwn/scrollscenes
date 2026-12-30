#!/usr/bin/env node
// motion-sheet.mjs - a dense, labelled contact sheet of the scroll, to judge motion from still pictures (Step 8).
//
// Usage:
//   node motion-sheet.mjs <url, .html file or build folder> [options]
// Options:
//   --out <dir>       where the sheets go (default: qa)
//   --only <desktop|mobile>
//   --frames <n>      frames per sheet (default: one per 40% of a screen, at least 24, at most 60)
//   --from <50%> --to <70%>   only this part of the page, for a closer look at one scene
//   --json <file>
//
// Writes motion-desktop.jpg and motion-mobile.jpg. Every frame carries its scroll position in percent and
// pixels, and "own", the change that plain scrolling does not explain (up to about 5 while the page only moves along):
//   STILL   the picture is pinned and nothing changes. One or two in a row is a rest. Many are dead scroll
//   MOVES   something changes by itself, for example in a pinned scene
//   JUMP    far more change than in the frames around it: a cut on purpose, or a fault
// The last rows compare three positions reached by scrolling down, by reloading there and by scrolling back up.
// How to judge the sheet: references/recording.md
//
// Frames are PNG screenshots, joined by the browser. It needs no ffmpeg. It also scrolls the page once without
// stopping and reports long gaps between frames, which is only a hint on a busy machine.
// WARN: dead scroll, or a position that looks different after a reload or on the way back.
// Exit code 0 = done, 2 = error. It never fails a page: the judgment is yours.
import fs from 'node:fs';
import path from 'node:path';
import { DESKTOP, MOBILE, Report, fatal, hostLoad, launch, parse, sheet, toUrl, visit, writeJson } from './lib/common.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--out', '--only', '--frames', '--from', '--to', '--json'], min: 1 });
if (opts.only && !['desktop', 'mobile'].includes(opts.only)) fatal('--only must be desktop or mobile');
const part = (v, d) => (v === undefined ? d : /^\d+(\.\d+)?%?$/.test(v) && parseFloat(v) <= 100 ? parseFloat(v) / 100 : fatal('--from and --to need a percentage'));
const from = part(opts.from, 0), to = part(opts.to, 1); if (to <= from) fatal('--to must be larger than --from');
if (opts.frames && !(+opts.frames >= 4 && +opts.frames <= 120)) fatal('--frames must be between 4 and 120');
const url = await toUrl(pos[0]), out = path.resolve(opts.out || 'qa'); fs.mkdirSync(out, { recursive: true });
const browser = await launch(), r = new Report('Motion sheet: ' + url), data = {};

/** Scrolls there in small steps, so observers and scroll listeners see a scroll and not a jump. */
const go = (page, y) => page.evaluate(async y => { const a = scrollY, n = Math.max(3, Math.min(12, Math.ceil(Math.abs(y - a) / 120))); for (let k = 1; k <= n; k++) { scrollTo({ top: a + ((y - a) * k) / n, behavior: 'instant' }); await new Promise(f => requestAnimationFrame(f)); } }, y);

/** Compares pairs of pictures in the browser. dy = how far the page moved between them, as a share of the height. */
const compare = (helper, pairs) => helper.evaluate(async pairs => {
  const W = 160, cache = new Map();
  const load = async src => { if (cache.has(src)) return cache.get(src); const i = new Image(); i.src = src; await i.decode(); const h = Math.round((W * i.height) / i.width), c = Object.assign(document.createElement('canvas'), { width: W, height: h }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, W, h); const d = g.getImageData(0, 0, W, h).data, l = new Float32Array(W * h); for (let k = 0; k < l.length; k++) l[k] = (0.3 * d[k * 4] + 0.59 * d[k * 4 + 1] + 0.11 * d[k * 4 + 2]) / 2.55; cache.set(src, { l, h }); return cache.get(src); };
  const diff = (a, b, s) => { let n = 0, sum = 0, big = 0; for (let y = 0; y < a.h - s; y++) for (let x = 0; x < W; x++) { const v = Math.abs(a.l[(y + s) * W + x] - b.l[y * W + x]); sum += v; if (v > 10) big++; n++; } return n ? { mean: sum / n, area: (big / n) * 100 } : { mean: 100, area: 100 }; };
  const res = []; for (const { a, b, dy } of pairs) { const A = await load(a), B = await load(b), still = diff(A, B, 0); let own = still; if (dy) { const s = Math.round(dy * A.h); for (const k of [s - 1, s, s + 1]) if (k > 0 && k < A.h * 0.9) { const d = diff(A, B, k); if (d.mean < own.mean) own = d; } } res.push({ still, own }); }
  return res;
}, pairs);
const src = png => 'data:image/png;base64,' + png.toString('base64');

async function film(kind) {
  const base = kind === 'mobile' ? { ...MOBILE, deviceScaleFactor: 1 } : { ...DESKTOP, deviceScaleFactor: 0.5 }, vh = base.viewport.height, ctx = await browser.newContext(base), page = await ctx.newPage();
  await visit(page, url, 1500);
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), range = max * (to - from);
  if (max < 40) { r.add(`${kind}: the page scrolls`, 'NOTE', 'it does not, so there is nothing to film'); await ctx.close(); return; }
  const n = +opts.frames || Math.min(60, Math.max(24, Math.ceil(range / (vh * 0.4)) + 1)), step = range / (n - 1) / vh, frames = [];
  for (let i = 0; i < n; i++) {
    const y = Math.round(max * from + (range * i) / (n - 1)); await go(page, y); await page.waitForTimeout(220);
    frames.push({ y, at: (y / max) * 100, png: await page.screenshot({ scale: 'device' }) });
  }
  // The same three places again: settled on the way down, after a reload, and on the way back up.
  const marks = [0.25, 0.5, 0.75].map(p => Math.round(max * (from + (to - from) * p))), places = [];
  const second = await ctx.newPage(); await visit(second, url, 600);
  for (const y of marks) { await go(second, y); await second.waitForTimeout(900); const down = await second.screenshot({ scale: 'device' }); await second.reload({ waitUntil: 'load' }); await second.waitForTimeout(1500); const back = await second.evaluate(() => scrollY); if (Math.abs(back - y) > 4) await second.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y), await second.waitForTimeout(700); places.push({ y, down, reload: await second.screenshot({ scale: 'device' }), restored: Math.abs(back - y) <= 4 }); }
  await go(second, max); await second.waitForTimeout(400);
  for (const p of [...places].reverse()) { await go(second, p.y); await second.waitForTimeout(900); p.up = await second.screenshot({ scale: 'device' }); }
  // One scroll without a stop, for stutter.
  await go(page, Math.round(max * from));
  const gaps = await page.evaluate(({ a, b, ms }) => new Promise(done => { const list = []; let t0, last; const tick = now => { t0 ??= now; if (last) list.push([now - last, scrollY]); last = now; scrollTo({ top: a + (b - a) * Math.min(1, (now - t0) / ms), behavior: 'instant' }); now - t0 < ms ? requestAnimationFrame(tick) : done(list); }; requestAnimationFrame(tick); }), { a: max * from, b: max * to, ms: Math.min(8000, Math.max(2000, (range / vh) * 700)) });
  await ctx.close();

  const helper = await browser.newPage();
  const steps = await compare(helper, frames.slice(1).map((f, i) => ({ a: src(frames[i].png), b: src(f.png), dy: (f.y - frames[i].y) / vh })));
  const same = await compare(helper, places.flatMap(p => [{ a: src(p.down), b: src(p.reload) }, { a: src(p.down), b: src(p.up) }]));
  await helper.close();
  const own = steps.map(s => s.own.mean), middle = [...own].sort((a, b) => a - b)[Math.floor(own.length / 2)];
  frames.forEach((f, i) => { if (!i) return; const s = steps[i - 1], near = own.slice(Math.max(0, i - 4), i + 3), calm = [...near].sort((a, b) => a - b)[Math.floor(near.length / 2)]; f.own = own[i - 1]; f.tag = s.still.mean < 0.25 && s.still.area < 0.4 ? 'STILL' : f.own > 14 && f.own > 3 * Math.max(calm, middle, 1) ? 'JUMP' : s.own === s.still || s.still.mean < s.own.mean + 0.01 ? (f.own > 0.6 ? 'MOVES' : '') : f.own > 10 ? 'MOVES' : ''; });

  // Dead scroll: pinned, and nothing changes for more than a screen.
  const dead = []; let run = 0; frames.forEach((f, i) => { if (f.tag === 'STILL') run++; if (f.tag !== 'STILL' || i === frames.length - 1) { if (run * step >= 1.2) { const end = f.tag === 'STILL' ? i : i - 1; dead.push(`${frames[end - run].at.toFixed(0)}% to ${frames[end].at.toFixed(0)}% (${(run * step).toFixed(1)} screens)`); } run = 0; } });
  r.add(`${kind}: no long stretch where nothing changes`, dead.length ? 'WARN' : 'PASS', dead.join(', '));
  const jumps = frames.filter(f => f.tag === 'JUMP'); if (jumps.length) r.add(`${kind}: jumps to look at`, 'NOTE', jumps.map(f => f.at.toFixed(0) + '%').join(', ') + '. Fine for a cut on purpose');
  const off = places.flatMap((p, i) => [['after a reload', same[i * 2]], ['on the way back up', same[i * 2 + 1]]].filter(([, d]) => d.still.area > 2.5 && d.still.mean > 1).map(([w, d]) => `${((p.y / max) * 100).toFixed(0)}% ${w} (${d.still.area.toFixed(0)}% of the picture)`));
  r.add(`${kind}: same picture after a reload and on the way back`, off.length ? 'WARN' : 'PASS', off.length ? off.join(', ') + '. Fine if a video or a loop runs there, otherwise the scene does not follow the scroll position' : '');
  if (places.some(p => !p.restored)) r.add(`${kind}: a reload keeps the scroll position`, 'NOTE', 'the page did not return to where it was, so the sheet scrolled there after the reload');
  const long = gaps.filter(g => g[0] > 60), load = hostLoad();
  r.add(`${kind}: steady frames`, long.length > gaps.length * 0.02 + 1 ? 'NOTE' : 'PASS', `${gaps.length} frames, longest gap ${Math.round(Math.max(...gaps.map(g => g[0])))} ms${long.length ? `, ${long.length} over 60 ms, first near ${((long[0][1] / max) * 100).toFixed(0)}%` : ''}${load.busy ? `. Busy machine (${load.text}): not proof of stutter` : ''}`);
  if (step > 0.6) r.add(`${kind}: frames are close enough`, 'NOTE', `one frame per ${step.toFixed(1)} screens. Look closer at a scene with --from and --to`);

  const per = kind === 'mobile' ? 10 : 5, width = kind === 'mobile' ? 190 : 380, cells = frames.map(f => ({ label: `<b>${f.at.toFixed(1)}%</b> ${f.y}px${f.own === undefined ? '' : ` own ${f.own.toFixed(1)}`} <b>${f.tag || ''}</b>`, png: f.png, width })), rows = [];
  for (let i = 0; i < cells.length; i += per) rows.push(cells.slice(i, i + per));
  const three = places.map(p => ['down', 'reload', 'up'].map(k => ({ label: `<b>${((p.y / max) * 100).toFixed(0)}% ${{ down: 'scrolled down', reload: 'after a reload', up: 'on the way back up' }[k]}</b>`, png: p[k], width })));
  if (kind === 'mobile') rows.push(three.flat()); else rows.push(...three);
  await sheet(browser, rows, path.join(out, `motion-${kind}.jpg`));
  data[kind] = { step: +step.toFixed(2), frames: frames.map(({ y, at, own, tag }) => ({ y, at: +at.toFixed(1), own: own === undefined ? null : +own.toFixed(2), tag: tag || '' })), gaps: gaps.map(g => Math.round(g[0])) };
}
try { await Promise.all(['desktop', 'mobile'].filter(k => !opts.only || k === opts.only).map(film)); } catch (e) { console.error('ERROR: ' + e.message); await browser.close(); process.exit(2); }
await browser.close();
r.print();
console.log(`Now look at ${Object.keys(data).map(k => path.relative(process.cwd(), path.join(out, `motion-${k}.jpg`))).join(' and ')}. What to look for: references/recording.md`);
writeJson(opts.json || path.join(out, 'motion.json'), { url, from, to, checks: r.checks, ...data });
process.exit(0);
