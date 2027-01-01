// Shared helpers for the ScrollScenes scripts. Not a command.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serve } from './serve.mjs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// ---------- command line ----------

/** Prints the comment block at the top of a script as its help text. */
export function usage(metaUrl) {
  const lines = fs.readFileSync(fileURLToPath(metaUrl), 'utf8').split('\n').slice(1);
  const end = lines.findIndex(l => !l.startsWith('//'));
  return lines.slice(0, end).map(l => l.replace(/^\/\/ ?/, '')).join('\n');
}

/**
 * parse(import.meta.url, { values: ['--out'], flags: ['--demo'], min: 1 })
 * Exits 0 on --help and 2 on a wrong option, so typos never pass silently.
 */
export function parse(metaUrl, { values = [], flags = [], min = 0 } = {}) {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) { console.log(usage(metaUrl)); process.exit(0); }
  const pos = [], opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) pos.push(a);
    else if (flags.includes(a)) opts[a.slice(2)] = true;
    else if (values.includes(a)) {
      if (argv[i + 1] === undefined) fatal(a + ' needs a value');
      opts[a.slice(2)] = argv[++i];
    } else fatal('unknown option ' + a + ' (see --help)');
  }
  if (pos.length < min) { console.error(usage(metaUrl)); process.exit(2); }
  return { pos, opts };
}
/** --cta "Follow to unlock,Unlock free": the main action may change its words on the way. Any of the labels counts. */
export const labels = s => String(s || '').split(',').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
export function fatal(msg) { console.error('ERROR: ' + msg); process.exit(2); }

/** Accepts http(s) URLs, or a path to a local HTML file. */
/** A URL as it is. A local page or folder is served over http, because browsers hide stylesheet rules from file:// pages. */
export async function toUrl(s) {
  if (/^https?:\/\//i.test(s)) return s;
  const p = path.resolve(s.replace(/^file:\/\//i, ''));
  if (!fs.existsSync(p)) fatal('not a URL or an existing file: ' + s);
  const dir = fs.statSync(p).isDirectory(), v = await serve(dir ? p : path.dirname(p));
  v.unref(); // do not keep the script alive
  return v.url + (dir ? '' : encodeURIComponent(path.basename(p)).replace(/^index\.html$/, ''));
}

// ---------- results ----------

/** Collects PASS / WARN / FAIL lines and prints them in one format. */
export class Report {
  constructor(title) { this.title = title; this.checks = []; }
  add(name, status, detail = '') { this.checks.push({ name, status: status === true ? 'PASS' : status === false ? 'FAIL' : status, detail: String(detail) }); }
  count(s) { return this.checks.filter(c => c.status === s).length; }
  print() {
    console.log(this.title);
    for (const c of this.checks) console.log('  ' + c.status + '  ' + c.name + (c.detail ? ': ' + c.detail : ''));
    const f = this.count('FAIL'), w = this.count('WARN');
    console.log('RESULT: ' + (f ? 'FAIL' : 'PASS') + ' (' + f + ' fail, ' + w + ' warn)');
  }
  get exitCode() { return this.count('FAIL') ? 1 : 0; }
}
export const writeJson = (file, data) => { fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true }); fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n'); };

/** On a busy machine, timings say more about the machine than about the page. */
export function hostLoad() {
  const load = os.loadavg()[0], cores = os.cpus().length;
  return { busy: load > cores * 0.8, text: 'load ' + load.toFixed(1) + ' on ' + cores + ' cores' };
}

// ---------- browser ----------

/** The Playwright of the project, or the one NODE_PATH points to. */
export function playwright() {
  for (const base of [process.cwd() + '/', import.meta.url]) for (const name of ['playwright', 'playwright-core']) try { const pw = createRequire(base)(name); if (pw.chromium) return pw; } catch {}
  fatal('Playwright not found. Run: npm i -D playwright && npx playwright install chromium');
}

export async function launch(extra = {}) {
  const { chromium } = playwright();
  const tries = [process.env.CHROME_PATH, undefined, '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  let err;
  for (const executablePath of tries) {
    if (executablePath && !fs.existsSync(executablePath)) continue;
    try { return await chromium.launch({ headless: true, args: ['--disable-lcd-text'], ...(executablePath ? { executablePath } : {}), ...extra }); } catch (e) { err ||= e; }
  }
  fatal('could not launch a browser: ' + err?.message);
}

export const DESKTOP = { viewport: { width: 1440, height: 900 } };
export const MOBILE = {
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
};

/** Loads a page and waits until fonts and first images are in. */
export async function visit(page, url, wait = 800) {
  await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  await page.evaluate(() => Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 5000))])).catch(() => {});
  await page.waitForTimeout(wait);
}

/** Scrolls through once so lazy media and reveals fire, then returns to the top. */
export async function scrollThrough(page, pause = 120) {
  const { h, vh } = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, vh: innerHeight }));
  const step = Math.max(vh * 0.8, h / 40);
  for (let y = 0; y < h; y += step) { await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(pause); }
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(300);
}

