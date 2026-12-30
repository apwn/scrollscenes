#!/usr/bin/env node
// kept-check.mjs - find what the old page had and the new one lost (Polish, Upgrade, Overhaul; Step 8).
//
// Usage:
//   node kept-check.mjs <new url, .html file or folder> --before <old url, .html file or folder> [options]
// Options:
//   --reasons <file or folder>   where the kept/merged/cut list is (default: scrollscenes). In a folder
//                     it reads kept.md, section-map.md and intake.md
//   --json <file>     also write the result as JSON
//
// Compared: links, form fields, form actions, headings, and tracking (analytics and pixels with their
// ids, data-track style attributes, site verification tags, third-party scripts). In a folder, all
// .html files count together. Known analytics hosts are blocked, so the check sends no visits.
//   A link is kept if the address is still linked, used as a form action, or, for #anchors, if the id exists.
//   A field is kept if a field with the same name exists. A heading is kept if its words are on the page.
//
// FAIL: something is gone without a written reason. Write reasons in scrollscenes/kept.md, one per line:
//   | #team | cut | The team page has replaced this section |
//   | "What you get" | reworded | The three cards became one letter |
// Name the item (its address, field name, heading or tracking id), then what happened: cut, merged,
// moved, replaced, reworded, renamed or split, then why. "Kept" is not a reason for something missing.
// Exit code 0 = nothing lost without a reason, 1 = FAIL, 2 = error.
import fs from 'node:fs';
import path from 'node:path';
import { DESKTOP, Report, fatal, launch, parse, toUrl, visit, writeJson } from './lib/common.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--before', '--reasons', '--json'], min: 1 });
if (!opts.before) fatal('--before is required: the old page');

/** Every page to read: one URL, one file, or all .html files of a folder. */
async function pages(s) {
  if (/^https?:/i.test(s) || !fs.statSync(s, { throwIfNoEntry: false })?.isDirectory()) return [await toUrl(s)];
  const list = [], walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name.startsWith('.') || e.name === 'node_modules') continue; const f = path.join(d, e.name); e.isDirectory() ? walk(f) : /\.html?$/i.test(e.name) && list.push(path.relative(s, f)); } }; walk(s);
  if (!list.length) fatal('no .html files in ' + s);
  if (list.length > 40) console.log(`NOTE: ${list.length} pages in ${s}, only the first 40 are read`);
  const base = await toUrl(s); return list.sort((a, b) => a.length - b.length).slice(0, 40).map(f => base + f.split(path.sep).map(encodeURIComponent).join('/'));
}

