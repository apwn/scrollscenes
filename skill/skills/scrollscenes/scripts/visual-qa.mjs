#!/usr/bin/env node
// visual-qa.mjs - screenshots and rendering checks on phone, tablet and desktop (Step 8).
//
// Usage:
//   node visual-qa.mjs <url or index.html> --out <dir> [--cta "<button text>"] [--json <file>]
//   node visual-qa.mjs <url or index.html> --hero --cta "<button text>" --out qa/hero
//
// --hero is the hero checkpoint (Step 7): run it when only the hero exists. It takes the first screen at
//   390x844, 390x664, 1440x900 and 1280x800, joins them in hero-sheet.jpg and checks what each one shows.
// --focal "<selector>"  the part of the visual that must be on the first screen. Or mark it in the HTML
//   with data-focal. data-lede marks the line below the headline, if it is not the next paragraph.
// --cta takes several labels with commas, if the action changes its words: "Follow to unlock,Unlock free".
//
// A full run writes to <dir>:
//   390-top.png                   first screen, and the same for 360, 768, 1024, 1280x800, 1440 and 390x664
//                                 (390x664 is a phone with its browser bars showing)
//   390-full.png, 1440-full.png   full pages with reduced motion, so pinned scenes do not leave a gap
//   390-early.png, 1440-early.png the first moment after the HTML is parsed
//   390-nojs.png                  full page without JavaScript
//   390-scroll.jpg, 1440-scroll.jpg  what a visitor sees at 10 points down the page.
//                                 Judge the rhythm and pinned scenes here. 390x664-scroll.jpg: the short phone
// data-exhibit or data-mockup on a container says: a picture of an interface, its layers lie on each other on
//   purpose. Text that such a container covers outside itself still counts.
// Checks: page errors, failed requests, overflow, fonts, headline and CTA visible, text contrast
// measured on real pixels, text covered by art or by other text, cut-off text, dead #links, double ids,
// an empty form (network blocked), keyboard focus, image sizes, zoom. Also: the first screen at 1280x800,
// content that stays hidden without JavaScript or when scripts do not load, a form that reports success
// without sending anything, sticky bars on the same line, a hero in plain vh, canvases without a name,
// clip-path reveals that Chrome leaves unpainted, and on phones a pinned scene on top of text in the page flow
// (one check per scene and screen, so each one needs its own waiver).
// Tap areas at 390 px, 44 px in both directions, padding and ::after included: a source or citation link that stands alone must have it
// (FAIL), a link inside a running sentence and any other control should (WARN), and two areas should not overlap (WARN).
// Empty scenes at 390 px: a caption on an even background that fills the screen, with no subject, is a FAIL. Half a screen of it under a strip
// of picture is a WARN, and the reviewer decides ("No empty scene"). See lib/empty.mjs.
// Exit code 0 = no FAIL, 1 = FAIL, 2 = error.
import fs from 'node:fs';
import path from 'node:path';
import { bareCanvas, firstScreen, formTruth, heroInVh, hushedLayers, judgeForm, neverSeen, stickyStacks, unpaintedReveals } from './lib/page-checks.mjs';
import { emptyCheck, emptyStops } from './lib/empty.mjs';
import { judgeTargets, readTargets } from './lib/targets.mjs';
import { DESKTOP, MOBILE, Report, contrast, hostLoad, labels, launch, parse, parseColor, renderedFont, scrollThrough, sheet, toUrl, visit, writeJson } from './lib/common.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--out', '--cta', '--json', '--focal'], flags: ['--hero'], min: 1 });
const url = await toUrl(pos[0]), out = path.resolve(opts.out || 'qa'), CTAS = labels(opts.cta), CTA = CTAS.join('" or "');
fs.mkdirSync(out, { recursive: true });
const browser = await launch();
const r = new Report('Visual QA: ' + url);
const at = f => path.join(out, f);
const phone = (w, height = 844) => ({ ...MOBILE, viewport: { width: w, height } });

