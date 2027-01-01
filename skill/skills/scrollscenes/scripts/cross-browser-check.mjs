#!/usr/bin/env node
// cross-browser-check.mjs - a fast smoke pass in Safari's and Firefox's engines (Step 8).
//
// Usage:
//   node cross-browser-check.mjs <url, index.html or folder> [--out <dir>] [options]
// Options:
//   --out <dir>        where browsers.jpg goes: the first screen and the middle of the page in every engine
//                      (default: qa)
//   --engines <a,b>    some of chromium, firefox, webkit (default: all three). Chromium is the baseline
//   --json <file>      also write the full result as JSON
//
// An engine that is not installed is skipped with the command that installs it. That is a NOTE, not a FAIL.
// In each engine, on a phone-sized screen (390x664), it checks:
//   hero       100svh is the visible screen, and the hero is as tall as in Chromium
//   sticky     every sticky element really holds its place half-way through its scene
//   reveals    text that Chromium shows during the scroll is shown here too, nothing stays at opacity 0
//   overflow   the page does not scroll sideways, on 390 and on 1440
//   errors     no page or console errors
// This is WebKit and Gecko on your computer, not Safari on an iPhone: toolbars, touch and video autoplay
// still need one look on a real phone. Takes about 1 minute.
// Exit code 0 = no FAIL, 1 = FAIL, 2 = error or no engine at all.
import fs from 'node:fs';
import path from 'node:path';
import { Report, fatal, launch, parse, playwright, sheet, toUrl, visit, writeJson } from './lib/common.mjs';

const ALL = ['chromium', 'firefox', 'webkit'], LABEL = { chromium: 'Chromium', firefox: 'Firefox', webkit: 'WebKit (Safari)' };
const { pos, opts } = parse(import.meta.url, { values: ['--out', '--engines', '--json'], min: 1 });
const engines = opts.engines ? opts.engines.split(',').map(s => s.trim().toLowerCase()) : ALL;
if (engines.some(e => !ALL.includes(e))) fatal('--engines accepts ' + ALL.join(', '));
const url = await toUrl(pos[0]), out = path.resolve(opts.out || 'qa'), PHONE = { width: 390, height: 664 };
fs.mkdirSync(out, { recursive: true });

// ---------- engines ----------
async function open(name) {
  if (name === 'chromium') return { browser: await launch() };
  const pw = playwright(), file = pw[name]?.executablePath();
  if (!file || !fs.existsSync(file)) return { skip: `not installed. Run: npx playwright install ${name}` };
  try { return { browser: await pw[name].launch({ headless: true, timeout: 30000 }) }; } catch (e) {
    const libs = /missing dependencies|shared libraries|install-deps/i.test(e.message);
    return { skip: libs ? `installed, but system libraries are missing. Run: sudo npx playwright install-deps ${name}` : 'could not start: ' + e.message.split('\n').find(l => l.trim() && !/^[╔║╚]/.test(l))?.slice(0, 160) };
  }
}

