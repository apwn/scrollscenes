// What must not ship: AI image labels, leftovers, promises nobody set up, quotes without a take, a brand name as the h1.
// Used by content-check.mjs and seo-copy-check.mjs. Not a command. The judges are plain functions, so they can be tested without a browser.

const flat = s => String(s ?? '').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim(), short = s => (s.length > 80 ? s.slice(0, 77) + '...' : s), count = s => flat(s).split(' ').filter(w => /[\p{L}\d]/u.test(w)).length;
const say = (id, name, status, bad, what, ok = '') => ({ name: `${name} [${id}]`, status: bad.length ? status : 'PASS', detail: bad.length ? `${what} ${bad.slice(0, 4).join('; ')}${bad.length > 4 ? `; and ${bad.length - 4} more` : ''}` : ok });
const unique = a => [...new Set(a)];

// ---------- read a page ----------
/**
 * Runs in the browser on HTML that is parsed but not shown, so text that waits in a closed or hidden element is read too.
 * Examples and mock-ups (data-exhibit, data-mockup) are skipped, and so is code.
 */
export const readShip = html => {
  const doc = new DOMParser().parseFromString(html, 'text/html'), clean = s => (s || '').replace(/\s+/g, ' ').trim(), all = (sel, root = doc) => [...root.querySelectorAll(sel)];
  const ld = all('script[type="application/ld+json" i]').map(s => s.textContent), scripts = all('script:not([type="application/ld+json" i])').map(s => s.textContent), scripted = all('script:not([type="application/ld+json" i])').length > 0;
  all('[data-exhibit], [data-mockup], pre, code, kbd, samp').forEach(e => e.remove());
  const comments = [], walk = doc.createTreeWalker(doc, NodeFilter.SHOW_COMMENT); for (let n; (n = walk.nextNode());) comments.push(clean(n.textContent));

  // ---------- forms, before the scripts go ----------
  const MARK = /\b(TODO|FIXME|TBD)\b/, ABOUT = /\b(form|sign-?up|subscribe|endpoint|provider|newsletter|webhook|inbox|e-?mail)\b/i, notes = [...comments, ...scripts.flatMap(s => s.split('\n'))].filter(l => MARK.test(l) && ABOUT.test(l));
  const forms = all('form').filter(f => !f.matches('[role=search], [method=dialog]') && f.querySelector('input[type=email], input[name*=mail i], input[type=text], input:not([type]), textarea') && !f.querySelector('input[type=search], input[name=q]')).map(f => ({ action: f.getAttribute('action'), other: [...f.attributes].filter(a => /^(data-|hx-)/.test(a.name)).map(a => a.value), marked: notes.length > 0, scripted }));
  const SAYS = '[role=status], [role=alert], [aria-live], [data-success], [class*=success i], [class*=thank i], [id*=success i], [id*=thank i]';
  const success = [...all(SAYS).flatMap(e => [clean(e.textContent), clean(e.getAttribute('data-success'))]), ...scripts.flatMap(s => [...s.matchAll(/(["'`])((?:\\.|(?!\1)[^\\\n]){8,200})\1/g)].map(m => clean(m[2].replace(/\\(.)/g, '$1'))))].filter(Boolean);
  all('script, style, svg, template, noscript').forEach(e => e.remove());

  // ---------- texts ----------
  const BLOCK = 'p, li, ul, ol, dl, div, h1, h2, h3, h4, h5, h6, section, article, figure, blockquote, table, form, header, footer, main, nav, aside', TAG = /(^|[-_\s])(badge|label|caption|credits?|watermark|disclaimer|disclosure|overlay|tag|pill|chip)([-_\s]|$)/i;
  const PICTURE = 'img, picture, video, canvas', pictured = e => !!e.closest('figure')?.querySelector(PICTURE) || [e, e.parentElement].some(p => p && p !== doc.body && [...p.children].some(c => c.matches(PICTURE)));
  const kind = e => (e.closest('h1, h2, h3, h4, h5, h6') ? 'heading' : e.closest('figcaption') ? 'caption' : e.closest('a, button, label, option') ? 'control' : pictured(e) ? 'caption' : [e, e.parentElement].some(p => p && TAG.test(p.getAttribute('class') || '')) || e.closest('small') ? 'badge' : e.closest('footer') ? 'footer' : e.closest('li') ? 'item' : 'text');
  const texts = [], visit = e => {
    const own = clean([...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ')), blocks = e.matches('body') || [...e.children].some(c => c.matches(BLOCK));
    if (own) texts.push({ text: blocks ? own : clean(e.textContent), kind: kind(e) });
    if (own && !blocks) for (const c of all('*', e)) { if (TAG.test(c.getAttribute('class') || '') && clean(c.textContent)) texts.push({ text: clean(c.textContent), kind: 'badge' }); } else for (const c of e.children) visit(c);
  };
  if (doc.body) visit(doc.body);
  const meta = (k, n) => doc.querySelector(`meta[${k}="${n}" i]`)?.content || '', NAMES = ['alt', 'title', 'aria-label', 'placeholder', 'href', 'src', 'action', 'value'];
  const attrs = [...all('body *').flatMap(e => NAMES.filter(n => e.getAttribute(n)).map(n => ({ name: n, tag: e.tagName.toLowerCase(), text: clean(e.getAttribute(n)) }))), { name: 'title', tag: 'head', text: clean(doc.title) }, ...all('meta[content]').map(m => ({ name: m.getAttribute('name') || m.getAttribute('property') || 'meta', tag: 'meta', text: clean(m.content) }))].filter(a => a.text);
  const addresses = [...all('link[rel=canonical], link[rel=alternate]').map(l => ['a ' + l.rel + ' link', l.getAttribute('href')]), ...['og:url', 'og:image', 'twitter:image'].map(n => [n, meta('property', n) || meta('name', n)]), ...ld.map(t => ['JSON-LD', t])].filter(([, v]) => v).map(([where, text]) => ({ where, text }));

  // ---------- the h1 and the brand's own names ----------
  const words = e => clean(e.textContent) || clean(all('img', e).map(i => i.alt).join(' ')), names = [meta('property', 'og:site_name'), meta('name', 'application-name')], BRAND = /^(Organization|Corporation|WebSite|Brand|SoftwareApplication|WebApplication|MobileApplication|Periodical|Hotel|Restaurant|LocalBusiness|Store|NewsMediaOrganization)$/;
  for (const t of ld) try { const dig = (v, d = 0) => { if (Array.isArray(v)) v.forEach(x => dig(x, d)); else if (v && typeof v === 'object' && d < 3) { if ([].concat(v['@type'] || []).some(x => BRAND.test(x)) && typeof v.name === 'string') names.push(v.name); for (const k of ['@graph', 'publisher', 'brand', 'isPartOf']) if (v[k]) dig(v[k], d + 1); } }; dig(JSON.parse(t)); } catch {}
  const logo = all('header a[href], nav a[href]').find(a => /^(\/|\.\/|#|#top|(\.?\/)?index\.html)$/.test(a.getAttribute('href'))); if (logo) names.push(words(logo) || logo.getAttribute('aria-label'));
  const h1 = doc.querySelector('h1');

  // ---------- curated items ----------
  const PRAISE = /testimonial|review|praise|loved|wall-of/i, CHEER = /\b(what (people|readers|customers|clients|they|others) (say|think)|testimonials?|reviews?|loved by|readers? say|in their words)\b/i, SAMPLE = /\b(sample|latest|recent|last|example|this week.s) (issue|edition|letter|episode)\b|\binside (an?|the|this|every|last) [\w' -]{0,20}(issue|edition|letter|episode)\b/i;
  const QUOTED = /^["\u201c\u201e\u00ab].*["\u201d\u201c\u00bb]\W*$/, FIGURE = /^[^\p{L}]*\d[\d.,\s]*(%|x|k|m|bn|million|billion|percent|px|ms|s|h|km|kg)?[^\p{L}]*$/iu;
  const items = all('[data-item], article, li').filter(e => {
    if (e.closest('nav, header, footer, form, aside') || e.querySelector('[data-item], article, li li') || [...(function* () { for (let p = e; p; p = p.parentElement) yield p; })()].some(p => PRAISE.test(`${p.getAttribute('class') || ''} ${p.id}`))) return false;
    const section = e.closest('section'), title = clean(section?.querySelector('h1, h2, h3')?.textContent); if (CHEER.test(title)) return false; if (e.matches('[data-item]')) return true;
    return !!e.querySelector('h2, h3, h4') && (!!e.closest('[data-sample]') || SAMPLE.test(title) || all('a[href]', e).some(a => /^https?:/i.test(a.getAttribute('href'))));
  }).map(e => {
    const c = e.cloneNode(true); c.querySelectorAll('[aria-hidden=true]').forEach(x => x.remove()); const own = re => [...c.querySelectorAll('[class]')].filter(x => re.test(x.getAttribute('class'))), STAT = /(^|[-_\s])(stats?|figures?|metric|kpi)([-_\s]|$)/i, name = clean(c.querySelector('h2, h3, h4')?.textContent) || clean(c.textContent).slice(0, 40); let quote = !!c.querySelector('blockquote, q'), stat = !!c.querySelector('data, meter, [data-stat]') || own(STAT).length > 0;
    c.querySelectorAll('h1, h2, h3, h4, h5, h6, blockquote, q, cite, figure, figcaption, time, button, footer, meter, [data-stat]').forEach(x => x.remove()); [...own(STAT), ...own(/(^|[-_\s])(sources?|src|meta|kicker|eyebrow|byline)([-_\s]|$)/i)].forEach(x => x.remove());
    let take = ''; const read = x => { const own = [...x.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (own) { const t = clean(x.textContent); if (QUOTED.test(t)) quote = true; else if (FIGURE.test(t)) stat ||= !/^\W*\d{1,2}\W*$/.test(t); /* a bare 4 is a place in the list */ else if (!x.matches('a') && !/^(sources?|via|read (more|the)|photo|image)\b/i.test(t)) take += ' ' + t; } else for (const k of x.children) read(k); }; read(c);
    return { name: name.slice(0, 50), quote, stat, take: clean(take) };
  });
  return { texts, comments, scripts, attrs, addresses, h1: h1 ? words(h1) : '', names: names.map(clean).filter(Boolean), forms, success, items };
};

/** Runs in the shown page. Words that only the CSS adds: content: "AI image", or attr(data-label). */
export const pseudoTexts = () => [...document.querySelectorAll('body *')].filter(e => !e.closest('[data-exhibit], [data-mockup], script, style')).flatMap(e => ['::before', '::after'].map(p => {
  const c = getComputedStyle(e, p).content; if (!c || /^(none|normal)$/.test(c)) return null;
  const text = c.replace(/attr\(([\w-]+)[^)]*\)/g, (_, n) => e.getAttribute(n) || '').replace(/["']/g, '').trim();
  return text.length > 3 ? { text, kind: e.querySelector(':scope > img, :scope > picture, :scope > video') || e.closest('figure') ? 'caption' : 'badge' } : null;
}).filter(Boolean));

// ---------- 1. no labels on generated images ----------
const AI = '(?:AI|A\\.I\\.|KI|artificial intelligence)', MADE = '(?:generated|created|made|rendered|produced|generiert\\w*|erstellt\\w*)', NOUN = '(?:images?|photos?|photographs?|pictures?|visuals?|illustrations?|artworks?|render(?:ing)?s?|graphics?|imagery|scenes?|bild(?:er)?|fotos?)', TOOL = `(?:${AI}|Magnific|Midjourney|DALL.?E|Imagen|Stable Diffusion|Firefly)`;
const rx = s => new RegExp(s, 'i');
/** "Illustrative AI image" is a label wherever it stands. */
const ALWAYS = rx(`\\b(?:illustrative|symbolic|representative|simulated)[ ,]+${AI}(?:[- ]${MADE})? ${NOUN}\\b|\\b${AI}(?:[- ]${MADE})? illustrative ${NOUN}\\b`);
/** The whole text is the label. */
const WHOLE = [`^\\W*(?:(?:note|image|photo|picture|credit|visual|caption)s?\\s*[:\u2013-]\\s*)?(?:(?:an?|this|all)\\s+)?(?:(?:illustrative|example|sample)\\s+)?${AI}(?:[- ]?${MADE}|[- ](?:assisted|enhanced))?\\s+${NOUN}\\W*$`, `^\\W*(?:(?:note|image|photo|picture|credit|visual)s?\\s*[:\u2013-]?\\s*(?:is |are |was |were )?)?(?:${AI}[- ]${MADE}|${MADE} (?:by|with|using|mit|von) ${TOOL})\\W*$`].map(rx);
/** Part of a caption under a picture. */
const WITHIN = rx(`\\b${AI}[- ]${MADE}\\b|\\b${AI} ${NOUN}\\b|\\b${MADE} (?:by|with|using|mit|von) ${TOOL}\\b`);
const SENTENCE = rx(`\\b${NOUN}\\b[^.?!]{0,50}\\b(?:is|are|was|were|has been|have been)\\s+(?:\\w+\\s+)?(?:${AI}[- ]${MADE}|${MADE} (?:by|with|using) ${TOOL})\\b`), HERE = /\b(on|across|throughout|in) (this|the|our) (page|site|website|landing page)\b/i;

/** pages: [{ where, texts: [{ text, kind }], attrs }]. Headings, links and plain list items may talk about AI images: that can be the product. */
export function judgeImageLabels(pages) {
  const bad = [], soft = [], alts = [];
  for (const p of pages) {
    const q = t => `"${short(t)}" (${p.where})`;
    for (const { text, kind } of p.texts) {
      const t = flat(text), free = /^(heading|control|item)$/.test(kind);
      if (ALWAYS.test(t) || (!free && WHOLE.some(re => re.test(t))) || (kind === 'caption' && WITHIN.test(t) && count(t) <= 40) || (!free && SENTENCE.test(t) && !/\?\s*$/.test(t) && (HERE.test(t) || /^(caption|badge|footer)$/.test(kind)))) bad.push(q(t));
      else if (kind === 'text' && SENTENCE.test(t) && !/\?\s*$/.test(t)) soft.push(q(t));
    }
    for (const a of p.attrs || []) { const t = flat(a.text), hit = ALWAYS.test(t) || WITHIN.test(t); if (!hit || a.tag === 'meta' || a.tag === 'head') continue; if (a.name === 'title' && /^(img|figure|picture|video)$/.test(a.tag)) bad.push(q(t)); else if (a.name === 'alt') alts.push(q(t)); }
  }
  const out = [say('image-label', 'generated images carry no AI label', 'FAIL', unique(bad), 'Take the label off. An example of a product\'s own output gets data-exhibit:')];
  if (soft.length) out.push(say('image-sentence', 'the copy does not explain how its images were made', 'WARN', unique(soft), 'Cut it, unless it is about the product:'));
  if (alts.length) out.push(say('image-alt', 'alt text describes the picture, not how it was made', 'WARN', unique(alts), 'Say what it shows:'));
  return out;
}

// ---------- 9. leftovers ----------
const LEFT = /\b(TODO|FIXME|TBD)\b|\b[Ll]orem [Ii]psum\b|\bLOREM IPSUM\b|\bdolor sit amet\b|\[(insert|placeholder|your) [^\]]{2,40}\]/, EXAMPLE = /(?<![\w-])(?:[\w-]+\.)*example\.(com|org|net)\b/i, EXAMPLE_URL = /https?:\/\/(?:[\w-]+\.)*example\.(com|org|net)\b/i;
/** "Write it like name@example.com": a form that shows how an address looks. */
const SHOWS = /\b(for example|e\.g\.|such as|like|format)[:,]?\s+[\w.+-]+@example\./i;
/** True for an address that visitors can open. A preview on this machine is not. */
export const isLive = url => { try { const h = new URL(url).hostname; return !/^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1)|\.(local|test|localhost|internal)$/.test(h); } catch { return false; } };
/** files: [{ where, text }], what ships as plain text: llms.txt, robots.txt, sitemap.xml, generated data. */
export function judgeLeftovers(pages, files = [], { live = false } = {}) {
  const shown = [], quiet = [], address = [], mention = [], q = (t, w) => `"${short(flat(t))}" (${w})`, around = (t, re) => { const i = t.search(re); return t.slice(Math.max(0, i - 20), i + 50); };
  for (const p of pages) {
    for (const t of p.texts) { if (LEFT.test(t.text)) shown.push(q(around(t.text, LEFT), p.where)); if (EXAMPLE.test(t.text) && !SHOWS.test(t.text)) mention.push(q(around(t.text, EXAMPLE), p.where)); }
    for (const a of p.attrs || []) { if (LEFT.test(a.text)) shown.push(q(`${a.name}=${around(a.text, LEFT)}`, p.where)); if (/^(href|action|src)$/.test(a.name) && EXAMPLE.test(a.text)) mention.push(q(`${a.name}=${a.text}`, p.where)); }
    for (const c of [...(p.comments || []), ...(p.scripts || []).flatMap(s => s.split('\n').filter(l => l.length < 400))]) if (/\b(TODO|FIXME)\b/.test(c)) quiet.push(q(around(c, /\b(TODO|FIXME)\b/), p.where));
    for (const a of p.addresses || []) if (EXAMPLE.test(a.text)) address.push(`${a.where} (${p.where})`);
  }
  for (const f of files) { const t = f.text.replace(/```[\s\S]*?```|`[^`\n]*`/g, ' '); for (const line of t.split('\n')) if (LEFT.test(line)) shown.push(q(around(line, LEFT), f.where)); if (EXAMPLE_URL.test(t)) address.push(f.where); }
  return [
    say('leftover', 'no placeholder is left in the page', 'FAIL', unique(shown), 'Fill it in or cut it:'),
    say('leftover-comment', 'no open TODO in comments or inline scripts', 'WARN', unique(quiet), 'Visitors can read these. Finish or remove:'),
    say('example-domain', 'the page names its real address', live && address.length ? 'FAIL' : 'WARN', unique([...address, ...mention]), 'example.com, replace before launch:'),
  ];
}

// ---------- 7. no promise that is not set up ----------
const THING = '(?:e-?mail|letter|link|confirmation|issue|guide|download|pdf|copy|access|invite|invitation|message)';
const PROMISE = [/\b(check|look in|open) your (inbox|e-?mails?|mail(box)?|spam( folder)?)\b/i, /\bwelcome (e-?mail|message|letter|note|issue|pack)\b/i, rx(`\\b${THING}\\b[^.!?]{0,40}\\b(?:is|are) (?:on (?:its|the|their) way|waiting|in your inbox|heading)`), /\b(we|i)('ve| have| will|'ll| just| are|'re)*\b[^.!?]{0,30}\b(sent|send|sending|e-?mail|e-?mailed)\b[^.!?]{0,20}\byou\b/i, /\b(in|into|to|hits?|reach(es)?) your inbox\b/i, /\byour (download|access|copy|guide|free [\w-]+)\b[^.!?]{0,30}\b(starts?|begins?|is ready|will (start|arrive|be)|link)\b/i];
const DENIES = /\b(no|not|never|nothing|won't|isn't|aren't|don't|doesn't|until|yet)\b/i;
/** The first sentence that promises an email, a download or access, or "". */
export const promiseIn = text => flat(text).split(/(?<=[.!?])\s+/).find(s => PROMISE.some(re => re.test(s)) && !DENIES.test(s)) || '';
const STANDIN = /\b(TODO|FIXME|TBD)\b|placeholder|change-?me|replace[-_]?me|\byour[-_ ]?(form|endpoint|api|list|id|key|url)\b|YOUR_|\bxxx+\b|\{\{|<[^>]*>|(?:^|[/.@])example\.(com|org|net)\b/i;
/** "placeholder": nothing can arrive. "open": empty, "#" or missing, so a script may send it or not. "wired": it names an address. */
export const formState = f => { const a = (f.action ?? '').trim(); if (STANDIN.test(a) || (f.other || []).some(v => STANDIN.test(v))) return 'placeholder'; if (a && !/^(#.*|javascript:.*)$/i.test(a)) return 'wired'; return f.marked ? 'placeholder' : 'open'; };
const THANKS = /(^|[/_-])(thanks?|thank-?you|danke|confirm(ed|ation)?|success|subscribed|welcome)([-_./]|$)/i, GREETS = /^(thank(s| you)\b|you're (in|on|subscribed|signed)\b|welcome aboard\b|success\b)/i;
export function judgePromises(pages) {
  const everywhere = pages.flatMap(p => (p.forms || []).map(f => ({ ...f, where: p.where }))), fail = [], open = []; let kept = 0;
  for (const p of pages) {
    const thanks = THANKS.test(p.where) || GREETS.test(flat(p.h1)), list = [...(p.success || []), ...(thanks ? p.texts.map(t => t.text) : [])], lines = unique(list.map(promiseIn).filter(Boolean)); if (!lines.length) continue;
    const forms = thanks ? everywhere : (p.forms || []).map(f => ({ ...f, where: p.where })), states = forms.map(f => [f, formState(f)]), off = states.find(([, s]) => s === 'placeholder'), maybe = states.find(([, s]) => s === 'open'), name = f => `the form in ${f.where} has ${f.action == null ? 'no action' : `action="${short(f.action)}"`}${f.marked ? ' and an open TODO' : ''}`;
    if (off) fail.push(`"${short(lines[0])}" (${p.where}), but ${name(off[0])}`); else if (maybe) open.push(`"${short(lines[0])}" (${p.where}), and ${name(maybe[0])}`); else kept++;
  }
  const id = 'the page promises only what is set up', ok = kept ? 'the forms have an address. Only a test with a real inbox shows that the mail arrives' : '';
  return [fail.length ? say('promise', id, 'FAIL', fail, 'Connect it, or take the promise out:') : say('promise', id, 'WARN', open, 'Does a script send it, and does the mail arrive? Test it with a real inbox:', ok)];
}

// ---------- 10. the h1 is a promise ----------
const bare = s => flat(s).toLowerCase().normalize('NFKD').replace(/^(welcome to|hello from|this is|meet|introducing)\s+/, '').replace(/^the\s+/, '').replace(/\.(com|io|co|app|dev|net|org|ai)\b/g, '').replace(/[^\p{L}\d]+/gu, '');
export function judgeH1(h1, names) {
  const name = 'the h1 states the promise, not only the name [brand-h1]'; if (!flat(h1)) return [];
  if (!names.length) return [{ name, status: 'NOTE', detail: 'no brand name found to compare it with. Add og:site_name' }];
  const same = names.find(n => bare(n) && bare(n) === bare(h1));
  return [{ name, status: same ? 'WARN' : 'PASS', detail: same ? `"${short(flat(h1))}" is only the name. Say who it is for and what they get. The name stands in the header` : '' }];
}

// ---------- 4. the curator's take ----------
export const TAKE_WORDS = 12;
export function judgeTakes(pages) {
  const all = pages.flatMap(p => (p.items || []).map(i => ({ ...i, where: p.where }))), bad = all.filter(i => (i.quote || i.stat) && count(i.take) < TAKE_WORDS);
  return all.length ? [say('curator-take', 'every curated item has a take of its own', 'WARN', bad.map(i => `"${i.name}" is only a ${i.quote ? 'quote' : 'number'} (${i.where})`), 'Add 2 to 4 sentences: what happened, why it matters, what to do:', `${all.length} items`)] : [];
}

// ---------- 8. a real 404 ----------
const strip = h => flat(h.replace(/<!--[\s\S]*?-->|<(script|style|template|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')), tagText = (h, t) => strip(h.match(new RegExp(`<${t}\\b[^>]*>([\\s\\S]*?)</${t}>`, 'i'))?.[1] || '');
/** miss: { status, type, body } of an address that does not exist. homes: the HTML of the homepage and of the checked page. */
export function judgeMissing(miss, homes) {
  const name = 'a missing address answers 404 [missing-page]', text = strip(miss.body), html = /<(html|body|h1)\b/i.test(miss.body), h1 = tagText(miss.body, 'h1');
  const home = homes.some(h => (html && miss.body.trim() === h.trim()) || (text && text === strip(h)) || (h1 && h1 === tagText(h, 'h1') && tagText(miss.body, 'title') === tagText(h, 'title')));
  const wrong = miss.status === 200 ? `a made-up address answers 200${home ? ' with the homepage' : ''}` : home ? `it answers ${miss.status}, but shows the homepage` : ![404, 410].includes(miss.status) ? `it answers ${miss.status}` : '';
  if (wrong) return [{ name, status: 'FAIL', detail: `${wrong}. Ship a 404.html and remove the catch-all rewrite to index.html` }];
  return [{ name, status: 'PASS', detail: String(miss.status) }, { name: 'the 404 page is a page of its own [404-page]', status: html && count(text) >= 4 ? 'PASS' : 'WARN', detail: html && count(text) >= 4 ? '' : 'only the server\'s bare answer. Ship a 404.html with a way back. Some hosts send the homepage with 200 when it is missing' }];
}