// ---------- code that runs in the page ----------
const seenNow = sel => {
  const els = sel.css ? [...document.querySelectorAll(sel.css)] : [...document.querySelectorAll('a, button, [role=button], input[type=submit]')].filter(e => { const t = ((e.innerText || e.value || '') + ' ' + (e.getAttribute('aria-label') || '')).replace(/\s+/g, ' ').toLowerCase(); return sel.text.some(x => t.includes(x.toLowerCase())); });
  return { found: els.length, visible: els.some(e => {
    const b = e.getBoundingClientRect(); if (!b.width || !b.height) return false;
    let o = 1; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.visibility === 'hidden') return false; o *= +s.opacity; }
    if (o < 0.6) return false;
    const x = b.left + b.width / 2, y = Math.min(b.top + b.height / 2, b.top + 40);
    if (x < 0 || x > innerWidth || y < 0 || y > innerHeight) return false;
    // Large headings may have decoration above them, so only the CTA must be reachable by a click.
    if (sel.css) return true; const hit = document.elementFromPoint(x, b.top + b.height / 2); return !!hit && (hit === e || e.contains(hit));
  }) };
};
const overflow = () => {
  const w = document.documentElement.clientWidth, extra = document.documentElement.scrollWidth - w;
  if (extra <= 1) return { extra: 0 };
  const names = [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > w + 1 && e.getBoundingClientRect().width).slice(0, 4).map(e => e.tagName.toLowerCase() + (e.getAttribute('class') ? '.' + e.getAttribute('class').split(' ')[0] : ''));
  return { extra, names };
};
const texts = () => {
  const list = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const t = n.textContent.trim(), el = n.parentElement;
    if (t.length < 2 || !el || el.closest('script, style, noscript, svg, template, option, [aria-hidden=true], [hidden], [disabled]') || !el.checkVisibility()) continue;
    const s = getComputedStyle(el); if (s.visibility === 'hidden' || s.display === 'none') continue;
    const range = document.createRange(); range.selectNodeContents(n); const b = range.getBoundingClientRect();
    if (b.width < 4 || b.height < 6 || parseFloat(s.fontSize) < 2) continue;
    let o = 1, clipped = false; for (let p = el; p; p = p.parentElement) { const q = getComputedStyle(p); o *= +q.opacity; const pr = p.getBoundingClientRect(); if ((q.overflow !== 'visible' || q.clipPath !== 'none') && p !== document.body && p !== document.documentElement && (pr.width < 3 || pr.height < 3)) clipped = true; }
    if (clipped) continue;
    const canvas = window.__c ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true }); canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = s.color; canvas.fillRect(0, 0, 1, 1); const c = canvas.getImageData(0, 0, 1, 1).data;
    // Skip links wait outside the page or invisible until they get focus.
    const link = el.closest('a[href^="#"]'); if (link && (o < 0.1 || b.bottom + scrollY <= 0 || b.right <= 0) && [...document.querySelectorAll('a, button')].indexOf(link) < 3) continue;
    const line = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.3;
    list.push({ text: t.replace(/\s+/g, ' ').slice(0, 60), x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: Math.min(b.height, 400), color: [c[0], c[1], c[2]], alpha: (c[3] / 255) * o, opacity: o, size: parseFloat(s.fontSize), bold: +s.fontWeight >= 700, onScreen: b.left < innerWidth && b.right > 0, gradient: /text/.test(s.webkitBackgroundClip || ''), line });
  }
  return list;
};

