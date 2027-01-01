// Checks for faults that a screenshot hides: hidden content, false success messages, stacked bars,
// a hero in vh, unnamed canvases, and what the first screen shows. Used by visual-qa.mjs. Not a command.

// ---------- functions that run in the page ----------

/** What the first screen shows: headline, line below it, main action, focal point of the visual. */
export const firstScreen = ({ cta, focal }) => {
  const clean = s => (s || '').replace(/\s+/g, ' ').trim();
  const shown = e => { if (!e.checkVisibility()) return false; let o = 1; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.visibility === 'hidden') return false; o *= +s.opacity; } return o >= 0.6; };
  const share = b => { const w = Math.min(b.right, innerWidth) - Math.max(b.left, 0), h = Math.min(b.bottom, innerHeight) - Math.max(b.top, 0); return b.width && b.height && w > 0 && h > 0 ? (w * h) / (b.width * b.height) : 0; };
  const box = e => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return b.width ? b : e.getBoundingClientRect(); };
  const say = (e, need, b) => { const s = share(b); return shown(e) && s >= need ? '' : !shown(e) ? 'not visible' : b.top >= innerHeight - 4 ? `${Math.max(0, Math.round(b.top - innerHeight))}px below the fold` : `only ${Math.round(s * 100)}% on screen`; };
  const out = {};
  const h1 = [...document.querySelectorAll('h1')].find(e => e.getBoundingClientRect().height > 4);
  out.headline = h1 ? say(h1, 0.95, box(h1)) : 'no h1';
  const after = h1 ? [...document.querySelectorAll('p')].filter(p => (h1.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING) && !p.closest('[aria-hidden=true], footer') && clean(p.textContent).length >= 20 && p.getBoundingClientRect().height > 6) : [];
  const lede = document.querySelector('[data-lede]') || after[0];
  out.lede = lede ? say(lede, 0.95, box(lede)) : 'no paragraph after the h1'; out.ledeText = lede ? clean(lede.textContent).slice(0, 50) : '';
  if (cta.length) {
    const all = [...document.querySelectorAll('a, button, [role=button], input[type=submit]')].filter(e => cta.some(c => clean((e.innerText || e.value || '') + ' ' + (e.getAttribute('aria-label') || '')).toLowerCase().includes(c.toLowerCase())));
    const ok = all.some(e => { const b = e.getBoundingClientRect(); if (!shown(e) || share(b) < 0.95) return false; const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!hit && (hit === e || e.contains(hit)); });
    out.action = ok ? '' : all.length ? 'not on the first screen, or covered' : `no link or button contains "${cta.join('" or "')}"`;
  }
  const marked = document.querySelector(focal || '[data-focal]'); out.marked = !!marked;
  if (marked) { const b = marked.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; out.focal = !shown(marked) ? 'not visible' : share(b) >= 0.6 && x > 0 && x < innerWidth && y > 0 && y < innerHeight ? '' : say(marked, 0.6, b) || 'its center is off screen'; }
  else if (focal) out.focal = 'nothing matches ' + focal;
  else {
    // Nobody marked it, so guess: the largest picture near the headline that is not a full-screen background.
    const big = [...document.querySelectorAll('img, video, canvas, svg, picture')].filter(e => !e.parentElement.closest('svg, picture') && shown(e)).map(e => ({ e, b: e.getBoundingClientRect() })).filter(x => x.b.width * x.b.height > innerWidth * innerHeight * 0.04 && x.b.top < innerHeight * 1.2 && x.b.bottom > 0);
    const rest = big.filter(x => x.b.width < innerWidth * 0.95 || x.b.height < innerHeight * 0.8).sort((a, b) => b.b.width * b.b.height - a.b.width * a.b.height), top = rest[0];
    out.focal = !top || big.length > rest.length ? '' : share(top.b) >= 0.5 ? '' : `the largest picture (${top.e.tagName.toLowerCase()}) is ${say(top.e, 0.5, top.b)}`;
    out.guess = big.length ? '' : 'no picture on the first screen';
  }
  return out;
};