// ---------- code that runs in the page ----------
const heroNow = () => {
  const probe = document.body.appendChild(Object.assign(document.createElement('div'), { style: 'position:absolute;visibility:hidden;width:1px;height:100svh' })), svh = probe.getBoundingClientRect().height; probe.remove();
  const h1 = document.querySelector('h1'), box = h1 && (h1.closest('section, header, [class*=hero]') || h1.parentElement), b = h1?.getBoundingClientRect();
  return { svh, screen: innerHeight, hero: box ? Math.round(box.getBoundingClientRect().height) : 0, h1Bottom: b ? Math.round(b.bottom) : null };
};
/** Sticky elements with room to travel, and where to scroll so that they must be stuck. */
const stickies = () => {
  const list = [], y0 = scrollY;
  for (const e of document.querySelectorAll('body *')) {
    const s = getComputedStyle(e); if (!s.position.includes('sticky') || s.top === 'auto' || !e.checkVisibility()) continue;
    let inner = false; for (let p = e.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY + getComputedStyle(p).overflowX)) inner = true;
    if (inner) continue; // it sticks to its own scroll box, not to the page
    const top = parseFloat(s.top), parent = e.parentElement.getBoundingClientRect(), ps = getComputedStyle(e.parentElement), h = e.getBoundingClientRect().height;
    const start = parent.top + y0 + parseFloat(ps.paddingTop), end = parent.bottom + y0 - parseFloat(ps.paddingBottom), room = end - start - h;
    if (room < 80) continue;
    const y = Math.min(start - top + room / 2, document.documentElement.scrollHeight - innerHeight);
    if (y - (start - top) < 40) continue;
    e.setAttribute('data-ss-sticky', list.length);
    list.push({ n: list.length, y: Math.round(y), top, name: e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : '') });
    if (list.length >= 8) break;
  }
  return list;
};
/** Remembers for each text the highest opacity it had while it was on the screen, and at which scroll positions. */
const look = () => {
  const m = (window.__seen ??= new Map());
  for (const e of document.querySelectorAll('h1, h2, h3, h4, p, li, figcaption, blockquote, dt, dd, td, a, button, label')) {
    const t = e.textContent.trim().replace(/\s+/g, ' '); if (t.length < 3 || e.closest('[aria-hidden=true], [hidden], noscript, template, dialog') || !e.checkVisibility()) continue;
    const b = e.getBoundingClientRect(); if (!b.width || !b.height || b.bottom < 40 || b.top > innerHeight - 40 || b.right < 0 || b.left > innerWidth) continue;
    let o = getComputedStyle(e).visibility === 'hidden' ? 0 : 1; for (let p = e; p; p = p.parentElement) o *= +getComputedStyle(p).opacity;
    const was = m.get(e) || { o: 0, ys: [] }; was.o = Math.max(was.o, o); was.ys.push(Math.round(scrollY)); m.set(e, was);
  }
};
const verdict = () => [...(window.__seen || [])].map(([e, { o }]) => ({ key: e.tagName + '|' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 80), text: e.textContent.trim().replace(/\s+/g, ' ').slice(0, 50), o }));
const sideways = () => { const w = document.documentElement.clientWidth, extra = document.documentElement.scrollWidth - w; return { extra, names: extra > 1 ? [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > w + 1 && e.getBoundingClientRect().width).slice(0, 3).map(e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : '')) : [] }; };
const jump = (page, y) => page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y);

async function check(name) {
  const { browser, skip } = await open(name);
  if (skip) return { name, skip };
  try {
    const ctx = await browser.newContext({ viewport: PHONE }), page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(String(e.message).split('\n')[0].slice(0, 140)));
    page.on('console', m => m.type() === 'error' && !/favicon\.ico/.test(m.location().url) && errors.push(m.text().split('\n')[0].slice(0, 140)));
    await visit(page, url);
    const hero = await page.evaluate(heroNow), first = await page.screenshot(), height = await page.evaluate(() => document.documentElement.scrollHeight);
    // Reveals: go down in small steps, as a reader does.
    const step = Math.max(PHONE.height * 0.4, height / 60); let middle;
    for (let y = 0; y <= height; y += step) { await jump(page, y); await page.waitForTimeout(110); await page.evaluate(look); if (!middle && y >= height / 2) middle = await page.screenshot(); }
    let texts = await page.evaluate(verdict);
    if (texts.some(t => t.o < 0.5)) {
      // Slow fades and pinned scenes get a second chance: back to the places where the text was on screen, and wait.
      const ys = await page.evaluate(() => [...new Set([...window.__seen.values()].filter(v => v.o < 0.5).flatMap(v => v.ys))].sort((a, b) => a - b)), every = Math.max(1, Math.ceil(ys.length / 14));
      for (const y of ys.filter((_, i) => i % every === 0)) { await jump(page, y); await page.waitForTimeout(900); await page.evaluate(look); }
      texts = await page.evaluate(verdict);
    }
    await jump(page, 0); await page.waitForTimeout(150);
    const sticky = await page.evaluate(stickies);
    for (const s of sticky) { await jump(page, s.y); await page.waitForTimeout(120); s.at = await page.evaluate(n => Math.round(document.querySelector(`[data-ss-sticky="${n}"]`).getBoundingClientRect().top), s.n); }
    const narrow = await page.evaluate(sideways);
    await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(300);
    const wide = await page.evaluate(sideways);
    const css = await page.evaluate(() => ({ view: CSS.supports('animation-timeline: view()'), svh: CSS.supports('height: 100svh') }));
    return { name, version: browser.version(), hero, texts, sticky, narrow, wide, css, errors: [...new Set(errors)], first, middle };
  } catch (e) { return { name, broken: e.message.split('\n')[0] }; } finally { await browser.close(); }
}