const TRACKERS = [
  ['Google tag', /\b(?:G|AW|DC)-[A-Z0-9]{6,}\b/g], ['Google Tag Manager', /\bGTM-[A-Z0-9]{4,}\b/g], ['Universal Analytics', /\bUA-\d{4,}-\d+\b/g],
  ['Meta Pixel', /fbq\(\s*['"]init['"]\s*,\s*['"](\d+)['"]|facebook\.com\/tr\?id=(\d+)/g], ['TikTok Pixel', /ttq\.load\(\s*['"]([\w-]+)['"]/g], ['X Pixel', /twq\(\s*['"]config['"]\s*,\s*['"]([\w-]+)['"]/g], ['LinkedIn Insight', /_linkedin_partner_id\s*=\s*['"]?(\d+)/g],
  ['PostHog', /posthog\.init\(\s*['"]([\w-]+)['"]/g], ['Mixpanel', /mixpanel\.init\(\s*['"]([\w-]+)['"]/g], ['Amplitude', /amplitude\.(?:getInstance\(\)\.)?init\(\s*['"]([\w-]+)['"]/g], ['Segment', /analytics\.load\(\s*['"]([\w-]+)['"]/g],
  ['Hotjar', /hjid:\s*(\d+)/g], ['Microsoft Clarity', /clarity\.ms\/tag\/([\w-]+)|["']clarity["']\s*,\s*["']script["']\s*,\s*["']([\w-]+)["']/g], ['Matomo', /setSiteId['"]\s*,\s*['"]?(\d+)/g],
];
const HOSTS = /(google-analytics|googletagmanager|doubleclick|facebook\.net|facebook\.com\/tr|analytics\.tiktok|ads-twitter|snap\.licdn|px\.ads\.linkedin|plausible\.io|posthog\.com|umami\.is|segment\.(com|io)|hotjar|clarity\.ms|mixpanel|amplitude\.com|usefathom|simpleanalytics|cloudflareinsights|matomo|heapanalytics)/i;

/** Runs in the page: everything a visitor or an owner could miss later. */
const inventory = () => {
  const clean = s => (s || '').replace(/\s+/g, ' ').trim(), text = e => clean(e.innerText || e.textContent);
  return {
    links: [...document.querySelectorAll('a[href], area[href]')].map(a => ({ raw: a.getAttribute('href').trim(), abs: a.href, text: text(a) || clean(a.getAttribute('aria-label')) })),
    ids: [...document.querySelectorAll('[id], a[name]')].map(e => e.id || e.getAttribute('name')),
    forms: [...document.forms].map(f => ({ raw: (f.getAttribute('action') || '').trim(), abs: f.action && typeof f.action === 'string' ? f.action : f.getAttribute('action') || '', method: (f.getAttribute('method') || 'get').toLowerCase() })),
    fields: [...document.querySelectorAll('input:not([type=submit]):not([type=button]):not([type=reset]):not([type=image]), select, textarea')].map(e => ({ name: e.name || e.id || e.type, type: e.type, hidden: e.type === 'hidden', required: e.required })),
    heads: [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter(h => !h.closest('[aria-hidden=true]')).map(h => ({ level: h.tagName, text: clean(h.textContent) })).filter(h => h.text),
    body: clean([...document.body.childNodes].map(n => (n.nodeType === 1 && /^(SCRIPT|STYLE|TEMPLATE)$/.test(n.tagName) ? '' : n.textContent)).join(' ')) + ' ' + [...document.querySelectorAll('[aria-label], [alt]')].map(e => e.getAttribute('aria-label') || e.getAttribute('alt')).join(' '),
    scripts: [...document.scripts].map(s => ({ src: s.src, code: s.src || /json/.test(s.type) ? '' : s.textContent })),
    events: [...document.querySelectorAll('*')].flatMap(e => [...e.attributes].filter(a => /^data-(track|event|analytics|ga|gtm|umami-event|ph|fathom|goal|cta-id)/i.test(a.name)).map(a => a.name + '=' + a.value)).concat([...document.querySelectorAll('[class*="plausible-event"]')].map(e => 'class ' + [...e.classList].find(c => /^plausible-event/.test(c)))),
    verify: [...document.querySelectorAll('meta[name*="verif" i], meta[name="p:domain_verify"]')].map(m => m.name + '=' + m.content), origin: location.origin,
  };
};

const norm = s => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/[\u00a0\s]+/g, ' ').trim(), tight = s => norm(s).replace(/\s+/g, '');
const address = (raw, abs, origin) => {
  if (/^mailto:/i.test(raw)) return 'mailto:' + decodeURIComponent(raw.slice(7).split('?')[0]).toLowerCase();
  if (/^(tel|sms):/i.test(raw)) return 'tel:' + raw.replace(/[^\d+]/g, '');
  if (/^(javascript:|$)/i.test(raw) || raw === '#' || raw === '#top') return 'home'; // the logo, or a placeholder
  if (raw.startsWith('#')) return raw;
  let u; try { u = new URL(abs); } catch { return raw; }
  const p = u.pathname.replace(/\/index\.html?$/i, '/').replace(/\.html?$/i, '').replace(/(.)\/$/, '$1');
  if (u.origin !== origin) return u.host.replace(/^www\./, '') + (p === '/' ? '' : p) + u.search;
  return p === '/' && !u.search ? (u.hash && u.hash !== '#top' ? u.hash : 'home') : p + u.search + u.hash;
};

async function read(browser, list) {
  const all = { links: new Map(), ids: new Set(), actions: new Map(), fields: new Map(), heads: new Map(), track: new Map(), body: '' };
  const ctx = await browser.newContext(DESKTOP); await ctx.route(HOSTS, r => r.abort());
  const one = async url => {
    const page = await ctx.newPage(); await visit(page, url, 500);
    const raw = await (await fetch(url)).text().catch(() => ''), d = await page.evaluate(inventory); await page.close();
    for (const l of d.links) { const k = address(l.raw, l.abs, d.origin); if (!all.links.has(k)) all.links.set(k, l.text); }
    d.ids.forEach(i => all.ids.add(i));
    for (const f of d.forms) if (!/^(#.*)?$/.test(f.raw)) all.actions.set(address(f.raw, f.abs, d.origin), f.method); // "#" and an empty action lead nowhere: nothing to lose
    for (const f of d.fields) if (!all.fields.has(f.name)) all.fields.set(f.name, f);
    for (const h of d.heads) if (!all.heads.has(tight(h.text))) all.heads.set(tight(h.text), h);
    all.body += ' ' + d.body;
    let code = raw.replace(/<!--[\s\S]*?-->/g, '');
    for (const s of d.scripts) {
      code += '\n' + s.code; if (!s.src) continue;
      const u = new URL(s.src); if (u.origin === d.origin) code += '\n' + (await fetch(s.src).then(r => (r.ok ? r.text() : ''), () => ''));
      else all.track.set('script ' + u.host + (HOSTS.test(u.href) ? '' : u.pathname.replace(/[@/]?v?\d+(\.\d+)+/g, '')), 'script');
    }
    for (const [name, re] of TRACKERS) for (const m of code.matchAll(re)) all.track.set(name + ' ' + (m.slice(1).find(Boolean) || m[0]), 'tracking');
    for (const m of code.matchAll(/data-(?:domain|website-id|site)=["']([^"']+)["']/g)) all.track.set('analytics site ' + m[1], 'tracking');
    d.events.forEach(e => all.track.set('event ' + e, 'event')); d.verify.forEach(v => all.track.set('verification ' + v, 'verification'));
  };
  const queue = [...list]; await Promise.all([0, 1, 2].map(async () => { for (let u; (u = queue.shift());) await one(u); }));
  await ctx.close(); all.body = tight(all.body); return all;
}

// ---------- written reasons ----------
const where = opts.reasons || 'scrollscenes', files = !fs.existsSync(where) ? (opts.reasons ? fatal('not found: ' + where) : []) : fs.statSync(where).isDirectory() ? ['kept.md', 'section-map.md', 'intake.md'].map(f => path.join(where, f)).filter(f => fs.existsSync(f)) : [where];
const lines = files.flatMap(f => fs.readFileSync(f, 'utf8').split('\n').filter(l => /^\s*([|*-]|\d+\.)/.test(l) && !/^[\s|:-]+$/.test(l)).map(l => ({ file: path.basename(f), text: l.replace(/[*`]/g, '') })));
const DONE = /\b(cut|merged?|moved?|replaced?|reworded|rewritten|renamed?|retired|removed?|dropped|split|redirect(s|ed)?|became|is now|are now)\b/i;
/** A reason names the item as a whole word or address, says what happened, and explains it in more than a word. */
function reason(names) {
  let said = null;
  for (const l of lines) {
    const t = norm(l.text), hit = names.filter(Boolean).map(norm).find(n => { for (let i = t.indexOf(n); i >= 0; i = t.indexOf(n, i + 1)) if (!/[\w-]/.test(t[i - 1] || ' ') && !/[\w-]/.test(t[i + n.length] || ' ')) return true; return false; });
    if (!hit) continue;
    const rest = t.replace(hit, ' ');
    if (DONE.test(rest) && rest.replace(DONE, '').replace(/[^a-z0-9]/g, '').length >= 12) return { ok: true, text: `${l.file}: ${l.text.replace(/^[\s|*-]+|[\s|]+$/g, '').replace(/\s*\|\s*/g, ', ').slice(0, 110)}` };
    if (/\bkept\b/.test(rest)) said = l.file;
  }
  return { ok: false, text: said ? `${said} says "kept", but it is gone` : '' };
}

const [then, now] = [await pages(opts.before), await pages(pos[0])], browser = await launch();
let a, b;
try { [a, b] = await Promise.all([read(browser, then), read(browser, now)]); } catch (e) { console.error('ERROR: ' + e.message); await browser.close(); process.exit(2); }
await browser.close();

const r = new Report(`Kept content: ${pos[0]} against ${opts.before}`), result = {};
function compare(label, items, kept, names) {
  const gone = items.filter(i => !kept(i)).map(i => ({ item: i.show, ...reason(names(i)) })), open = gone.filter(g => !g.ok), told = gone.filter(g => g.ok);
  result[label] = { total: items.length, gone };
  const list = open.map(g => `"${g.item}"${g.text ? ` (${g.text})` : ''}`);
  r.add('kept: ' + label, !open.length, open.length ? `${items.length - gone.length} of ${items.length} kept, ${open.length} gone without a written reason: ${list.slice(0, 8).join(', ')}${list.length > 8 ? ` and ${list.length - 8} more` : ''}` : items.length ? `${items.length - gone.length} of ${items.length} kept${told.length ? `, ${told.length} gone with a reason` : ''}` : 'the old page had none');
  if (told.length) r.add(`${label} gone on purpose`, 'NOTE', told.slice(0, 6).map(g => `"${g.item}" (${g.text})`).join('; ') + (told.length > 6 ? ` and ${told.length - 6} more` : ''));
}
const L = [...a.links].filter(([k]) => k !== 'home').map(([k, text]) => ({ k, text, show: k + (text ? ` ${text.slice(0, 30)}` : '') }));
compare('links', L, i => b.links.has(i.k) || b.actions.has(i.k) || (i.k.startsWith('#') && b.ids.has(decodeURIComponent(i.k.slice(1)))), i => [i.k, i.k.replace(/^(mailto|tel):/, ''), i.k.startsWith('#') ? '' : i.text.length > 6 ? i.text : '']);
compare('form fields', [...a.fields.values()].map(f => ({ ...f, show: f.name + (f.hidden ? ' (hidden)' : '') })), i => b.fields.has(i.name), i => [i.name]);
compare('form actions', [...a.actions].map(([k, method]) => ({ k, method, show: `${method.toUpperCase()} ${k}` })), i => b.actions.get(i.k) === i.method || (i.k.startsWith('mailto:') && (b.actions.has(i.k) || b.links.has(i.k))), i => [i.k]);
compare('headings', [...a.heads].map(([k, h]) => ({ k, show: h.text.slice(0, 70), text: h.text })), i => b.heads.has(i.k) || b.body.includes(i.k), i => [i.text]);
compare('tracking', [...a.track].map(([k]) => ({ k, show: k })), i => b.track.has(i.k), i => [i.k, i.k.split(' ').at(-1)]);
r.print();
if (r.exitCode) console.log(`Put it back, or write what happened and why in ${path.join(fs.existsSync(where) && fs.statSync(where).isDirectory() ? where : 'scrollscenes', 'kept.md')}. One line each: | item | cut, merged, moved, replaced or reworded | reason |`);
if (opts.json) writeJson(opts.json, { url: pos[0], before: opts.before, reasons: files, checks: r.checks, result });
process.exit(r.exitCode);