/** Marks every piece of content, then samples it while the page scrolls. Hidden = never seen at any position. */
export const watchContent = () => {
  const skip = 'script, style, noscript, template, option, select, input, textarea, nav, dialog, menu, [hidden], [inert], [popover], [aria-hidden=true], [role=menu], [role=dialog], [role=status], [role=alert], [role=tooltip], [role=listbox], [aria-live], details:not([open]) > :not(summary)';
  const list = new Map(), links = [...document.querySelectorAll('a, button')].slice(0, 3), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) { const e = n.parentElement, t = n.textContent.replace(/\s+/g, ' ').trim(); if (t.length < 2 || !e || e.closest(skip) || (e.closest('svg') && e.closest('defs, symbol, title, desc')) || links.some(l => l.contains(e) && /^#/.test(l.getAttribute('href') || ''))) continue; if (!list.has(e)) list.set(e, t.slice(0, 50)); }
  for (const e of document.querySelectorAll('img, video, canvas, svg')) { const b = e.getBoundingClientRect(); if (b.width * b.height > 6400 && !e.closest(skip) && !e.parentElement.closest('svg')) list.set(e, `${e.tagName.toLowerCase()} ${(e.getAttribute('alt') || (e.currentSrc || e.src || '').split('/').pop() || '').slice(0, 40)}`.trim()); }
  window.__content = [...list].map(([e, t]) => ({ e, t, seen: false, box: false }));
  return window.__content.length;
};
export const sampleContent = () => {
  for (const c of window.__content) {
    if (c.seen) continue; const b = c.e.getBoundingClientRect(); if (b.width < 3 || b.height < 3) continue; // display: none, or only for screen readers
    let o = 1, tiny = false; for (let p = c.e; p; p = p.parentElement) { const s = getComputedStyle(p); o *= +s.opacity; if (p !== document.body && p !== document.documentElement && (s.overflow !== 'visible' || s.clipPath !== 'none' || s.clip !== 'auto') && (p.clientWidth < 3 || p.clientHeight < 3) && s.display !== 'inline') tiny = true; }
    if (tiny) continue; c.box = true;
    if (o >= 0.1 && getComputedStyle(c.e).visibility === 'visible') c.seen = true;
  }
  return window.__content.filter(c => c.box && !c.seen).map(c => c.t);
};
/** Splits what was never seen. The other state of something (old line, new line in the same place) is not missing copy. */
export const sortHidden = () => {
  const off = e => { const s = getComputedStyle(e); return +s.opacity < 0.1 || s.visibility !== 'visible'; }, words = e => (e.innerText || '').trim().length > 1 && !e.closest('[aria-hidden=true]');
  const other = e => { let root = e; for (let p = e; p && p !== document.body; p = p.parentElement) if (off(p)) root = p; const a = root.getBoundingClientRect(); return [...root.parentElement.children].some(s => { if (s === root || off(s) || !words(s)) return false; const b = s.getBoundingClientRect(), w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 0 && h > 0 && w * h > 0.5 * Math.min(a.width * a.height, b.width * b.height); }); };
  const left = window.__content.filter(c => c.box && !c.seen); return { hidden: left.filter(c => !other(c.e)).map(c => c.t), states: left.filter(c => other(c.e)).length };
};

/** Sticky bars that sit on the same line at the same time, so one covers the other. */
export const stickyStacks = () => {
  const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : '');
  const scroller = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowY)) return p; return null; };
  const list = [...document.querySelectorAll('body *')].map(e => ({ e, s: getComputedStyle(e) })).filter(({ e, s }) => s.position === 'sticky' && s.top !== 'auto' && e.checkVisibility() && s.visibility !== 'hidden' && !scroller(e)).map(({ e, s }) => {
    const b = e.getBoundingClientRect(), p = e.parentElement.getBoundingClientRect(), top = parseFloat(s.top);
    return { e, top, b, from: b.top + scrollY - top, to: p.bottom + scrollY - b.height - top, bar: b.height < innerHeight * 0.5 };
  }).filter(x => x.b.width && x.b.height && x.to - x.from > 20);
  const out = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const A = list[i], B = list[j]; if (A.e.contains(B.e) || B.e.contains(A.e) || Math.abs(A.top - B.top) > 2) continue;
    if (Math.min(A.to, B.to) - Math.max(A.from, B.from) < 20) continue; // never stuck together
    if (Math.min(A.b.right, B.b.right) - Math.max(A.b.left, B.b.left) < 0.2 * Math.min(A.b.width, B.b.width)) continue; // side by side
    const deck = A.e.parentElement === B.e.parentElement && A.e.tagName === B.e.tagName && A.e.classList[0] === B.e.classList[0];
    if (A.bar !== B.bar) continue; // a header over a pinned scene is normal; covered text is another check
    out.push({ pair: `${name(A.e)} and ${name(B.e)} at top ${A.top}px`, status: A.bar && !deck ? 'FAIL' : A.bar ? 'WARN' : 'NOTE' });
  }
  return out;
};