/** Runs in the page. Text on the current screen that something else is painted over, or that is cut off at the side. */
const blocked = () => {
  const style = document.head.appendChild(document.createElement('style')); style.textContent = '*{pointer-events:auto!important}';
  const alpha = e => { let o = 1; for (let p = e; p; p = p.parentElement) o *= +getComputedStyle(p).opacity; return o; };
  const fixed = e => { for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.position === 'fixed' || (s.position === 'sticky' && p.getBoundingClientRect().height < innerHeight * (innerWidth < 600 ? 0.25 : 0.4))) return p; } return null; };
  const pin = e => { for (let p = e; p && p !== document.body; p = p.parentElement) if (/sticky|fixed/.test(getComputedStyle(p).position)) return p; return null; };
  const solid = c => { const m = c.match(/[\d.]+/g); return c !== 'transparent' && !(m && m.length === 4 && +m[3] < 0.6); };
  const items = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const el = n.parentElement; if (n.textContent.trim().length < 2 || !el || el.closest('script, style, noscript, option, [aria-hidden=true]') || (el.closest('svg') && el.closest('defs, symbol, clipPath, mask, pattern')) || !el.checkVisibility() || getComputedStyle(el).visibility === 'hidden') continue;
    if (alpha(el) < 0.6) continue;
    let tiny = false; for (let p = el; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p), q = p.getBoundingClientRect(); if ((s.overflow !== 'visible' || s.clipPath !== 'none' || s.clip !== 'auto') && (q.width < 3 || q.height < 3)) { tiny = true; break; } }
    if (tiny) continue; // only for screen readers
    const range = document.createRange(); range.selectNodeContents(n);
    for (const b of range.getClientRects()) if (b.width > 8 && b.height > 6 && b.top >= 0 && b.bottom <= innerHeight && b.right > 0 && b.left < innerWidth) items.push({ el, b, bar: fixed(el), t: n.textContent.trim().replace(/\s+/g, ' ').slice(0, 50) });
  }
  const n0 = e => e.textContent.trim().replace(/\s+/g, ' ');
  const covered = new Map(), inside = new Map(), pinned = [], cut = new Set(), EXHIBIT = '[data-exhibit], [data-mockup]';
  const name = e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : e.getAttribute('class') ? '.' + e.getAttribute('class').split(' ')[0] : '');
  // Three kinds: layers of one exhibit, a pinned scene over text in the page flow, and everything else.
  const file = (el, e, t, by) => {
    const box = el.closest(EXHIBIT); if (box?.contains(e)) return inside.has(t) || inside.set(t, by);
    const scene = !pin(el) && pin(e); if (scene && innerWidth < 600) { const id = (el.dataset.ssCover ??= String((window.__cover = (window.__cover || 0) + 1))); return pinned.some(p => p.id === id) || pinned.push({ id, scene: name(scene), text: t, tall: scene.getBoundingClientRect().height >= innerHeight * 0.4 }); }
    if (!covered.has(t)) covered.set(t, by);
  };
  for (const { el, b, bar, t } of items) {
    let hits = 0, by = '', top = null, n = 0;
    for (let i = 0; i < 9; i++) for (const k of [0.35, 0.65]) {
      const x = b.left + (b.width * (i + 0.5)) / 9, y = b.top + b.height * k; if (x < 0 || x >= innerWidth) continue; n++;
      for (const e of document.elementsFromPoint(x, y)) {
        if (e !== el && e.tagName === 'text' && e.textContent.trim() === n0(el)) break; // the same words drawn again on top (a pencil or ink copy) hide nothing
        if (e === el || el.contains(e) || e.contains(el)) break;
        const f = fixed(e); if (f && f !== bar) break; // a header that slides over the page is normal
        const s = getComputedStyle(e), shape = e.ownerSVGElement;
        const paints = shape ? (s.fill !== 'none' && solid(s.fill) && +s.fillOpacity > 0.6) || (s.stroke !== 'none' && solid(s.stroke) && parseFloat(s.strokeWidth) > 1.5) || e.tagName === 'image' : /^(IMG|VIDEO|CANVAS)$/.test(e.tagName) || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && solid(s.backgroundColor));
        if (shape && el.closest('svg') === shape && (e.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) continue; // a shape drawn before SVG text in the same svg is its background
        if (paints && alpha(e) > 0.6 && !(shape && e.closest('defs, clipPath, mask, symbol') && !e.closest('svg').contains(e))) { hits++; by ||= name(shape ? e.closest('svg') : e); top ||= e; break; }
      }
    }
    if (n && hits / n >= 0.2) file(el, top, t, by);
    if (el.closest('svg') || bar) continue;
    let left = 0, right = innerWidth; for (let p = el; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/hidden|clip/.test(s.overflowX)) { const q = p.getBoundingClientRect(); left = Math.max(left, q.left); right = Math.min(right, q.right); } if (/auto|scroll/.test(s.overflowX)) { left = -1e6; right = 1e6; break; } }
    if (right - left > 40 && ((b.right > right + 6 && b.left < right - 6) || (b.left < left - 6 && b.right > left + 6))) cut.add(t);
  }
  // Two different texts in the same place. Line boxes are taller than letters, so their height counts for 60%.
  const core = b => ({ l: b.left, r: b.right, t: b.top + b.height * 0.2, b: b.bottom - b.height * 0.2 });
  for (let i = 0; i < items.length && i < 400; i++) for (let j = i + 1; j < items.length && j < 400; j++) {
    const A = items[i], B = items[j]; if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el) || A.bar !== B.bar) continue;
    const a = core(A.b), b = core(B.b), w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
    if (w > 6 && h > 3 && w * h > 0.15 * Math.min((a.r - a.l) * (a.b - a.t), (b.r - b.l) * (b.b - b.t))) file(A.el, B.el, A.t, 'the text "' + B.t.slice(0, 30) + '"');
  }
  style.remove();
  const say = m => [...m].map(([t, by]) => `"${t}" by ${by}`); return { covered: say(covered), inside: say(inside), pinned, cut: [...cut] };
};

/** For the first screen and the final state, where a pinned scene has no excuse either. */
const allCovered = k => [...k.covered, ...k.pinned.filter(p => p.tall).map(p => `"${p.text}" by ${p.scene}`)];

/** Contrast of every text against the pixels really behind it. Text is made transparent for one screenshot. */
async function contrastCheck(page) {
  const underBar = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().width > innerWidth * 0.5 && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < innerHeight * 0.4 && +getComputedStyle(e).opacity > 0.5).map(e => { const b = e.getBoundingClientRect(); return { l: b.left + scrollX, r: b.right + scrollX, t: b.top + scrollY, b: b.bottom + scrollY }; }));
  const hitsBar = t => underBar.some(f => t.x < f.r && t.x + t.w > f.l && t.y < f.b && t.y + t.h > f.t);
  const list = (await page.evaluate(texts)).filter(t => t.onScreen && !t.gradient && !hitsBar(t));
  const hiddenText = list.filter(t => t.opacity < 0.1), shown = list.filter(t => t.opacity >= 0.1);
  const css = await page.addStyleTag({ content: '*,*::before,*::after,::placeholder{transition:none!important}body *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}' });
  const png = await page.screenshot({ fullPage: true, scale: 'css' });
  await css.evaluate(n => n.remove());
  const helper = await browser.newPage();
  const samples = await helper.evaluate(async ({ src, boxes }) => {
    const img = new Image(); img.src = src; await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    return boxes.map(b => {
      const x = Math.max(0, Math.round(b.x)), y = Math.max(0, Math.round(b.y)), w = Math.min(img.width - x, Math.round(b.w)), h = Math.min(img.height - y, Math.round(b.h));
      if (w < 2 || h < 2) return null;
      const d = g.getImageData(x, y, w, h).data, o = [], step = Math.max(1, Math.floor((w * h) / 400));
      for (let i = 0; i < w * h; i += step) o.push([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
      return o;
    });
  }, { src: 'data:image/png;base64,' + png.toString('base64'), boxes: shown.map(({ x, y, w, h }) => ({ x, y, w, h })) });
  await helper.close();
  const low = [];
  shown.forEach((t, i) => {
    if (!samples[i]) return;
    const ratios = samples[i].map(bg => contrast(t.color.map((v, k) => v * t.alpha + bg[k] * (1 - t.alpha)), bg)).sort((a, b) => a - b);
    const ratio = ratios[Math.floor(ratios.length * 0.1)], need = t.size >= 24 || (t.size >= 18.66 && t.bold) ? 3 : 4.5; // 10th percentile: ignores stray pixels
    if (ratio < need - 0.05) low.push({ text: t.text, ratio: +ratio.toFixed(2), need, y: Math.round(t.y) });
  });
  return { checked: shown.length, low, hidden: hiddenText.map(t => t.text) };
}

// ---------- runs ----------
async function open(device, extra = {}) {
  const ctx = await browser.newContext({ ...device, ...extra }), page = await ctx.newPage(), log = { errors: [], failed: [] };
  page.on('pageerror', e => log.errors.push(e.message.slice(0, 160)));
  page.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && log.errors.push(m.text().slice(0, 160)));
  page.on('requestfailed', q => q.failure()?.errorText !== 'net::ERR_ABORTED' && log.failed.push(q.url()));
  page.on('response', s => s.status() >= 400 && !/favicon\.ico$/.test(s.url()) && log.failed.push(s.status() + ' ' + s.url()));
  return { page, log, close: () => ctx.close() };
}