const r = new Report('Cross-browser check: ' + url), done = [];
// Two at a time: nothing here is judged by its speed, and three browsers at once can choke a laptop.
const queue = ALL.filter(x => engines.includes(x));
await Promise.all([0, 1].map(async () => { for (let e; (e = queue.shift());) done.push(await check(e)); }));
done.sort((a, b) => ALL.indexOf(a.name) - ALL.indexOf(b.name));
const ran = done.filter(d => !d.skip && !d.broken), base = ran.find(d => d.name === 'chromium');
if (done.every(d => d.skip)) { for (const d of done) console.error(`${LABEL[d.name]}: ${d.skip}`); fatal('no browser engine to test with'); }

for (const d of done) {
  const L = LABEL[d.name], other = d !== base, few = a => a.slice(0, 3).join(', ') + (a.length > 3 ? ` and ${a.length - 3} more` : '');
  if (d.skip) { r.add(L, 'NOTE', 'skipped, ' + d.skip); continue; }
  if (d.broken) { r.add(`${L}: page loads`, 'FAIL', d.broken); continue; }
  const h = d.hero, drift = base && other ? h.hero - base.hero.hero : 0;
  r.add(`${L} ${d.version}: hero height`, Math.abs(h.svh - h.screen) > 1 ? 'FAIL' : h.h1Bottom == null ? 'WARN' : Math.abs(drift) > Math.max(24, h.screen * 0.08) ? 'WARN' : 'PASS', Math.abs(h.svh - h.screen) > 1 ? `100svh is ${h.svh}px on a ${h.screen}px screen` : h.h1Bottom == null ? 'no h1 found' : `${h.hero}px on a ${h.screen}px screen` + (drift ? `, ${drift > 0 ? '+' : ''}${drift}px against Chromium` : ''));
  const loose = d.sticky.filter(s => Math.abs(s.at - s.top) > 3);
  r.add(`${L}: sticky scenes hold`, !loose.length, loose.length ? loose.map(s => `${s.name} is at ${s.at}px instead of ${s.top}px`).slice(0, 3).join('; ') + '. An ancestor with overflow: hidden breaks sticky, use overflow: clip' : d.sticky.length ? `${d.sticky.length} checked` : 'no sticky element with room to travel');
  // A form's success line is hidden everywhere. Only what Chromium shows and this engine hides is a browser fault.
  const hidden = d.texts.filter(t => t.o < 0.5), shown = new Set((base?.texts || []).filter(t => t.o >= 0.5).map(t => t.key)), stuck = other && base ? hidden.filter(t => shown.has(t.key)) : hidden;
  r.add(`${L}: no reveal is stuck`, !stuck.length ? 'PASS' : other && base ? 'FAIL' : 'WARN', stuck.length ? `${other && base ? 'visible in Chromium, hidden here' : 'never visible during the scroll'}: ${few(stuck.map(t => `"${t.text}"`))}` : `${d.texts.length} texts seen${d.css.view ? '' : '. No scroll timelines in this version, so the final state shows'}`);
  for (const [w, s] of [[390, d.narrow], [1440, d.wide]]) if (s.extra > 1) r.add(`${L}: no sideways scroll at ${w}`, 'FAIL', `${s.extra}px too wide: ${few(s.names)}`);
  if (d.narrow.extra <= 1 && d.wide.extra <= 1) r.add(`${L}: no sideways scroll`, 'PASS', '390 and 1440');
  r.add(`${L}: no errors`, !d.errors.length, few(d.errors));
}
if (ran.length && ran.some(d => d.first)) {
  const b = await launch(); await sheet(b, ran.map(d => [{ label: `${LABEL[d.name]} ${d.version}: first screen`, png: d.first, width: 300 }, ...(d.middle ? [{ label: 'half-way', png: d.middle, width: 300 }] : [])]).flat().reduce((rows, c) => (rows[0].push(c), rows), [[]]), path.join(out, 'browsers.jpg')); await b.close();
}
r.print();
console.log(`Engines tested: ${ran.map(d => LABEL[d.name]).join(', ') || 'none'}${ran.length < 3 ? `. Not tested: ${ALL.filter(e => !ran.some(d => d.name === e)).map(e => LABEL[e]).join(', ')}` : ''}. Compare the pictures in ${path.join(path.relative(process.cwd(), out) || '.', 'browsers.jpg')}`);
if (opts.json) writeJson(opts.json, { url, tested: ran.map(d => d.name), engines: done.map(({ first, middle, texts, ...d }) => ({ ...d, texts: texts?.length })), checks: r.checks });
process.exit(r.exitCode);