/** Heights in plain vh on the hero. On phones 100vh is taller than what the visitor sees. Run it at phone width. */
export const heroInVh = () => {
  const h1 = document.querySelector('h1'); if (!h1) return [];
  const chain = []; for (let p = h1; p && !/^(BODY|HTML|MAIN)$/.test(p.tagName); p = p.parentElement) { chain.push(p); if (/^(SECTION|HEADER)$/.test(p.tagName) || /hero/i.test(p.className)) { chain.push(...p.children); break; } }
  const plain = v => { const m = /(?:^|[^\w.])([\d.]+)vh\b/.exec(' ' + v); return m && +m[1] >= 50; }, found = [], fine = new Set();
  const name = e => e.tagName.toLowerCase() + (e.classList[0] ? '.' + e.classList[0] : ''), els = [...new Set(chain)];
  const look = (style, e, where) => { for (const k of ['height', 'min-height']) { const v = style.getPropertyValue(k); if (/\d[sdl]vh\b/.test(v)) fine.add(e); else if (plain(v)) found.push({ e, text: `${where} has ${k}: ${v}` }); } };
  const read = rules => { for (const r of rules) {
    if (r instanceof CSSMediaRule && !matchMedia(r.conditionText).matches) continue;
    if (r instanceof CSSSupportsRule && !CSS.supports(r.conditionText)) continue;
    if (r.selectorText) for (const e of els) { try { if (e.matches(r.selectorText)) look(r.style, e, r.selectorText.slice(0, 40)); } catch {} }
    if (r.cssRules?.length) read(r.cssRules); else if (r.styleSheet) try { read(r.styleSheet.cssRules); } catch {}
  } };
  for (const s of document.styleSheets) try { if (!s.media.mediaText || matchMedia(s.media.mediaText).matches) read(s.cssRules); } catch {}
  els.forEach(e => look(e.style, e, name(e) + ' (style attribute)'));
  return [...new Set(found.filter(f => !fine.has(f.e)).map(f => f.text))];
};

/**
 * content-visibility: auto on something that a clip-path uncovers. Chrome does not paint what is clipped away, so the
 * reveal opens on an empty layer. Run it at several scroll positions: scripts write the clip only while they need it.
 */
export const unpaintedReveals = () => {
  const auto = [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).contentVisibility === 'auto'); if (!auto.length) return [];
  const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : ''), seen = (window.__clips ??= new Map());
  const animated = new Set(document.getAnimations().filter(a => a.effect?.getKeyframes?.().some(k => k.clipPath)).map(a => a.effect.target)), out = [];
  for (const e of auto) for (let p = e; p && p !== document.body; p = p.parentElement) {
    const s = getComputedStyle(p), list = seen.get(p) || seen.set(p, new Set()).get(p); list.add(s.clipPath);
    const moves = list.size > 1 || animated.has(p) || /clip-path/.test(s.transitionProperty), clipped = [...list].some(c => c !== 'none');
    if (moves || clipped) { out.push({ status: moves ? 'FAIL' : 'WARN', text: p === e ? `${name(e)} is clipped itself` : `${name(e)} inside the clipped ${name(p)}` }); break; }
  }
  return out;
};