/** The font the browser really drew for the first visible match, not the one CSS asked for. */
export async function renderedFont(page, selector, minLength = 1) {
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const found = await page.evaluate(([sel, min]) => {
      const all = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length && e.textContent.trim()), el = all.find(e => e.textContent.trim().length > min) || all[0];
      document.querySelectorAll('[data-ss-probe]').forEach(e => e.removeAttribute('data-ss-probe'));
      el?.setAttribute('data-ss-probe', ''); return el ? getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, '').trim() : null;
    }, [selector, minLength]);
    if (!found) return null;
    const { root } = await cdp.send('DOM.getDocument');
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '[data-ss-probe]' });
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
    const top = fonts.sort((a, b) => b.glyphCount - a.glyphCount)[0];
    // A variable font reports the name of its default cut ("Figtree Light"). The requested name is the useful one.
    const flat = x => x.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (top?.isCustomFont && flat(top.familyName).startsWith(flat(found))) top.familyName = found;
    return top ? { family: top.familyName, webfont: !!top.isCustomFont, asked: found } : null;
  } catch { return null; } finally {
    await page.evaluate(() => document.querySelectorAll('[data-ss-probe]').forEach(e => e.removeAttribute('data-ss-probe'))).catch(() => {});
    await cdp.detach().catch(() => {});
  }
}

/** Joins labelled images into one picture. rows: [[{ label, png, width }]] */
export async function sheet(browser, rows, file) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  const cell = c => `<figure><figcaption>${c.label}</figcaption><img style="width:${c.width}px" src="data:image/${c.type || 'png'};base64,${c.png.toString('base64')}"></figure>`;
  await page.setContent(`<style>body{margin:0;padding:16px;background:#ddd;font:14px sans-serif;width:max-content}div{display:flex;gap:12px;align-items:flex-start;margin-bottom:12px}figure{margin:0}figcaption{padding:0 0 4px}img{display:block}</style>` + rows.map(r => '<div>' + r.map(cell).join('') + '</div>').join(''));
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
  await page.locator('body').screenshot({ path: file, ...(/\.jpe?g$/.test(file) ? { type: 'jpeg', quality: 80 } : {}) });
  await page.close();
}

// ---------- color ----------

export function parseColor(s) {
  if (!s) return null;
  s = String(s).trim();
  let m = s.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    let h = m[1]; if (h.length <= 4) h = [...h].map(c => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1);
  }
  m = s.match(/^rgba?\(([^)]+)\)/i);
  if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean).map(x => (x.endsWith('%') ? parseFloat(x) * 2.55 : parseFloat(x))); return [p[0], p[1], p[2], p[3] ?? 1]; }
  return null;
}
export const hex = c => '#' + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const lin = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const luminance = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
export const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
function oklab(c) {
  const [r, g, b] = c.map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.4825928150 * m - 0.8086757660 * s];
}
/** Perceptual distance, 0 to about 100. Below 3 looks the same; above 10 is clearly another color. */
export function deltaE(a, b) { const x = oklab(a), y = oklab(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 100; }
export const chroma = c => { const o = oklab(c); return Math.hypot(o[1], o[2]) * 100; };

/** Share of the picture covered by each main color. Counts photos and gradients too. */
export async function paintedColors(browser, png, max = 12) {
  const page = await browser.newPage();
  const bins = await page.evaluate(async src => {
    const img = new Image(); img.src = src; await img.decode();
    const k = Math.min(1, 300 / img.width), w = Math.round(img.width * k), h = Math.min(6000, Math.round(img.height * k));
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data, m = new Map();
    for (let i = 0; i < d.length; i += 4) { const key = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | (d[i + 2] >> 3); const e = m.get(key) || [0, 0, 0, 0]; e[0]++; e[1] += d[i]; e[2] += d[i + 1]; e[3] += d[i + 2]; m.set(key, e); }
    return [...m.values()].sort((a, b) => b[0] - a[0]).slice(0, 400).map(e => [e[0] / (w * h), e[1] / e[0], e[2] / e[0], e[3] / e[0]]);
  }, 'data:image/png;base64,' + png.toString('base64'));
  await page.close();
  const out = [];
  for (const [share, ...rgb] of bins) { const near = out.find(o => deltaE(o.rgb, rgb) < 4); if (near) near.share += share; else out.push({ rgb, share }); }
  return out.sort((a, b) => b.share - a.share).slice(0, max).map(o => ({ hex: hex(o.rgb), share: +(o.share * 100).toFixed(1) }));
}

// ---------- ffmpeg ----------

/** Order: $FFMPEG_PATH, ffmpeg on PATH, the ffmpeg-static package in the project. */
export function findFfmpeg() {
  const c = [process.env.FFMPEG_PATH, 'ffmpeg'];
  for (const b of [process.cwd() + '/', import.meta.url]) try { c.push(createRequire(b)('ffmpeg-static')); } catch {}
  return c.find(p => p && spawnSync(p, ['-version'], { stdio: 'ignore' }).status === 0) || null;
}
