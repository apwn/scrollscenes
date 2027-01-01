#!/usr/bin/env node
// weight-check.mjs - measure what an immersive page really downloads, and check the basics
// that keep it fast and usable. Uses Playwright (npm i -D playwright) and a Chromium/Chrome.
//
// Usage:
//   node weight-check.mjs <url, index.html or folder> [options]
// Options:
//   --level <L1..L5>        immersion level; sets every budget below (see lib/budgets.mjs
//                           and references/immersion-levels.md). Without it the L4/L5 ceiling applies.
//   --mobile-budget <MB>    override: target for mobile first load
//   --mobile-max <MB>       override: hard cap for mobile first load
//   --desktop-budget <MB>   override: target for desktop first load
//   --scroll-max <MB>       override: hard cap for mobile full-scroll transfer
//   --desktop-scroll-max <MB>  override: hard cap for desktop full-scroll transfer
//                           An override looser than the level is reported as a WARN.
//   --cta "<text>"          text of the call-to-action that must stay visible (e.g. "Book your stay"). If its words
//                           change on the way, list them with commas: "Follow to unlock,Unlock free". One must show
//   --chrome <path>         browser executable (default: Playwright's Chromium, or $CHROME_PATH)
//   --json <file>           also write the full result as JSON
//
// Method: every weight is what came over the network, headers included and still compressed (Chrome DevTools
// Protocol, encodedDataLength), with the cache off. The size after unpacking and the compression stand next
// to it. A folder is served with gzip here. A host with brotli sends a little less.
// Fonts on the mobile first load have a soft cap: 120 KB at L1 and L2, 200 KB at L3 to L5. Above it is a WARN.
// Exit code 0 = all hard checks pass, 1 = a hard check failed, 2 = usage/runtime error.
import fs from 'node:fs';
import { hostLoad, labels, launch, toUrl, usage } from './lib/common.mjs';
import { FONT_CAP, LEVELS } from './lib/budgets.mjs';
const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) { console.log(usage(import.meta.url)); process.exit(0); }
const VALUE_OPTS = ['--level', '--desktop-scroll-max', '--mobile-budget', '--mobile-max', '--desktop-budget', '--scroll-max', '--cta', '--chrome', '--json'];
const target = args.find((a, i) => !a.startsWith('--') && !(i > 0 && VALUE_OPTS.includes(args[i - 1])));
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : def; };
if (!target) { console.error('usage: node weight-check.mjs <url, index.html or folder> --level L1..L5 [--cta "Book"] ...'); process.exit(2); }
const url = await toUrl(target);

const LEVEL_ARG = args.includes('--level') ? String(opt('--level', '')).toUpperCase() : '';
if (args.includes('--level') && !LEVELS[LEVEL_ARG]) { console.error('--level must be one of ' + Object.keys(LEVELS).join(', ')); process.exit(2); }
const LEVEL = LEVEL_ARG || 'L4';
const loosened = [];
const budget = (key, flag) => {
  const base = LEVELS[LEVEL][key];
  if (!args.includes(flag)) return base;
  const kb = parseFloat(opt(flag, '')) * 1024;
  if (!(kb > 0)) { console.error(flag + ' needs a size in MB'); process.exit(2); }
  if (kb > base) loosened.push(flag + ' ' + size(kb * 1024) + ' > ' + size(base * 1024));
  return kb;
};
const size = bytes => (bytes < 1048576 ? Math.round(bytes / 1024) + ' KB' : (bytes / 1048576).toFixed(2) + ' MB');
const MOBILE_BUDGET = budget('mobileBudget', '--mobile-budget') * 1024;
const MOBILE_MAX = budget('mobileMax', '--mobile-max') * 1024;
const DESKTOP_BUDGET = budget('desktopBudget', '--desktop-budget') * 1024;
const SCROLL_MAX = budget('scrollMax', '--scroll-max') * 1024;
const DESKTOP_SCROLL_MAX = budget('desktopScrollMax', '--desktop-scroll-max') * 1024;
const CTAS = labels(opt('--cta', '')), CTA = CTAS.join('" or "');
const CHROME = opt('--chrome', process.env.CHROME_PATH || '');
const JSON_OUT = opt('--json', '');
const MB = 1048576;

