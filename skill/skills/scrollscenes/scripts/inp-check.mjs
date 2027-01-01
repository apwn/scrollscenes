#!/usr/bin/env node
// inp-check.mjs - does the page answer quickly while it scrolls? A lab stand-in for INP (Step 8).
//
// Usage:
//   node inp-check.mjs <url, index.html or folder> [--cta "<button text>"] [options]
// Options:
//   --cta "<text>"       the main action. It is pressed at the top, half-way and at the end. Several labels: "A,B"
//   --control "<css>"    one more control to press, for example the button of the signature move
//   --cpu <n>            slow the phone's processor down n times (default 4, about a mid-range phone; 1 = off)
//   --json <file>        also write the full result as JSON
//
// On a phone (390x844) and a desktop (1440x900) it scrolls the whole page with real scroll input, presses
// the main action and up to 5 other controls, and records the Event Timing and Long Tasks entries.
//   FAIL  the slowest interaction took more than 200 ms, the "good" limit for INP
//   WARN  a long task over 150 ms, or more than 5 long tasks (over 50 ms), after the page has loaded
// Work during loading is listed but not judged: weight-check and Lighthouse look at that.
// A slow result is measured twice and the better one counts, because noise only adds time. If the machine
// itself is busy, a slow interaction is a WARN (measure again later), unless the page's own click handler
// took more than 200 ms.
// Nothing leaves the page: links do not open, and forms and other requests that send data are answered empty.
// Real INP comes from real visitors (Search Console, CrUX). This catches the causes before they arrive.
// Takes 20 to 60 seconds, longer on a busy machine. Exit code 0 = no FAIL, 1 = FAIL, 2 = error.
import { DESKTOP, MOBILE, Report, hostLoad, labels, launch, parse, toUrl, visit, writeJson } from './lib/common.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--cta', '--control', '--cpu', '--json'], min: 1 });
const url = await toUrl(pos[0]), CPU = +(opts.cpu ?? 4), LIMIT = 200, TASK = 150, TASKS = 5, STUCK = 'the scroll gesture hung, so the page was scrolled by script';
if (!(CPU >= 1)) { console.error('ERROR: --cpu needs a number of 1 or more'); process.exit(2); }

// ---------- code that runs in the page ----------
const observe = () => {
  const s = (window.__inp = { events: [], tasks: [], supported: [] });
  const watch = (type, extra, take) => { try { new PerformanceObserver(l => l.getEntries().forEach(take)).observe({ type, buffered: true, ...extra }); if (PerformanceObserver.supportedEntryTypes.includes(type)) s.supported.push(type); } catch {} };
  watch('event', { durationThreshold: 16 }, e => s.events.push({ name: e.name, id: e.interactionId || 0, start: e.startTime, duration: e.duration, wait: e.processingStart - e.startTime, work: e.processingEnd - e.processingStart }));
  watch('longtask', {}, e => s.tasks.push({ start: e.startTime, duration: e.duration }));
};
/** Marks what to press: the main action, the given control, then the other controls in page order. */
const choose = ([cta, control]) => {
  const flat = x => (x || '').replace(/\s+/g, ' ').trim(), name = e => flat(e.innerText || e.value || e.getAttribute('aria-label') || e.name || e.id).slice(0, 40) || e.tagName.toLowerCase();
  const seen = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 4 && !e.disabled && !e.closest('[inert], [aria-hidden=true]');
  const out = [], add = (e, kind) => { const n = out.length; e.setAttribute('data-ss-inp', n); out.push({ n, kind, name: name(e), type: e.matches('input:not([type=submit], [type=button], [type=checkbox], [type=radio], [type=range]), textarea') ? 'type' : 'press' }); };
  const main = cta.length ? [...document.querySelectorAll('a, button, [role=button], input[type=submit]')].filter(e => cta.some(c => (flat(e.innerText || e.value) + ' ' + flat(e.getAttribute('aria-label'))).toLowerCase().includes(c.toLowerCase()))) : [];
  main.filter(seen).slice(0, 4).forEach(e => add(e, 'cta'));
  if (control) [...document.querySelectorAll(control)].slice(0, 1).forEach(e => add(e, 'control'));
  const same = new Set();
  for (const e of document.querySelectorAll('button, summary, [role=button], [role=tab], [role=switch], input, textarea, select')) {
    if (same.size >= 5) break;
    const key = e.tagName + e.type + e.className; // one of each kind: ten FAQ rows are one test
    if (e.hasAttribute('data-ss-inp') || main.includes(e) || e.type === 'hidden' || !seen(e) || same.has(key)) continue;
    same.add(key); add(e, 'other');
  }
  return { list: out, ctaFound: main.length };
};
const visibleCta = () => [...document.querySelectorAll('[data-ss-inp]')].find(e => { const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, hit = b.width && x > 0 && x < innerWidth && y > 0 && y < innerHeight && document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)); })?.getAttribute('data-ss-inp') ?? null;