async function main(w, device) {
  const { page, log, close } = await open(device), res = { w, log };
  const short = device.viewport.height === 664, id = short ? w + 'x664' : '' + w, big = !short && (w === 390 || w === 1440); res.id = id;
  if (big) {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.evaluate(() => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f))));
    res.h1Early = await page.evaluate(seenNow, { css: 'h1' }); if (CTA) res.ctaEarly = await page.evaluate(seenNow, { text: CTAS });
    await page.screenshot({ path: at(w + '-early.png') });
    await page.waitForTimeout(2500);
    res.h1Late = await page.evaluate(seenNow, { css: 'h1' });
  } else await visit(page, url);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: at(id + '-top.png') });
  if (!big) await page.waitForTimeout(1200);
  res.top = await page.evaluate(blocked); res.over = []; res.inside = [...res.top.inside]; res.pinned = [...res.top.pinned]; res.unpainted = await page.evaluate(unpaintedReveals);
  res.overflow = await page.evaluate(overflow);
  if (CTA) res.ctaTop = await page.evaluate(seenNow, { text: CTAS });
  if (big || short) {
    const steps = short ? 5 : 10; const h = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), frames = []; res.ctaMissing = [];
    for (let i = 0; i < steps; i++) {
      const y = Math.round((h * i) / (steps - 1)), label = Math.round((i * 100) / (steps - 1)) + '%';
      // Step there in parts, so scroll listeners and observers see a scroll and not a jump.
      await page.evaluate(async y => { const a = scrollY; for (let k = 1; k <= 6; k++) { scrollTo({ top: a + ((y - a) * k) / 6, behavior: 'instant' }); await new Promise(f => setTimeout(f, 50)); } }, y);
      await page.waitForTimeout(700);
      if (CTA && !(await page.evaluate(seenNow, { text: CTAS })).visible) res.ctaMissing.push(label);
      if (i) { const k = await page.evaluate(blocked); for (const t of k.covered) res.over.push(label + ' ' + t); for (const t of k.inside) if (!res.inside.includes(t)) res.inside.push(t); for (const p of k.pinned) if (!res.pinned.some(q => q.id === p.id)) res.pinned.push(p); }
      res.unpainted.push(...await page.evaluate(unpaintedReveals));
      frames.push({ label, png: await page.screenshot({ type: 'jpeg', quality: 75, scale: 'css' }), width: w === 390 ? 250 : 620, type: 'jpeg' });
    }
    const per = w === 390 ? 5 : 2, rows = []; for (let i = 0; i < frames.length; i += per) rows.push(frames.slice(i, i + per));
    await sheet(browser, rows, at(id + '-scroll.jpg'));
    // Text that a pinned scene covers: is there any place on the screen where it can be read?
    for (const p of res.pinned.slice(0, 8)) {
      p.never = true;
      for (const k of [0.8, 0.6, 0.4, 0.2]) {
        const on = await page.evaluate(([id, k]) => { const e = document.querySelector(`[data-ss-cover="${id}"]`); if (!e) return false; scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * k, behavior: 'instant' }); return true; }, [p.id, k]);
        if (!on) { p.never = false; break; }
        await page.waitForTimeout(120); if (!(await page.evaluate(blocked)).pinned.some(q => q.id === p.id)) { p.never = false; break; }
      }
    }
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(400);
  } else await scrollThrough(page);
  res.overflowAfter = await page.evaluate(overflow);
  if (w === 1440) {
    res.fonts = await page.evaluate(() => ({ broken: [...document.fonts].filter(f => f.status === 'error').map(f => f.family), faces: [...document.fonts].map(f => f.family.replace(/["']/g, '')) }));
    res.drawn = [await renderedFont(page, 'h1'), await renderedFont(page, 'main p', 40)];
    res.focus = await focusCheck(page);
  }
  if (w === 1440 || w === 390) { res.sticky = await page.evaluate(stickyStacks); res.canvas = await page.evaluate(bareCanvas); }
  if (w === 1440) res.hushed = await page.evaluate(hushedLayers);
  if (w === 390) res.vh = await page.evaluate(heroInVh);
  if (w === 390) res.targets = await page.evaluate(readTargets);
  if (w === 390) res.page = await page.evaluate(() => ({
    noSize: [...document.images].filter(i => !(i.hasAttribute('width') && i.hasAttribute('height')) && getComputedStyle(i).aspectRatio === 'auto').length,
    zoomOff: /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0*)?\b/i.test(document.querySelector('meta[name=viewport]')?.content || ''),
    smallInput: [...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=range]):not([type=button]):not([type=color]):not([type=file]):not([type=hidden]), select, textarea')].filter(e => e.checkVisibility() && parseFloat(getComputedStyle(e).fontSize) < 16).map(e => e.name || e.type),
    twice: [...new Set([...document.querySelectorAll('[id]')].map(e => e.id).filter((x, i, a) => a.indexOf(x) !== i))],
    dead: [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)).filter(h => h && h !== 'top' && !document.getElementById(decodeURIComponent(h))),
  }));
  await close(); return res;
}

async function focusCheck(page) {
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  const bad = [], covered = []; let n = 0;
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Tab'); await page.waitForTimeout(60);
    const f = await page.evaluate(() => {
      const e = document.activeElement; if (!e || e === document.body) return null;
      const look = () => { const out = []; for (let p = e, k = 0; p && k < 3; p = p.parentElement, k++) { const s = getComputedStyle(p); out.push(s.outlineStyle === 'none' ? '' : s.outlineWidth + s.outlineColor, s.boxShadow, s.borderColor, s.backgroundColor, s.textDecorationLine); } return out.join('|'); };
      const name = (e.innerText || e.getAttribute('aria-label') || e.name || e.tagName).trim().slice(0, 40), b = e.getBoundingClientRect();
      const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      const hidden = b.width > 0 && !!hit && hit !== e && !e.contains(hit) && !hit.contains(e) && !!hit.closest('header, nav, [class*=sticky i], [class*=bar i]');
      const on = look(); e.blur(); const off = look(); e.focus({ preventScroll: true }); return { name, same: on === off, hidden };
    });
    if (!f) break; n++; if (f.same) bad.push(f.name); if (f.hidden) covered.push(f.name);
  }
  return { n, bad, covered };
}

const still = async (device, reduced) => {
  const { page, close } = await open(device, { reducedMotion: 'reduce' });
  await visit(page, url, 400); await scrollThrough(page, 60);
  await page.screenshot({ path: at((reduced ? 390 : 1440) + '-full.png'), fullPage: true, scale: 'css' });
  const at2 = { covered: [], cut: [] }, view = device.viewport.height * 0.7, tall = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < tall && y < view * 40; y += view) { await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(40); const k = await page.evaluate(blocked); at2.covered.push(...allCovered(k)); at2.cut.push(...k.cut); }
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.evaluate(() => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(f, 150)))));
  const playing = reduced ? await page.evaluate(() => [...document.querySelectorAll('video')].filter(v => !v.paused).length + document.getAnimations().filter(a => a.playState === 'running' && a.timeline instanceof DocumentTimeline && a.effect?.getTiming().iterations === Infinity).length) : 0;
  const c = await contrastCheck(page); await close(); return { ...c, playing, covered: [...new Set(at2.covered)], cut: [...new Set(at2.cut)] };
};
const noJs = async () => {
  const { page, close } = await open(MOBILE, { javaScriptEnabled: false });
  await page.goto(url, { waitUntil: 'load', timeout: 45000 }); await page.waitForTimeout(500);
  // Without JavaScript, lazy images load only once the browser scrolls them into view.
  const nojsTall = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < nojsTall; y += 600) { await page.mouse.wheel(0, 600); await page.waitForTimeout(60); }
  await page.mouse.wheel(0, -nojsTall - 600); await page.waitForTimeout(400);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.screenshot({ path: at('390-nojs.png'), fullPage: true, scale: 'css' });
  const seen = await neverSeen(page); await close();
  return { count: seen.total, hidden: seen.hidden, states: seen.states };
};
/** JavaScript runs, but no script file arrives: a blocked host, a bad deploy, a train tunnel. */
const scriptsFail = async () => {
  const { page, close } = await open(MOBILE); let blocked = 0;
  await page.route('**/*', q => (q.request().resourceType() === 'script' ? (blocked++, q.abort()) : q.continue()));
  await visit(page, url, 3500); const seen = blocked ? await neverSeen(page) : { hidden: [] }; await close();
  return { blocked, hidden: seen.hidden };
};
/** The first screen on one device, once entrances have finished. */
const first = async (device, id) => {
  const { page, log, close } = await open(device); await visit(page, url, 2500);
  const see = await page.evaluate(firstScreen, { cta: CTAS, focal: opts.focal || '' }), png = await page.screenshot({ path: at(id + '-top.png'), scale: 'css' });
  const res = { id, log, see, png, width: device.viewport.width, covered: allCovered(await page.evaluate(blocked)), overflow: await page.evaluate(overflow), vh: device.isMobile ? await page.evaluate(heroInVh) : [], canvas: await page.evaluate(bareCanvas) };
  await close(); return res;
};
/** The four things a first screen owes the visitor. strict: a laptop. On a phone the visual and lede may start below. */
function judgeFirst(x, strict) {
  const s = x.see, must = [['headline', s.headline], ['main action', s.action], ...(strict ? [['lede', s.lede]] : []), ...(strict && s.marked ? [['focal point', s.focal]] : [])].filter(([, v]) => v);
  const soft = [...(strict ? [] : [['lede', s.lede]]), ...(strict && s.marked ? [] : [['focal point', s.focal]])].filter(([, v]) => v), join = a => a.map(([k, v]) => `${k}: ${v}`).join('; ');
  r.add(`first screen complete at ${x.id}`, !must.length, join(must) || `headline, ${strict ? 'lede, ' : ''}${CTA ? 'main action' : 'no --cta given'}${!strict ? '' : s.marked ? ', focal point' : '. The focal point is not marked with data-focal, so look at the picture'}`);
  if (soft.length) r.add(`first screen, softer points at ${x.id}`, 'WARN', join(soft) + (!s.marked && s.focal ? '. This is a guess: mark the part that matters with data-focal' : ''));
}
const canvasCheck = list => list.length && r.add('canvases are hidden from screen readers or have a name', 'FAIL', [...new Set(list)].join(', ') + ': add aria-hidden="true" if it is decoration');
const vhCheck = list => r.add('hero height is not in plain vh', !list.length, list.length ? list.slice(0, 3).join('; ') + '. Use svh or dvh, with vh only as the fallback before it' : '');