/** Copy in a pinned scene that visibility: hidden takes away from screen readers while another layer shows. */
export const hushedLayers = () => {
  const off = e => getComputedStyle(e).visibility === 'hidden', name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : '');
  const stages = [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'sticky' && e.getBoundingClientRect().height > innerHeight * 0.6);
  return [...new Set(stages.flatMap(s => [s, ...s.querySelectorAll('*')]).filter(e => off(e) && !off(e.parentElement) && e.textContent.trim().length > 20 && !e.closest('[inert], [aria-hidden=true], [hidden], dialog, nav, [role=dialog], [role=menu]')).map(name))];
};

/** Canvases that a screen reader meets without a name. */
export const bareCanvas = () => [...document.querySelectorAll('canvas')].filter(c => c.checkVisibility() && c.getBoundingClientRect().width > 0 && !c.closest('[aria-hidden=true]') && !c.getAttribute('aria-label') && !c.getAttribute('aria-labelledby') && !c.title && !c.textContent.trim()).map(c => 'canvas' + (c.id ? '#' + c.id : c.classList[0] ? '.' + c.classList[0] : ''));

// ---------- checks that drive a page ----------

/** Scrolls down in small steps and samples, so reveals driven by CSS scroll timelines count as seen. */
export async function neverSeen(page) {
  const total = await page.evaluate(watchContent), size = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, vh: innerHeight }));
  const step = Math.max(size.vh * 0.45, size.h / 60); let hidden = await page.evaluate(sampleContent);
  for (let y = 0; y < size.h && hidden.length; y += step) { await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(70); hidden = await page.evaluate(sampleContent); }
  if (hidden.length) { await page.waitForTimeout(900); hidden = await page.evaluate(sampleContent); }
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  return { total, ...(await page.evaluate(sortHidden)) };
}

const SENDS = 'button:not([type=button]):not([type=reset]), input[type=submit]';
const SUCCESS = /\b(thank(s| you)|you['’]re (in|on|all set|subscribed|booked|registered)|success(ful|fully)?|subscribed|submitted|sent|received|confirmed|booked|got it|on the list|check your (inbox|email|mail)|we['’]ll (be in touch|get back|email|write|send|let you)|will (go|be sent|arrive) (to|at)|welcome aboard)\b/i;
const HONEST = /\b(nothing|not|no (data|e-?mail|message)|isn['’]t|wasn['’]t|never|yet)\b.{0,50}\b(sent|saved|stored|connected|submitted|live|leaves?)\b|\bthis (page|form|site) is (only |just )?a (preview|demo|draft|concept|test)\b|\bopen(s|ing)? your (mail|e-?mail)/i;
const TRACK = /(google-analytics|googletagmanager|doubleclick|facebook|plausible|posthog|umami|segment\.|hotjar|clarity\.ms|mixpanel|amplitude|usefathom|simpleanalytics|cloudflareinsights|matomo|sentry)/i;

