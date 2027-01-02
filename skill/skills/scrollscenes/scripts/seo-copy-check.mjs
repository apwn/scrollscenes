#!/usr/bin/env node
// seo-copy-check.mjs - confirm the story copy is in the raw HTML response (no JavaScript),
// and check the SEO / AI-agent basics of an immersive page.
//
// Usage:
//   node seo-copy-check.mjs <url> [options]
// Options:
//   --copy <file>     story copy to look for (copy.md). Checked: Markdown headings, quoted lines
//                     ("..."), and lines starting with "Headline:", "Subline:", "CTA:" or "check:".
//                     "Scene N - ..." headings are labels for the writer and are skipped.
//                     Without --copy, the check uses the page's own rendered headings and paragraphs.
//   --phrase "<text>" extra phrase that must appear in the raw HTML (repeatable)
//   --demo            the page is an unpublished demo: noindex is allowed and canonical/sitemap are warnings
//   --json <file>     also write the full result as JSON
//
// It also asks for an address that does not exist. 200, or the homepage, is a hard failure [missing-page].
//
// Exit code 0 = all hard checks pass, 1 = a hard check failed, 2 = usage/runtime error.

import fs from 'node:fs';
import { usage } from './lib/common.mjs';
import { judgeMissing } from './lib/shipping.mjs';

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) { console.log(usage(import.meta.url)); process.exit(0); }
const VALUE_OPTS = ['--copy', '--phrase', '--json'];
const url = args.find((a, i) => !a.startsWith('--') && !(i > 0 && VALUE_OPTS.includes(args[i - 1])));
if (!url) { console.error('usage: node seo-copy-check.mjs <url> [--copy story.md] [--phrase "..."] [--demo]'); process.exit(2); }
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : d; };
const phrases = args.flatMap((a, i) => (a === '--phrase' && args[i + 1] ? [args[i + 1]] : []));
const COPY = opt('--copy', '');
const DEMO = args.includes('--demo');
const JSON_OUT = opt('--json', '');