const browser = await launch({ args: ['--autoplay-policy=no-user-gesture-required'], ...(CHROME ? { executablePath: CHROME } : {}) });

const MOBILE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const AUDIO_RE = /\.(mp3|ogg|m4a|wav|opus)(\?|$)/i;

async function run(label, { mobile = false, reduced = false, scroll = false } = {}) {
  const ctx = await browser.newContext(mobile
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: MOBILE_UA, reducedMotion: reduced ? 'reduce' : 'no-preference' }
    : { viewport: { width: 1440, height: 900 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  const reqs = new Map();
  cdp.on('Network.responseReceived', e => reqs.set(e.requestId, { url: e.response.url, type: e.type, status: e.response.status, bytes: 0, raw: 0, encoding: Object.entries(e.response.headers).find(([k]) => k.toLowerCase() === 'content-encoding')?.[1] || 'none' }));
  // Count bytes as they arrive: a streaming video may never fire loadingFinished while the page is
  // open, and would otherwise be reported as 0 bytes. loadingFinished then sets the exact total.
  cdp.on('Network.dataReceived', e => { const r = reqs.get(e.requestId); if (r) { r.raw += e.dataLength; r.bytes += e.encodedDataLength > 0 ? e.encodedDataLength : e.dataLength; } });
  cdp.on('Network.loadingFinished', e => { const r = reqs.get(e.requestId); if (r) r.bytes = e.encodedDataLength; });
  await page.addInitScript(() => {
    window.__vitals = { lcp: 0, lcpEl: '', cls: 0 };
    try {
      new PerformanceObserver(l => { for (const e of l.getEntries()) { window.__vitals.lcp = e.startTime; const el = e.element; window.__vitals.lcpEl = el ? (el.tagName.toLowerCase() + ((el.currentSrc || el.getAttribute('src')) ? ':' + String(el.currentSrc || el.getAttribute('src')).split('/').pop() : '')) : ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__vitals.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    } catch {}
  });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(6000);
  const firstBytes = [...reqs.values()].reduce((a, r) => a + r.bytes, 0), firstRaw = [...reqs.values()].reduce((a, r) => a + r.raw, 0);
  const isFont = r => r.type === 'Font' || /\.(woff2?|ttf|otf)(\?|$)/i.test(r.url), fontFiles = [...reqs.values()].filter(isFont), fontBytes = fontFiles.reduce((a, r) => a + r.bytes, 0);
  const firstCount = reqs.size;
  const firstAudio = [...reqs.values()].filter(r => AUDIO_RE.test(r.url)).map(r => r.url);
  const firstList = [...reqs.values()].map(r => ({ ...r }));
  const v = await page.evaluate(() => window.__vitals);

  const ctaState = async () => {
    if (!CTA) return null;
    return page.evaluate((list) => {
      const norm = s => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
      const want = list.map(norm), says = s => want.some(w => norm(s).includes(w));
      const els = [...document.querySelectorAll('a,button,[role=button]')].filter(e => says(e.textContent) || says(e.getAttribute('aria-label')));
      const vis = els.filter(e => {
        const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
        if (!(r.width > 0 && r.height > 0) || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) return false;
        const hit = document.elementFromPoint(cx, cy);
        return hit && (hit === e || e.contains(hit) || hit.contains(e));
      });
      return { found: els.length, visible: vis.length, missing: list.filter(t => !els.some(e => norm(e.textContent).includes(norm(t)) || norm(e.getAttribute('aria-label')).includes(norm(t)))) };
    }, CTAS);
  };
  const ctaTop = await ctaState();

  let scrollBytes = null, scrollRaw = null; const ctaScroll = [];
  if (scroll) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const step = Math.round((mobile ? 844 : 900) * 0.6);
    for (let y = 0; y < height; y += step) {
      await page.evaluate(y => window.scrollTo(0, y), y);
      await page.waitForTimeout(450);
      if (CTA) ctaScroll.push({ y, ...(await ctaState()) });
    }
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(2500);
    if (CTA) ctaScroll.push({ y: 'bottom', ...(await ctaState()) });
    scrollBytes = [...reqs.values()].reduce((a, r) => a + r.bytes, 0); scrollRaw = [...reqs.values()].reduce((a, r) => a + r.raw, 0);
  }

  const media = await page.evaluate(() => ({
    videos: [...document.querySelectorAll('video')].map(v => ({ src: (v.currentSrc || '').split('/').pop(), paused: v.paused })),
    audioPlaying: [...document.querySelectorAll('audio')].filter(a => !a.paused).length,
  }));
  const biggest = firstList.sort((a, b) => b.bytes - a.bytes).slice(0, 8).map(r => ({ kb: Math.round(r.bytes / 1024), rawKb: Math.round(r.raw / 1024), encoding: r.encoding, type: r.type, url: r.url.replace(/^https?:\/\/[^/]+/, '') }));
  const plain = firstList.filter(r => (/^(Document|Stylesheet|Script)$/.test(r.type) || /\.(svg|json)$/i.test(r.url.split('?')[0])) && !/^(data|blob):/.test(r.url) && r.encoding === 'none' && r.raw > 4096).map(r => ({ kb: Math.round(r.raw / 1024), url: r.url.replace(/^https?:\/\/[^/]+/, '') }));
  const packed = {}; for (const r of firstList) if (!/^(data|blob):/.test(r.url)) packed[r.encoding] = (packed[r.encoding] || 0) + 1;
  await ctx.close();
  return { label, firstBytes, firstRaw, scrollRaw, packed, plain, fontBytes, fontFiles: fontFiles.map(r => ({ kb: Math.round(r.bytes / 1024), url: r.url.replace(/^https?:\/\/[^/]+/, '') })), scrollBytes, firstMB: +(firstBytes / MB).toFixed(2), firstRequests: firstCount, scrollMB: scrollBytes == null ? null : +(scrollBytes / MB).toFixed(2), firstAudioRequests: firstAudio, lcpMs: Math.round(v.lcp), lcpElement: v.lcpEl, cls: +v.cls.toFixed(3), ctaTop, ctaScroll, media, errors, biggest };
}

const results = {};
try {
  results.mobile = await run('mobile', { mobile: true, scroll: true });
  results.desktop = await run('desktop', { scroll: true });
  results.mobileReduced = await run('mobile-reduced', { mobile: true, reduced: true });
} catch (e) { console.error('Run failed:', e.message); await browser.close(); process.exit(2); }
await browser.close();

const checks = [];
const add = (name, ok, detail, hard = true, note = false) => checks.push({ name, ok, detail, hard, status: ok ? 'PASS' : hard ? 'FAIL' : note ? 'NOTE' : 'WARN' });
const m = results.mobile, d = results.desktop, mr = results.mobileReduced;
// Fonts, WebP and video are compressed files already, so "none" is normal for them.
const how = r => Object.entries(r.packed).sort().map(([k, n]) => (k === 'none' ? n + ' sent as they are' : n + ' ' + (k === 'br' ? 'brotli' : k))).join(', ');
const within = (name, bytes, limit, word, hard, raw) => add(name, bytes <= limit, size(bytes) + ' transferred, ' + size(raw) + ' unpacked (' + word + ' ' + size(limit) + ')', hard);
within('mobile first load <= hard cap', m.firstBytes, MOBILE_MAX, 'cap', true, m.firstRaw);
within('mobile first load <= target', m.firstBytes, MOBILE_BUDGET, 'target', false, m.firstRaw);
within('mobile full scroll <= cap', m.scrollBytes, SCROLL_MAX, 'cap', true, m.scrollRaw);
within('desktop first load <= target', d.firstBytes, DESKTOP_BUDGET, 'target', false, d.firstRaw);
within('desktop full scroll <= cap', d.scrollBytes, DESKTOP_SCROLL_MAX, 'cap', true, d.scrollRaw);
const plain = [...new Map([...m.plain, ...d.plain].map(f => [f.url, f])).values()];
add('text files arrive compressed', !plain.length, plain.length ? plain.slice(0, 4).map(f => f.url + ' ' + f.kb + ' KB').join(', ') + ': turn on gzip or brotli at the host' : how(m), false);
add('mobile fonts <= soft cap', m.fontBytes <= FONT_CAP[LEVEL] * 1024, size(m.fontBytes) + ' transferred in ' + m.fontFiles.length + ' file' + (m.fontFiles.length === 1 ? '' : 's') + ' (soft cap ' + FONT_CAP[LEVEL] + ' KB)' + (m.fontBytes > FONT_CAP[LEVEL] * 1024 ? ': ' + m.fontFiles.sort((a, b) => b.kb - a.kb).slice(0, 4).map(f => f.url.split('/').pop() + ' ' + f.kb + ' KB').join(', ') : ''), false);
if (loosened.length) add('budgets not looser than ' + LEVEL, false, loosened.join(', '), false);
add('no audio downloaded before interaction', m.firstAudioRequests.length + d.firstAudioRequests.length === 0, [...m.firstAudioRequests, ...d.firstAudioRequests].join(', ') || 'none');
add('no audio playing on load', m.media.audioPlaying + d.media.audioPlaying === 0, (m.media.audioPlaying + d.media.audioPlaying) + ' playing');
add('reduced motion: no video autoplays', mr.media.videos.every(v => v.paused), mr.media.videos.filter(v => !v.paused).map(v => v.src).join(', ') || 'all paused or none');
const load = hostLoad();
add('mobile LCP <= 2.5 s', m.lcpMs <= 2500, m.lcpMs + ' ms on ' + (m.lcpElement || 'unknown element') + (load.busy ? '. Busy machine (' + load.text + '), so not reliable. Measure again later' : ''), false, load.busy);
add('CLS <= 0.1 (mobile)', m.cls <= 0.1, String(m.cls));
add('no page errors', m.errors.length + d.errors.length === 0, [...m.errors, ...d.errors].join(' | ') || 'none', false);
if (CTA) {
  const never = CTAS.filter(t => [m, d].every(r => [r.ctaTop, ...r.ctaScroll].every(s => s?.missing.includes(t))));
  if (never.length) add('every --cta label is on the page', false, 'no link or button contains "' + never.join('" or "') + '"', false);
  const miss = [...m.ctaScroll, ...d.ctaScroll].filter(s => !s.visible);
  add('CTA "' + CTA + '" visible at top', (m.ctaTop?.visible || 0) > 0 && (d.ctaTop?.visible || 0) > 0, 'mobile ' + m.ctaTop?.visible + '/' + m.ctaTop?.found + ', desktop ' + d.ctaTop?.visible + '/' + d.ctaTop?.found);
  add('CTA "' + CTA + '" visible through the scroll', miss.length === 0, miss.length ? 'hidden at ' + miss.slice(0, 6).map(s => s.y).join(', ') : 'always visible');
}

const METHOD = 'transferred = bytes over the network, headers included, cache off (CDP encodedDataLength). unpacked = after gzip or brotli';
console.log('Weight check: ' + url + ' (budgets: ' + (LEVEL_ARG || 'L4/L5 ceiling, no --level given') + ')');
console.log('  Method: ' + METHOD + (/^https?:/i.test(target) ? '' : '. Served from this folder with gzip'));
for (const r of [m, d, mr]) console.log('  ' + r.label.padEnd(15) + ' first ' + String(r.firstMB).padStart(6) + ' MB transferred, ' + size(r.firstRaw) + ' unpacked (' + r.firstRequests + ' req: ' + how(r) + '; fonts ' + size(r.fontBytes) + ')' + (r.scrollMB != null ? ', full scroll ' + r.scrollMB + ' MB transferred, ' + size(r.scrollRaw) + ' unpacked' : '') + ', LCP ' + r.lcpMs + ' ms (' + (r.lcpElement || '?') + '), CLS ' + r.cls);
console.log('  biggest first-load files (mobile):');
for (const b of m.biggest) console.log('    ' + String(b.kb).padStart(6) + ' KB  ' + (b.encoding === 'none' ? 'as is' : (b.encoding === 'br' ? 'brotli' : b.encoding) + ', ' + b.rawKb + ' KB unpacked').padEnd(24) + ' ' + b.type.padEnd(10) + ' ' + b.url);
console.log('Checks:');
for (const c of checks) console.log('  ' + c.status + '  ' + c.name + ': ' + c.detail);
const failed = checks.filter(c => !c.ok && c.hard);
console.log(failed.length ? 'RESULT: FAIL (' + failed.length + ' hard check' + (failed.length > 1 ? 's' : '') + ')' : 'RESULT: PASS');
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ url, level: LEVEL_ARG || null, method: METHOD, results, checks }, null, 2));
process.exit(failed.length ? 1 : 0);