/** Sends the first form empty, with every request blocked, and looks for an answer the visitor can see. */
const emptyForm = async () => {
  const { page, close } = await open(MOBILE); await visit(page, url, 600);
  const sends = 'button:not([type=button]):not([type=reset]), input[type=submit]', form = page.locator('form:visible').filter({ has: page.locator(sends) }).first(); if (!(await form.count())) { await close(); return null; }
  let sent = false; await page.route('**/*', q => { sent = true; return q.abort(); });
  const state = () => page.evaluate(() => { const f = [...document.forms].find(x => x.checkVisibility() && x.querySelector('button:not([type=button]):not([type=reset]), input[type=submit]')); return f ? { bad: f.querySelectorAll('[aria-invalid=true]').length, text: f.parentElement.innerText, native: !f.noValidate && !f.checkValidity() } : null; });
  const was = await state(), button = form.locator(sends).first();
  const press = () => button.click({ timeout: 4000 }).catch(() => button.evaluate(b => b.click(), null, { timeout: 2000 }));
  const error = await press().then(() => '', e => e.message.split('\n')[0]); await page.waitForTimeout(500);
  const now = await state().catch(() => null); await close();
  return { error, sent, answers: !!now && (now.native || now.bad > was.bad || now.text !== was.text) };
};

if (opts.hero) {
  let S; const wanted = [['1440x900', DESKTOP], ['1280x800', { viewport: { width: 1280, height: 800 } }], ['390x844', phone(390)], ['390x664', phone(390, 664)]];
  try {
    S = await Promise.all(wanted.map(([id, d]) => first(d, id)));
    await sheet(browser, [S.slice(2), S.slice(0, 2)].map((row, i) => row.map(x => ({ label: x.id, png: x.png, width: i ? 760 : 390 }))), at('hero-sheet.jpg'));
  } catch (e) { console.error('ERROR: ' + e.message); await browser.close(); process.exit(2); }
  await browser.close();
  const errors = [...new Set(S.flatMap(x => [...x.log.errors, ...x.log.failed]))]; r.add('no errors or failed requests', !errors.length, errors.slice(0, 3).join(' | '));
  S.forEach((x, i) => judgeFirst(x, i < 2));
  for (const x of S) { if (x.covered.length) r.add(`no text covered at ${x.id}`, 'FAIL', x.covered.slice(0, 3).join(', ')); if (x.overflow.extra) r.add(`no horizontal overflow at ${x.id}`, 'FAIL', x.overflow.extra + 'px'); }
  vhCheck(S[2].vh); canvasCheck(S.flatMap(x => x.canvas));
  if (!S[1].see.marked) r.add('focal point is marked', 'NOTE', S[1].see.guess || 'add data-focal to the part of the visual that must be seen');
  r.print();
  console.log('Now look at ' + path.relative(process.cwd(), at('hero-sheet.jpg')) + '. The phones come first and count most. Build no other section until the hero is right on all four.');
  writeJson(opts.json || at('hero.json'), { url, checks: r.checks, screens: S.map(({ id, see }) => ({ id, ...see })) });
  process.exit(r.exitCode);
}