/** Fills up to three forms with plausible values, blocks the network and compares what the page says with what it did. */
export async function formTruth(open, visit, url) {
  const first = await open(); await visit(first.page, url, 500); const count = Math.min(3, await first.page.locator('form:visible').filter({ has: first.page.locator(SENDS) }).count()); await first.close();
  const one = async i => {
    const { page, close } = await open(), asked = []; let said = '';
    try {
      await visit(page, url, 500); const form = page.locator('form:visible').filter({ has: page.locator(SENDS) }).nth(i);
      if (!(await form.count())) return null;
      page.on('dialog', d => { said += ' ' + d.message(); d.accept().catch(() => {}); });
      const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10); let dates = 0;
      for (const f of await form.locator('input:visible, select:visible, textarea:visible').all()) {
        const k = await f.evaluate(e => ({ tag: e.tagName, type: e.type, min: e.min, max: e.max, off: e.disabled || e.readOnly, name: (e.name + ' ' + e.id + ' ' + (e.getAttribute('autocomplete') || '')).toLowerCase(), value: e.value, options: e.options ? [...e.options].filter(o => o.value && !o.disabled).map(o => o.value) : [] }));
        if (k.off || ['submit', 'button', 'reset', 'image', 'file', 'hidden', 'range', 'color'].includes(k.type)) continue;
        const t = { timeout: 1500 }, ignore = () => {};
        if (k.tag === 'SELECT') { if (!k.value && k.options[0]) await f.selectOption(k.options[0], t).catch(ignore); }
        else if (k.type === 'checkbox' || k.type === 'radio') await f.check({ ...t, force: true }).catch(ignore);
        else if (k.type === 'date') { let v = day(14 + 2 * dates++); if (k.min && v < k.min) v = k.min; if (k.max && v > k.max) v = k.max; await f.fill(v, t).catch(ignore); }
        else await f.fill(k.type === 'email' || /mail/.test(k.name) ? 'qa.visitor@example.com' : k.type === 'tel' ? '+1 555 010 0199' : k.type === 'url' ? 'https://example.com' : k.type === 'number' ? k.min || '2' : k.type === 'time' ? '12:00' : k.type === 'password' ? 'Example-pass-1' : k.tag === 'TEXTAREA' ? 'A short question about the offer.' : 'Alex Example', t).catch(ignore);
      }
      await page.waitForTimeout(200);
      const code = await page.evaluate(() => [...document.scripts].map(s => s.textContent + ' ' + s.src).join('\n')), text = () => page.evaluate(() => document.body.innerText.split('\n').map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean)).catch(() => null);
      const external = await page.evaluate(async () => (await Promise.all([...document.scripts].filter(s => s.src && new URL(s.src).origin === location.origin).map(s => fetch(s.src).then(r => r.text(), () => '')))).join('\n'));
      await page.route('**/*', q => { const r = q.request(); if (!TRACK.test(r.url()) && (r.method() !== 'GET' || r.isNavigationRequest() || /qa(\.|%2e)visitor/i.test(r.url()))) asked.push(r.method() + ' ' + r.url()); return q.abort(); });
      const mails = () => page.locator('a[href^="mailto:"]:visible').count().catch(() => 0), before = await mails(), was = await text(), button = form.locator(SENDS).first();
      await button.click({ timeout: 3000 }).catch(() => button.evaluate(b => b.click(), null, { timeout: 2000 }).catch(() => {}));
      let news = ''; for (let k = 0; k < 8; k++) { await page.waitForTimeout(400); const now = await text(); if (now) news = now.filter(l => !was.includes(l)).join(' / '); if (k > 2 && (asked.length || SUCCESS.test(news))) break; }
      news = (said + ' ' + news).trim();
      const invalid = await form.evaluate(f => !f.noValidate && !f.checkValidity() || !!f.querySelector('[aria-invalid=true]'), null, { timeout: 800 }).catch(() => false), gone = !(await form.isVisible().catch(() => true));
      return { asked, handsOver: (await mails()) > before, news: news.slice(0, 160), success: SUCCESS.test(news.replace(HONEST, '')), honest: HONEST.test(news), invalid, gone, mail: /(location(\.href)?\s*=|window\.open\()\s*[`'"]mailto:/.test(code + external) };
    } finally { await close(); }
  };
  return (await Promise.all(Array.from({ length: count }, (_, i) => one(i)))).filter(Boolean);
}

/** One line for each tried form: [status, detail]. */
export function judgeForm(f) {
  const quote = f.news ? `: "${f.news}"` : '';
  if (f.success && !f.honest && !f.asked.length && !f.mail) return ['FAIL', 'it says it worked, but nothing was sent' + quote + '. Connect it, or say on the page that nothing is sent yet'];
  if (f.asked.length) return f.success && !f.honest ? ['WARN', 'it says it worked although the request was blocked' + quote] : ['PASS', 'sends ' + f.asked[0].slice(0, 80)];
  if (f.honest || f.mail) return ['PASS', f.mail ? 'opens the mail app' : 'says that nothing is sent'];
  if (f.handsOver && !f.success) return ['PASS', 'shows a mail link as the next step'];
  if (f.gone) return ['WARN', 'the form disappears, but nothing was sent' + quote];
  if (f.invalid) return ['NOTE', 'the test values were refused, so try it by hand' + quote];
  return f.news ? ['PASS', 'answers without claiming that something was sent'] : ['WARN', 'filled in and sent, nothing visible happens and nothing is requested'];
}