async function measure(browser, label, device, cpu) {
  const ctx = await browser.newContext(device), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), touch = !!device.hasTouch, notes = [];
  await page.addInitScript(observe);
  page.on('dialog', d => d.dismiss().catch(() => {}));
  ctx.on('page', p => p !== page && p.close().catch(() => {}));
  await visit(page, url);
  // From here on the page stays where it is, and nothing is sent. 204 means "no new page".
  await ctx.route('**/*', r => { const q = r.request(); return q.isNavigationRequest() || q.method() !== 'GET' ? r.fulfill({ status: 204 }) : r.continue(); });
  if (cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  const now = () => page.evaluate(() => performance.now()), loaded = await now(), windows = [];
  const { list, ctaFound } = await page.evaluate(choose, [labels(opts.cta), opts.control || '']), size = page.viewportSize();
  const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const scroll = async distance => {
    if (Math.abs(distance) < 2) return;
    // A real gesture, so scroll listeners, sticky scenes and the compositor work as they do for a visitor.
    const speed = Math.round(Math.max(1800, Math.abs(distance) / 5)), sent = cdp.send('Input.synthesizeScrollGesture', { x: size.width / 2, y: size.height / 2, yDistance: -distance, speed, gestureSourceType: touch ? 'touch' : 'mouse', preventFling: true }).then(() => true, () => false);
    // Chrome sometimes never answers a gesture. Then scroll in steps, so the check always ends.
    if (await Promise.race([sent, page.waitForTimeout(6000 + Math.abs(distance) / speed * 3000).then(() => false)])) return;
    if (!notes.includes(STUCK)) notes.push(STUCK);
    await page.evaluate(async d => { const steps = Math.ceil(Math.abs(d) / 120); for (let i = 0; i < steps; i++) { scrollBy({ top: d / steps, behavior: 'instant' }); await new Promise(r => setTimeout(r, 16)); } }, distance);
  };
  const act = async (n, where) => {
    const it = list[n], el = page.locator(`[data-ss-inp="${n}"]`), start = await now();
    try {
      if (it.type === 'type') { await (touch ? el.tap({ timeout: 2500 }) : el.click({ timeout: 2500 })); await page.keyboard.type('a'); }
      else await (touch ? el.tap({ timeout: 2500 }) : el.click({ timeout: 2500 }));
    } catch { return notes.push(`could not press "${it.name}"`); }
    await page.waitForTimeout(350);
    windows.push({ name: it.name, where, start, end: await now() });
  };
  const pressCta = async where => { const n = await page.evaluate(visibleCta); if (n !== null && list[n].kind === 'cta') await act(+n, where); };

  await pressCta('at the top');
  const from = await now();
  await scroll(height / 2); await pressCta('half-way');
  await scroll(height); await pressCta('at the end');
  const scrolled = await now();
  await scroll(-height * 2);
  for (const it of list) if (it.kind !== 'cta') await act(it.n, '');
  await page.waitForTimeout(400);

  const { events, tasks, supported } = await page.evaluate(() => window.__inp);
  await ctx.close();
  const pressed = windows.map(w => {
    // One press is several events (pointerdown, pointerup, click). The slowest one is its latency, as in INP.
    const own = events.filter(e => e.id && e.start >= w.start && e.start <= w.end), top = own.sort((a, b) => b.duration - a.duration)[0];
    return { name: w.name, where: w.where, ms: top ? Math.round(top.duration) : 0, event: top?.name || '', waitMs: Math.round(top?.wait || 0), workMs: Math.round(Math.max(0, ...own.map(e => e.work))) };
  }).sort((a, b) => b.ms - a.ms);
  const after = tasks.filter(t => t.start >= loaded), before = tasks.filter(t => t.start < loaded), sum = a => Math.round(a.reduce((n, t) => n + t.duration - 50, 0));
  return { label, cpu, supported, interactions: pressed, maxInteraction: pressed[0]?.ms ?? null, longTasks: after.length, longestTask: Math.round(Math.max(0, ...after.map(t => t.duration))), blocking: sum(after), whileScrolling: after.filter(t => t.start >= from && t.start <= scrolled).length, loading: { longTasks: before.length, blocking: sum(before) }, ctaFound, notes };
}