let R;
try {
  // Three pages at a time keeps a loaded machine responsive.
  const jobs = [['p390', () => main(390, phone(390))], ['p1440', () => main(1440, DESKTOP)], ['m', () => still(MOBILE, true)], ['d', () => still(DESKTOP, false)], ['nojs', noJs], ['p360', () => main(360, phone(360))], ['p768', () => main(768, { viewport: { width: 768, height: 1024 } })], ['p1024', () => main(1024, { viewport: { width: 1024, height: 768 } })], ['short', () => main(390, phone(390, 664))], ['form', emptyForm], ['p1280', () => first({ viewport: { width: 1280, height: 800 } }, '1280x800')], ['fail', scriptsFail], ['empty', async () => { const { page, close } = await open({ ...MOBILE, deviceScaleFactor: 1 }); await visit(page, url, 600); await scrollThrough(page, 40); const s = await emptyStops(page); await close(); return s; }], ['truth', () => formTruth(() => open(MOBILE), visit, url)]];
  R = {}; await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) R[j[0]] = await j[1](); }));
} catch (e) { console.error('ERROR: ' + e.message); await browser.close(); process.exit(2); }
await browser.close();

const every = [R.p360, R.p390, R.short, R.p768, R.p1024, R.p1440, R.p1280], main4 = [R.p360, R.p390, R.short, R.p768, R.p1024, R.p1440], few = (a, n = 3) => a.slice(0, n).map(x => '"' + x + '"').join(', ') + (a.length > n ? ' and ' + (a.length - n) + ' more' : '');
const exact = () => (r.checks.at(-1).exact = true); // qa.mjs: a waiver must name this check in full
const list3 = a => a.slice(0, 3).join(', ') + (a.length > 3 ? ` and ${a.length - 3} more` : '');
const errs = [...new Set(every.flatMap(x => x.log.errors))], fails = [...new Set(every.flatMap(x => x.log.failed))];
r.add('no page or console errors', !errs.length, errs.slice(0, 3).join(' | '));
r.add('no failed requests', !fails.length, fails.slice(0, 3).join(' | '));
for (const x of main4) { const o = x.overflow.extra ? x.overflow : x.overflowAfter; r.add(`no horizontal overflow at ${x.id}`, !o.extra, o.extra ? `${o.extra}px, from ${o.names.join(', ')}` : ''); }
for (const x of [R.p390, R.p1440]) {
  r.add(`headline readable within 3 s at ${x.w}`, x.h1Late.visible, x.h1Late.found ? '' : 'no h1');
  if (x.h1Late.visible && !x.h1Early.visible) r.add(`headline in the first frame at ${x.w}`, 'WARN', 'it appears later; see ' + x.w + '-early.png');
  if (CTA) {
    r.add(`CTA visible at first paint at ${x.w}`, x.ctaEarly.visible || (x.ctaTop.visible ? 'WARN' : false), x.ctaTop.found ? (x.ctaEarly.visible ? '' : x.ctaTop.visible ? 'it appears after the first frame' : 'not on the first screen') : `no link or button contains "${CTA}"`);
    r.add(`CTA visible through the scroll at ${x.w}`, !x.ctaMissing.length, x.ctaMissing.length ? 'missing at ' + x.ctaMissing.join(', ') : '');
  }
}
judgeFirst(R.p1280, true);
for (const x of main4) if (allCovered(x.top).length) r.add(`first screen: no text covered at ${x.id}`, 'FAIL', list3(allCovered(x.top)));
if (main4.every(x => !allCovered(x.top).length)) r.add('first screen: no text covered, 6 screen sizes', 'PASS');
for (const [k, w] of [['m', 390], ['d', 1440]]) r.add(`no text covered in the final state at ${w}`, !R[k].covered.length, list3(R[k].covered));
for (const [k, w] of [['m', 390], ['d', 1440]]) r.add(`no text cut off at the side at ${w}`, !R[k].cut.length, few(R[k].cut));
for (const x of [R.p390, R.short, R.p1440]) if (x.over.length) r.add(`text covered while scrolling at ${x.id}`, 'WARN', 'fine if it is part of a scene, otherwise a fault: ' + x.over.slice(0, 3).join('; ') + (x.over.length > 3 ? ` and ${x.over.length - 3} more` : ''));
for (const x of [R.p390, R.short]) for (const scene of new Set(x.pinned.map(p => p.scene))) {
  const all = x.pinned.filter(p => p.scene === scene), never = all.filter(p => p.never), show = never.length ? never : all;
  r.add(`phone: pinned ${scene} covers text in the page at ${x.id}`, never.length ? 'FAIL' : 'WARN', few(show.map(p => p.text)) + (never.length ? ': not readable at any scroll position' : ': readable at another scroll position') + '. Give the scene its own height, or let the text pass above it'); exact();
}
const layers = [...new Set([R.p390, R.short, R.p1440].flatMap(x => x.inside))]; if (layers.length) r.add('layers inside an exhibit cover each other', 'NOTE', layers.length + ' texts, inside data-exhibit or data-mockup: ' + list3(layers));
const blank = [...new Map([R.p390, R.short, R.p1440].flatMap(x => x.unpainted).sort((a, b) => (a.status === 'FAIL') - (b.status === 'FAIL')).map(x => [x.text, x])).values()];
r.add('clip-path reveals are painted before they open', blank.some(x => x.status === 'FAIL') ? 'FAIL' : blank.length ? 'WARN' : 'PASS', blank.length ? 'content-visibility: auto, and ' + list3(blank.map(x => x.text)) + '. Chrome skips what is clipped away, so the reveal opens on an empty layer. Remove content-visibility there' : '');
if (R.p1440.hushed.length) r.add('hidden layers of a scene stay readable for screen readers', 'NOTE', list3(R.p1440.hushed) + ': visibility: hidden also hides the text from screen readers. opacity: 0 keeps it readable. Then make its links and buttons inert while it is away');
const F = R.p1440.fonts, wrong = R.p1440.drawn.filter(x => x && F.faces.includes(x.asked) && !x.webfont).map(x => x.asked);
r.add('web fonts load', !F.broken.length && !wrong.length, F.broken.length ? 'failed: ' + F.broken.join(', ') : wrong.length ? 'declared but not drawn: ' + wrong.join(', ') : `drawn: ${R.p1440.drawn.filter(Boolean).map(x => x.family).join(', ')}`);
for (const [k, w] of [['m', 390], ['d', 1440]]) { const c = R[k]; r.add(`text contrast at ${w}`, !c.low.length, c.low.length ? c.low.slice(0, 4).map(l => `"${l.text}" ${l.ratio}:1, needs ${l.need} (y ${l.y})`).join('; ') + (c.low.length > 4 ? ` and ${c.low.length - 4} more` : '') : c.checked + ' texts'); }
r.add('all copy visible with reduced motion', !R.m.hidden.length, few(R.m.hidden));
r.add('nothing loops with reduced motion', !R.m.playing, R.m.playing ? R.m.playing + ' videos or endless animations still run' : '');
r.add('all copy visible without JavaScript', R.nojs.count > 0 && !R.nojs.hidden.length, few(R.nojs.hidden) + (R.nojs.hidden.length ? ': hidden by CSS until a script shows it. Let a script add the hidden state' : R.nojs.states ? R.nojs.states + ' texts are the other state of a visible one and were not counted' : ''));
r.add('all copy visible when script files fail to load', !R.fail.hidden.length, R.fail.hidden.length ? few(R.fail.hidden) + ': the page hides it before the script that shows it has arrived' : R.fail.blocked ? R.fail.blocked + ' script files blocked' : 'no script files');
const stacks = [...R.p1440.sticky, ...R.p390.sticky], worst = ['FAIL', 'WARN', 'NOTE'].find(s => stacks.some(x => x.status === s));
r.add('sticky elements do not share one line', worst || 'PASS', worst ? [...new Set(stacks.filter(x => x.status === worst).map(x => x.pair))].slice(0, 3).join('; ') + (worst === 'NOTE' ? '. Fine for a stack of cards that cover each other on purpose' : ': one covers the other. Give the second a top below the first') : '');
vhCheck(R.p390.vh); canvasCheck([...R.p390.canvas, ...R.p1440.canvas]);
R.truth.forEach((f, i) => r.add('a form says "sent" only when something was sent' + (R.truth.length > 1 ? ` (form ${i + 1})` : ''), ...judgeForm(f)));
const fo = R.p1440.focus;
r.add('keyboard focus is visible', !fo.bad.length, fo.bad.length ? 'no visible change on ' + few(fo.bad) : fo.n + ' stops checked');
if (fo.covered.length) r.add('sticky bars do not cover focus', 'WARN', few(fo.covered));
const P = R.p390.page;
r.add('every #link has a target', !P.dead.length, P.dead.map(x => '#' + x).join(', '));
if (P.twice.length) r.add('ids are unique', 'WARN', few(P.twice));
if (P.smallInput.length) r.add('form fields use 16px text or more', 'WARN', few(P.smallInput) + ': iPhones zoom in on focus');
if (R.form) r.add('an empty form gives an answer', R.form.error ? 'WARN' : R.form.answers ? 'PASS' : 'FAIL', R.form.error ? 'could not press the button: ' + R.form.error : R.form.answers ? '' : R.form.sent ? 'it is sent empty' : 'nothing visible happens');
r.add('zoom is allowed', !P.zoomOff);
r.add('images have width and height', P.noSize ? 'WARN' : 'PASS', P.noSize ? P.noSize + ' without' : '');
for (const c of judgeTargets(R.p390.targets)) r.add(...c);
r.add(...emptyCheck(R.empty));
r.print();
if (hostLoad().busy) console.log(`NOTE: ${hostLoad().text}. Early frames may be late.`);
console.log('Now look at 390-scroll.jpg and 1440-scroll.jpg in ' + (path.relative(process.cwd(), out) || '.') + '. The checks cannot see taste.');
writeJson(opts.json || at('visual-qa.json'), { url, checks: r.checks, lowContrast: { mobile: R.m.low, desktop: R.d.low } });
process.exit(r.exitCode);