const NAMED = { rarr: '→', larr: '←', uarr: '↑', darr: '↓', mdash: '—', ndash: '–', hellip: '…', middot: '·', bull: '•', times: '×', euro: '€', pound: '£', copy: '©', reg: '®', trade: '™', deg: '°', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»', shy: '', thinsp: ' ', ensp: ' ', emsp: ' ', eacute: 'é', egrave: 'è', agrave: 'à', auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', ntilde: 'ñ', ccedil: 'ç', frac12: '½', sup2: '²' };
const decode = s => s.replace(/&([a-zA-Z0-9]+);/g, (m, n) => NAMED[n] ?? m)
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&rsquo;|&#8217;/g, "'").replace(/&lsquo;|&#8216;/g, "'")
  .replace(/&ldquo;|&rdquo;|&#8220;|&#8221;/g, '"').replace(/&mdash;|&#8212;/g, '-').replace(/&ndash;|&#8211;/g, '-')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
const norm = s => decode(s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();
const stripTags = h => h.replace(/<[^>]+>/g, ' ');

let res;
try { res = await fetch(url, { headers: { 'user-agent': 'seo-copy-check (no JavaScript)' }, redirect: 'follow' }); }
catch (e) { console.error('Fetch failed:', e.message); process.exit(2); }
const html = await res.text();
const xRobots = res.headers.get('x-robots-tag') || '';

const noScript = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ').replace(/<template\b[\s\S]*?<\/template>/gi, ' ');
const rawText = norm(stripTags(noScript));
// Spaces do not count when copy is searched for: "<b>word</b>, next" must match "word, next".
const tight = t => t.replace(/\s+/g, '');
// The rendered copy below leaves out aria-hidden parts, such as a decorative arrow, so search a version without them too.
const noHidden = noScript.replace(/<(\w+)\b[^>]*\baria-hidden=["']?true["']?[^>]*>[^<]*<\/\1>/gi, ' ');
const rawTight = tight(rawText) + '\n' + tight(norm(stripTags(noHidden)));
const noscriptText = norm([...html.matchAll(/<noscript\b[^>]*>([\s\S]*?)<\/noscript>/gi)].map(m => stripTags(m[1])).join(' '));

const checks = [];
const add = (name, ok, detail, hard = true) => checks.push({ name, ok: !!ok, detail, hard });

add('HTTP 200', res.status === 200, String(res.status));

const heads = [...noScript.matchAll(/<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map(m => ({ tag: m[1].toLowerCase(), text: norm(stripTags(m[2])) }));
const h1s = heads.filter(h => h.tag === 'h1');
add('exactly one <h1> in raw HTML', h1s.length === 1, h1s.length + ' found' + (h1s[0] ? ': "' + h1s[0].text.slice(0, 80) + '"' : ''));
add('section headings (<h2>) in raw HTML', heads.some(h => h.tag === 'h2'), heads.filter(h => h.tag === 'h2').length + ' found');
let skips = 0, prev = 0;
for (const h of heads) { const lvl = +h.tag[1]; if (prev && lvl > prev + 1) skips++; prev = lvl; }
add('no skipped heading levels', skips === 0, skips + ' skip(s)', false);

const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
add('<title> present (10-65 chars)', norm(title).length >= 10 && norm(title).length <= 65, '"' + norm(title) + '" (' + norm(title).length + ')');
const metaContent = (name, attr = 'name') => { const re = new RegExp('<meta[^>]*' + attr + '=["\\\']' + name + '["\\\'][^>]*>', 'i'); const tag = (html.match(re) || [])[0]; return tag ? decode((tag.match(/content=["']([^"']*)["']/i) || [])[1] || '') : null; };
const desc = metaContent('description');
add('meta description present (50-170 chars)', desc && desc.length >= 50 && desc.length <= 170, desc == null ? 'missing' : desc.length + ' chars', false);
const robots = (metaContent('robots') || '') + ' ' + xRobots;
const noindex = /noindex/i.test(robots);
add(DEMO ? 'indexable (noindex allowed for demo)' : 'indexable (no noindex)', DEMO || !noindex, noindex ? 'noindex set' : 'indexable', !DEMO);
const canonical = (html.match(/<link[^>]*rel=["']canonical["'][^>]*>/i) || [])[0];
add('canonical link', !!canonical, canonical ? canonical.slice(0, 140) : 'missing', !DEMO);
add('viewport meta', /<meta[^>]*name=["']viewport["']/i.test(html), '');
add('html lang attribute', /<html[^>]*\slang=["'][a-z-]+["']/i.test(html), (html.match(/<html[^>]*>/i) || [''])[0].slice(0, 80), false);

for (const p of ['og:title', 'og:description', 'og:image']) add(p + ' present', metaContent(p, 'property') != null || metaContent(p) != null, '', p !== 'og:image' ? true : false);
add('twitter:card present', metaContent('twitter:card') != null, '', false);

const lds = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
const types = [];
let ldOk = lds.length > 0;
for (const j of lds) { try { const o = JSON.parse(j); for (const x of [].concat(o, o['@graph'] || [])) if (x && x['@type']) types.push([].concat(x['@type']).join('/')); } catch { ldOk = false; } }
add('JSON-LD structured data present and valid', ldOk, lds.length ? 'types: ' + (types.join(', ') || 'none') : 'missing', false);

const imgs = [...noScript.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
const noAlt = imgs.filter(t => !/\salt=/i.test(t));
add('every <img> has an alt attribute', noAlt.length === 0, noAlt.length + ' of ' + imgs.length + ' missing alt');
const vids = [...noScript.matchAll(/<video\b[^>]*>[\s\S]*?<\/video>|<video\b[^>]*\/>/gi)].map(m => m[0]);
const vidNoPoster = vids.filter(v => !/<video\b[^>]*\sposter=/i.test(v));
add('every <video> has a poster', vidNoPoster.length === 0, vidNoPoster.length + ' of ' + vids.length + ' without poster', false);
const autoAudible = vids.filter(v => /\sautoplay/i.test(v) && !/\smuted/i.test(v));
add('no autoplaying video with sound', autoAudible.length === 0, autoAudible.length + ' found');

const canvases = (noScript.match(/<canvas\b/gi) || []).length;
add('story text not canvas-only', !(canvases > 0 && rawText.length < 400), canvases + ' canvas element(s), ' + rawText.length + ' chars of text in raw HTML');

const fragLinks = (noScript.match(/<a\b[^>]*href=["']#\//gi) || []).length;
add('no fragment-routed links (#/...)', fragLinks === 0, fragLinks + ' found', false);

let wanted = [...phrases];
if (COPY) {
  if (!fs.existsSync(COPY)) { console.error('copy file not found: ' + COPY); process.exit(2); }
  const md = fs.readFileSync(COPY, 'utf8');
  for (const line of md.split('\n')) {
    const h = line.match(/^#{1,4}\s+(.*)/);
    const c = line.match(/^\s*(?:check|headline|subline|cta):\s*(.*)/i);
    if (c) wanted.push(c[1].trim().replace(/^["\u201c](.*)["\u201d]$/, '$1').replace(/[*_`]/g, ''));
  }
  for (const q of md.matchAll(/"([^"\n]{12,140})"|“([^”\n]{12,140})”/g)) wanted.push(q[1] || q[2]);
}
wanted = [...new Set(wanted.map(w => w.replace(/\s+/g, ' ').trim()).filter(w => w.length >= 4))];

let renderedOnly = [];
let renderedHeadings = [];
try {
  const { createRequire } = await import('node:module');
  const require = createRequire(process.cwd() + '/');
  let pw; try { pw = require('playwright'); } catch { try { pw = require('playwright-core'); } catch {} }
  if (pw) {
    let browser;
    try { browser = await pw.chromium.launch({ headless: true }); }
    catch { if (fs.existsSync('/usr/bin/google-chrome')) browser = await pw.chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' }); }
    if (browser) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
      renderedHeadings = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,p,blockquote,li,figcaption')].filter(e => !e.closest('[aria-hidden=true]')).map(e => { const c = e.cloneNode(true); c.querySelectorAll('[aria-hidden=true]').forEach(x => x.remove()); return (c.textContent || '').replace(/\s+/g, ' ').trim(); }).filter(t => t.length >= 12 && t.length <= 220));
      await browser.close();
      renderedOnly = [...new Set(renderedHeadings.map(norm))].filter(t => !rawTight.includes(tight(t)) && !tight(noscriptText).includes(tight(t)));
    }
  }
} catch {}
if (!COPY && !phrases.length) wanted = [...new Set(renderedHeadings.map(t => t.replace(/\s+/g, ' ').trim()))];

const missing = wanted.filter(w => { const n = norm(w); return !rawTight.includes(tight(n)) && !tight(noscriptText).includes(tight(n)); });
add('story copy present in raw HTML (no JS)', wanted.length > 0 && missing.length === 0, wanted.length ? (wanted.length - missing.length) + '/' + wanted.length + ' phrases found' + (missing.length ? '; missing: ' + missing.slice(0, 8).map(s => '"' + s.slice(0, 70) + '"').join(', ') : '') : 'no phrases to check');
add('no rendered text missing from raw HTML', renderedOnly.length === 0, renderedOnly.length ? renderedOnly.length + ' text block(s) only appear after JS: ' + renderedOnly.slice(0, 5).map(s => '"' + s.slice(0, 60) + '"').join(', ') : 'all rendered text is in the raw HTML', false);

const root = new URL(url).origin;
async function head(p) { try { const r = await fetch(root + p, { redirect: 'follow' }); return { status: r.status, type: r.headers.get('content-type') || '', body: r.ok ? await r.text() : '' }; } catch { return { status: 0, type: '', body: '' }; } }
const llms = await head('/llms.txt');
const llmsOk = llms.status === 200 && /^\s*#\s+\S/m.test(llms.body) && !/text\/html/i.test(llms.type);
add('llms.txt at site root (starts with an H1)', llmsOk, 'status ' + llms.status + (llms.type ? ', ' + llms.type : ''), false);
const sm = await head('/sitemap.xml');
add('sitemap.xml at site root', sm.status === 200 && /<(urlset|sitemapindex)\b/i.test(sm.body), 'status ' + sm.status, false);
const rb = await head('/robots.txt');
add('robots.txt does not block the page', !(rb.status === 200 && /^\s*disallow:\s*\/\s*$/im.test(rb.body)), 'status ' + rb.status, false);

// A missing address must say so. Next to the checked page, so a site in a subfolder is asked inside its folder.
try {
  const r = await fetch(new URL('no-such-page-' + Date.now().toString(36), url), { redirect: 'follow' }), homes = [html, (await head('/')).body].filter(Boolean);
  for (const c of judgeMissing({ status: r.status, type: r.headers.get('content-type') || '', body: await r.text() }, homes)) add(c.name, c.status === 'PASS', c.detail, c.status === 'FAIL');
} catch (e) { add('a missing address answers 404 [missing-page]', false, 'not checked: ' + e.message, false); }

console.log('SEO / copy check: ' + url + (DEMO ? ' (demo mode)' : ''));
for (const c of checks) console.log('  ' + (c.ok ? 'PASS' : c.hard ? 'FAIL' : 'WARN') + '  ' + c.name + (c.detail ? ': ' + c.detail : ''));
const failed = checks.filter(c => !c.ok && c.hard);
console.log(failed.length ? 'RESULT: FAIL (' + failed.length + ' hard check' + (failed.length > 1 ? 's' : '') + ')' : 'RESULT: PASS');
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ url, checks, wanted, missing, renderedOnly }, null, 2));
process.exit(failed.length ? 1 : 0);
