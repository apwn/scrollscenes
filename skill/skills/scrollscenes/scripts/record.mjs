#!/usr/bin/env node
// record.mjs - scroll videos of a page for X, on desktop and phone (Step 9).
//
// Usage:
//   node record.mjs <url or built folder> --out <dir> [options]
// Options:
//   --before <url or folder>  also record the old page and write before-after-desktop/mobile.mp4
//   --seconds <n>     length of each clip, 5 to 60 (default 18)
//   --hold <y%,y%>    places to rest for a moment, for example 45%,80% (the screenshot moment)
//   --hold-mobile <y%,y%>  other places for the phone clip, when the page is arranged differently there
//   --only <desktop|mobile>
//   --slow <1-8>      film this many times slower and speed the clip up again. Chosen for you:
//                     a slow machine then still gives a smooth clip, it only takes longer
//
// Writes scroll-desktop.mp4 (1440x900), scroll-mobile.mp4 (780x1688) and contact-sheet.jpg.
// Clips are silent H.264 at 30 fps. Watch each one before you share it. The script warns when
// motion may stutter.
// Needs ffmpeg: $FFMPEG_PATH, ffmpeg on PATH, or `npm i -D ffmpeg-static` in the project.
// Exit code 0 = written, 2 = error.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { DESKTOP, MOBILE, fatal, findFfmpeg, hostLoad, launch, parse, scrollThrough, visit } from './lib/common.mjs';
import { serve } from './lib/serve.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--out', '--before', '--seconds', '--hold', '--hold-mobile', '--only', '--slow'], min: 1 });
const ff = findFfmpeg() || fatal('ffmpeg not found. Set FFMPEG_PATH, or run: npm i -D ffmpeg-static');
const out = path.resolve(opts.out || 'scrollscenes/recordings'), secs = Math.min(60, Math.max(5, +(opts.seconds || 18)));
const spots = s => (s || '').split(',').filter(Boolean).map(x => parseFloat(x) / 100).filter(x => x > 0 && x < 1).sort((a, b) => a - b);
fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-record-'));
const ffmpeg = args => { const p = spawnSync(ff, ['-v', 'error', '-y', ...args], { encoding: 'utf8' }); if (p.status) throw new Error('ffmpeg: ' + p.stderr.trim().split('\n').pop()); };
const H264 = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an'];
const open = [];
const target = async s => { if (/^https?:/i.test(s)) return s; if (!fs.existsSync(s)) fatal('not found: ' + s); const v = await serve(fs.statSync(s).isDirectory() ? s : path.dirname(s)); open.push(v); return v.url + (fs.statSync(s).isDirectory() ? '' : path.basename(s)); };

/** Runs the page's own clocks `n` times slower, so slow filming still shows motion at normal speed. */
const slowClock = n => {
  if (n === 1) return;
  const now = performance.now.bind(performance), date = Date.now, start = date(), raf = window.requestAnimationFrame.bind(window), later = window.setTimeout.bind(window), every = window.setInterval.bind(window);
  window.__realNow = now;
  performance.now = () => now() / n; Date.now = () => start + (date() - start) / n;
  window.requestAnimationFrame = f => raf(() => f(now() / n));
  window.setTimeout = (f, ms = 0, ...a) => later(f, ms * n, ...a); window.setInterval = (f, ms = 0, ...a) => every(f, ms * n, ...a);
  const calm = () => document.querySelectorAll('video,audio').forEach(v => { if (v.playbackRate === 1) v.playbackRate = Math.max(0.0625, 1 / n); });
  every(calm, 200);
};

/** Frames per second this machine manages while the page scrolls. */
async function speed(page, cdp, w, h) {
  let n = 0; const on = e => { n++; cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); };
  cdp.on('Page.screencastFrame', on); await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: w, maxHeight: h });
  await page.evaluate(() => new Promise(done => { const t0 = performance.now(), max = document.documentElement.scrollHeight - innerHeight, f = () => { const p = (performance.now() - t0) / 2500; scrollTo({ top: p * max, behavior: 'instant' }); p < 1 ? requestAnimationFrame(f) : done(); }; f(); }));
  await cdp.send('Page.stopScreencast'); cdp.off('Page.screencastFrame', on); return n / 2.5;
}