const slow = m => (m.maxInteraction ?? 0) > LIMIT || m.longestTask > TASK || m.longTasks > TASKS;
const browser = await launch(), r = new Report('INP check: ' + url), results = [];
try {
  for (const [label, device, cpu] of [['phone', MOBILE, CPU], ['desktop', DESKTOP, 1]]) {
    let best;
    for (let i = 1; i <= 2; i++) {
      const m = await measure(browser, label, device, cpu);
      if (!best || [m.maxInteraction - best.maxInteraction, m.blocking - best.blocking].find(Boolean) < 0) best = m;
      best.runs = i;
      // On a busy machine only a slow interaction is worth another try: long tasks will not get better.
      if (!slow(m) || (hostLoad().busy && (m.maxInteraction ?? 0) <= LIMIT)) break;
    }
    results.push(best);
  }
} catch (e) { console.error('ERROR: ' + e.message); await browser.close(); process.exit(2); }
await browser.close();

const load = hostLoad(), busy = load.busy ? `. Busy machine (${load.text}), so not reliable. Measure again later` : '';
for (const m of results) {
  const how = m.label + (m.cpu > 1 ? `, processor ${m.cpu}x slower` : ''), top = m.interactions[0];
  const say = top ? `${top.ms ? top.ms + ' ms' : 'under 16 ms'} on "${top.name}"${top.where ? ' ' + top.where : ''}${top.ms ? ` (${top.event}: ${top.waitMs} ms wait, ${top.workMs} ms work)` : ''}, ${m.interactions.length} pressed` : '';
  if (!m.supported.includes('event')) r.add(`slowest interaction <= ${LIMIT} ms (${how})`, 'NOTE', 'this browser has no Event Timing');
  else if (!top) r.add(`slowest interaction <= ${LIMIT} ms (${how})`, 'WARN', 'nothing on the page could be pressed. Pass --cta or --control');
  else r.add(`slowest interaction <= ${LIMIT} ms (${how})`, top.ms <= LIMIT ? 'PASS' : load.busy && top.workMs <= LIMIT ? 'WARN' : 'FAIL', say + (top.ms > LIMIT && top.workMs <= LIMIT ? busy : ''));
  const bad = m.longestTask > TASK || m.longTasks > TASKS;
  r.add(`few long tasks after loading (${how})`, bad ? (load.busy ? 'NOTE' : 'WARN') : 'PASS', `${m.longTasks} over 50 ms, ${m.whileScrolling} while scrolling, longest ${m.longestTask} ms, ${m.blocking} ms blocked (limits: ${TASKS} tasks, ${TASK} ms). While loading: ${m.loading.longTasks}, ${m.loading.blocking} ms blocked` + (bad ? busy : ''));
  if (opts.cta && !m.ctaFound) r.add(`main action found (${m.label})`, 'WARN', `no link or button contains "${opts.cta}"`);
  if (m.notes.length) r.add(`the script ran as planned (${m.label})`, 'NOTE', [...new Set(m.notes)].slice(0, 4).join('; '));
}
r.print();
if (opts.json) writeJson(opts.json, { url, limits: { interaction: LIMIT, longTask: TASK, longTasks: TASKS }, load, results, checks: r.checks });
process.exit(r.exitCode);