async function clip(browser, url, name, device, wanted = 0) {
  const dir = path.join(tmp, name + (wanted || '')), holds = spots(name.endsWith('mobile') ? opts['hold-mobile'] || opts.hold : opts.hold); fs.mkdirSync(dir);
  const ctx = await browser.newContext(device), page = await ctx.newPage();
  await visit(page, url, 500); await scrollThrough(page, 60); // loads lazy media before filming
  const scale = device.deviceScaleFactor || 1, w = device.viewport.width * scale, h = device.viewport.height * scale;
  const cdp = await ctx.newCDPSession(page), frames = [];
  const scrolls = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight) > 40;
  const slow = wanted || +opts.slow || (scrolls ? Math.min(4, Math.max(1, Math.ceil(24 / Math.max(1, await speed(page, cdp, w, h))))) : 1);
  await page.addInitScript(slowClock, slow);
  await page.reload({ waitUntil: 'load' }); await page.evaluate(() => { scrollTo(0, 0); return document.fonts.ready; });
  await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / slow }); await page.waitForTimeout(300 * slow);
  cdp.on('Page.screencastFrame', e => { const f = path.join(dir, frames.length + '.jpg'); fs.writeFileSync(f, Buffer.from(e.data, 'base64')); frames.push({ f, t: e.metadata.timestamp }); cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: w, maxHeight: h });
  const span = await page.evaluate(({ ms, holds }) => new Promise(done => {
    const real = () => (performance.timeOrigin + (window.__realNow || performance.now.bind(performance))()) / 1000; let began;
    const max = document.documentElement.scrollHeight - innerHeight, rest = 900, head = 1200, tail = 1500;
    // Rest at the top, at each hold and at the end. Between rests, move with a soft start and stop.
    const stops = [0, ...holds, 1], move = Math.max(1000, ms - head - tail - rest * holds.length), plan = []; let t = head;
    for (let i = 1; i < stops.length; i++) { const d = move * (stops[i] - stops[i - 1]); plan.push([t, d, stops[i - 1], stops[i]]); t += d + (i < stops.length - 1 ? rest : 0); }
    const soft = x => { const k = 0.12; return x < k ? (x * x) / (2 * k * (1 - k)) : x > 1 - k ? 1 - ((1 - x) ** 2) / (2 * k * (1 - k)) : (x - k / 2) / (1 - k); };
    let t0; const dot = document.body.appendChild(document.createElement('i')); dot.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;pointer-events:none';
    const tick = now => {
      began ??= real();
      t0 ??= now; const e = now - t0; let p = 0; for (const [s, d, a, b] of plan) if (e >= s) p = a + (b - a) * soft(Math.min(1, (e - s) / d));
      scrollTo({ top: p * max, behavior: 'instant' }); dot.style.transform = `translateX(${Math.round(e / 16) % 2}px)`; // keeps frames coming while nothing moves
      e < ms ? requestAnimationFrame(tick) : (dot.remove(), done([began, real()]));
    };
    requestAnimationFrame(tick);
  }), { ms: secs * 1000, holds });
  await cdp.send('Page.stopScreencast'); await ctx.close();
  // Keep only what was filmed during the scroll. The last frame before it is the opening picture.
  const lead = frames.filter(x => x.t <= span[0]).at(-1), body = frames.filter(x => x.t > span[0] && x.t <= span[1] + 0.2);
  frames.length = 0; if (lead) frames.push({ ...lead, t: span[0] }); frames.push(...body);
  if (!frames.length) throw new Error('no frames captured for ' + name);
  const first = frames[0].t; frames.forEach(x => { x.t = first + (x.t - first) / slow; });
  // The machine got busier than the first measurement said: film once more, slower.
  if (scrolls && !wanted && !opts.slow && frames.length / secs < 16) { console.log(`  ${name}: only ${(frames.length / secs).toFixed(0)} frames per second, filming again more slowly`); return clip(browser, url, name, device, Math.min(8, slow * 3)); }
  const end = frames[0].t + secs;
  const list = frames.map((x, i) => `file '${x.f}'\nduration ${Math.max(0.001, (frames[i + 1]?.t ?? Math.max(end, x.t + 0.03)) - x.t).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1).f}'\n`;
  fs.writeFileSync(path.join(dir, 'list.txt'), list);
  const file = path.join(name.startsWith('before') ? tmp : out, name.replace(/^after-/, 'scroll-') + '.mp4');
  ffmpeg(['-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-vf', `fps=30,scale=${w}:${h}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2,setsar=1`, '-t', String(secs), ...H264, file]);
  const fps = frames.length / secs;
  console.log(`  ${path.basename(file).padEnd(22)} ${frames.length} frames, ${fps.toFixed(0)} per second${slow > 1 ? `, filmed ${slow}x slower` : ''}${!scrolls ? '  NOTE: the page does not scroll' : fps < 16 ? '  WARN: may stutter, record again when the machine is idle' : ''}`);
  return file;
}

let code = 0;
const browser = await launch();
try {
  const url = await target(pos[0]), old = opts.before ? await target(opts.before) : null;
  if (hostLoad().busy) console.log('NOTE: ' + hostLoad().text);
  const kinds = [['desktop', DESKTOP], ['mobile', MOBILE]].filter(k => !opts.only || k[0] === opts.only), made = {};
  // One clip at a time: parallel recording drops frames.
  for (const [k, device] of kinds) {
    made[k] = await clip(browser, url, 'after-' + k, device);
    if (old) {
      const b = await clip(browser, old, 'before-' + k, device), height = k === 'mobile' ? 1280 : 720;
      ffmpeg(['-i', b, '-i', made[k], '-filter_complex', `[0:v]scale=-2:${height},pad=iw+16:ih:0:0:white[a];[1:v]scale=-2:${height}[b];[a][b]hstack=inputs=2,scale=trunc(iw/2)*2:trunc(ih/2)*2`, ...H264, path.join(out, `before-after-${k}.mp4`)]);
      console.log(`  before-after-${k}.mp4     before on the left, after on the right`);
    }
  }
  const strips = [];
  for (const [k] of kinds) { const s = path.join(tmp, k + '.jpg'); ffmpeg(['-i', made[k], '-vf', `fps=6/${secs},scale=-2:${k === 'mobile' ? 560 : 300},tile=6x1:padding=8:color=white`, '-frames:v', '1', s]); strips.push(s); }
  const sheetFile = path.join(out, 'contact-sheet.jpg');
  if (strips.length === 2) ffmpeg(['-i', strips[0], '-i', strips[1], '-filter_complex', '[0:v]scale=2400:-2[a];[1:v]scale=-2:560,pad=2400:560:(ow-iw)/2:0:white[b];[a][b]vstack=inputs=2', '-frames:v', '1', '-q:v', '4', sheetFile]);
  else fs.copyFileSync(strips[0], sheetFile);
  console.log('Wrote ' + (path.relative(process.cwd(), out) || '.'));
} catch (e) { console.error('ERROR: ' + e.message); code = 2; }
await browser.close(); open.forEach(s => s.close()); fs.rmSync(tmp, { recursive: true, force: true });
process.exit(code);
