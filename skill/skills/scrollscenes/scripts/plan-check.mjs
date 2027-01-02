#!/usr/bin/env node
// plan-check.mjs - check the plan files before writing page code (end of Step 5).
//
// Usage:
//   node plan-check.mjs <project-dir> [--mode <polish|upgrade|overhaul|new>] [--json <file>]
//
// <project-dir> holds intake.md, brand.md, brand-kit.md (no brand or no logo), story.md, copy.md and design-plan.md, usually scrollscenes/.
// The mode is read from intake.md unless you pass it. Polish needs only intake.md, brand.md and a
// short design-plan.md. The script finds missing and unfilled parts. It cannot judge a story.
// It fails when intake.md holds no confirmation of the ICP by the user (all modes but Polish): a date and their words in quotes.
// It fails the same way without a confirmed brand-kit.md when brand.md says that the brand is new or has no logo (in New mode also when
// brand.md says nothing). A project from before 0.3.0 has no "- Brand status:" line: see references/migrate-to-0.3.0.md.
// It checks that the kit has three specimens with local fonts, three logos as plain SVG, a note for every size
// on light and dark, and true contrast figures. It cannot tell who wrote the quoted words, if the user saw the kit, if a brand with
// a logo was called new or the other way round, if a license is right, if the size notes are true, or if a logo is any good.
// Phone first is the default. "- Design order: desktop first" in intake.md needs "because" and a desktop share over 50%. It cannot tell if
// the number is true. It looks for a phone sketch in the wireframes, standing first, and for portrait pictures in storyboard/directions/.
// It cannot tell which version was really designed first, or if a portrait frame is a good one.
// It also stops a build that has no Magnific credit cap (all modes but Polish, where a missing cap means 0),
// no chosen direction out of three, no L2 direction among them (Overhaul and New; a warning in Upgrade), or, at L2 to L5, no named
// centerpiece with 3 to 5 scroll transformations in both story.md and design-plan.md.
// Exit code 0 = complete, 1 = something is missing, 2 = error.
import fs from 'node:fs';
import path from 'node:path';
import { judgeCreditPlan } from './lib/credits.mjs';
import { Report, contrast, fatal, parse, parseColor, writeJson } from './lib/common.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--mode', '--json'], min: 1 });
const dir = pos[0];
if (!fs.existsSync(dir)) fatal('folder not found: ' + dir);
const read = f => { const p = path.join(dir, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
const r = new Report('Plan check: ' + dir);

/** Text that is still a template: empty, TODO, or a <placeholder>. HTML tags such as <h1> are fine, but "<a number>" is no link. */
const unfilled = s => { const t = (s || '').replace(/`[^`]*`/g, 'x').trim(); return !t || /\bTODO\b/.test(t) || /<(?!\/?(?:p|a|b|i|em)(?:\s+[\w-]+\s*=|\s*\/?>)|\/?(h[1-6]|br|main|section|picture|details|summary|button|form|input|svg|img|video|canvas|title|meta|link)\b)[^<>]{2,}>/i.test(t) || /^(\.\.\.|-|tbd)$/i.test(t); };
/** Finds "- Name: value" (bold allowed) or the text under a "## Name" heading. */
function part(md, name) {
  const re = new RegExp('^\\s*[-*]\\s+\\**' + name + '[^:\\n]{0,40}:\\**\\s*(.*(?:\\n(?:[ \\t]+\\S.*))*)', 'im'), m = md.match(re);
  if (m) return m[1];
  const h = md.match(new RegExp('^#{2,4}\\s+[^\\n]*' + name + '[^\\n]*\\n([\\s\\S]*?)(?=^#{1,4}\\s|(?![\\s\\S]))', 'im'));
  return h ? h[1] : null;
}
function need(file, md, parts) {
  if (md == null) return r.add(file, 'FAIL', 'file is missing');
  for (const [name, why] of parts) { const v = part(md, name); r.add(`${file}: ${name}`, !(v == null || unfilled(v)), v == null ? 'missing: ' + why : unfilled(v) ? 'not filled in: ' + why : ''); }
}

const intake = read('intake.md'), brand = read('brand.md'), story = read('story.md'), plan = read('design-plan.md'), copy = read('copy.md');
const mode = (opts.mode || (part(intake || '', 'Mode') || '').match(/polish|upgrade|overhaul|new/i)?.[0] || '').toLowerCase();
if (!mode) r.add('mode', 'FAIL', 'write "- Mode: ..." in intake.md or pass --mode');
const small = mode === 'polish';

need('intake.md', intake, [['Goal', 'what gets better'], ['Action', 'the one conversion action, in the words of the button'], ['Scope', 'pages or sections'], ...(small ? [['Must stay', 'what may not change']] : [['They came because', 'why visitors arrive'], ['They doubt', 'their objections'], ['They act now because', 'why now'], ['Offer', 'what they get, for what price or effort'], ['What it contains', 'the real parts of the product']])]);

// ---------- the two stops: a yes from the user, with a date and in their own words ----------
/** A one-line answer. An empty line makes part() return the next bullet, which is no answer. */
const answer = (md, name) => { const v = part(md || '', name); return unfilled(v) || /^\s*([-*]|#+)\s/.test(v) ? '' : v.trim(); };
/** Checks a "- ... confirmed by the user:" line. The words in quotes are not judged, and nobody can tell from a file who said them. */
function confirmed(name, yes, show, before) {
  const words = yes.match(/["\u201c\u201e]([^"\u201c\u201d]{2,})["\u201c\u201d]/)?.[1], around = yes.replace(/["\u201c\u201e][^"\u201c\u201d]*["\u201c\u201d]/g, ' ');
  const own = /self.?approved|assum|guess|without check-ins|no (answer|reply|objection)|nobody|silence|waiting|pending|not (yet|confirmed)/i.test(around), dated = /\b20\d\d\b/.test(around);
  const wrong = !yes ? `missing: show ${show}, and wait for a yes` : own ? 'only the user can confirm this, also without check-ins' : !words || !dated ? 'write the date and the words of the user in quotes' : '';
  r.add(name, !wrong, wrong ? `${wrong}. No ${before} before this` : `"${words.slice(0, 60)}"`);
}
if (!small && intake != null) confirmed('intake.md: ICP confirmed by the user', answer(intake, 'ICP confirmed'), 'the reader, the offer, the contents and the objections', 'brand, concept or direction work');

// ---------- phone first, unless the data says otherwise ----------
const order = (part(intake || '', 'Design order') || '').replace(/^\s*([-*]|#+)\s[\s\S]*/, ''), first = order.match(/\b(phone|mobile|desktop)[- ]*first\b/i)?.[1].toLowerCase(), desktopFirst = first === 'desktop';
if (desktopFirst) {
  // The share of desktop visits. A figure for phones counts the other way round.
  const reason = unfilled(order) ? '' : order.split(/\bbecause\b/i)[1]?.trim() || '', clause = reason.split(/[;,]\s|\.\s/).find(s => /\d\s*(%|percent)/i.test(s)), said = clause && parseFloat(clause.match(/(\d+(?:\.\d+)?)\s*(%|percent)/i)[1]), share = clause && (/\b(phones?|mobile)\b/i.test(clause) && !/\b(desktops?|laptops?)\b/i.test(clause) ? 100 - said : said);
  r.add('intake.md: Design order', share > 50, !reason ? 'desktop first needs its reason: "desktop first, because <share of desktop visits, source and date>". Otherwise write "phone first"' : share == null ? 'the reason names no share of desktop visits. Desktop first is only for data that shows mostly desktop traffic' : share <= 50 ? `${share}% desktop is not mostly desktop traffic: phone first` : `desktop first, ${share}% desktop. The phone must still pass its own verdict in the review`);
} else if (order && !unfilled(order) && !first) r.add('intake.md: Design order', 'WARN', `"${order.trim().slice(0, 40)}": write "phone first", or "desktop first, because..." with the share of desktop visits`);
else if (!small && intake != null) r.add('intake.md: Design order', 'PASS', first ? 'phone first' : 'not stated, so phone first');

// ---------- the credit cap: nobody spends without a number ----------
const cap = [intake, plan].map(md => part(md || '', 'Magnific credit cap')).find(v => v != null && !unfilled(v)), number = cap?.replace(/(\d)[,. ](?=\d{3}\b)/g, '$1').match(/\d+/)?.[0], none = /do not generate|no generation|\bnone\b/i.test(cap || '') || number === '0';
if (cap == null) r.add('intake.md: Magnific credit cap', small ? 'PASS' : 'FAIL', small ? 'not stated, so it is 0: generate nothing' : 'write "- Magnific credit cap: <number>" or "0, do not generate". Three directions with three frames each cost about 585 credits, one frame each about 195');
else r.add('intake.md: Magnific credit cap', !!number || none, none ? '0, nothing may be generated' : number ? number + ' credits. Log what was really spent in qa-notes.md' : `"${cap.trim().slice(0, 50)}" names no number`);
const budget = judgeCreditPlan(intake || '', plan || ''); if (budget && !small) r.add(budget.name, budget.status, budget.detail);

if (brand == null) r.add('brand.md', 'FAIL', 'file is missing: finish Step 2');
else {
  const vars = Object.fromEntries([...brand.matchAll(/^\s*--brand-([a-z-]+):\s*([^;\n]*);/gm)].map(m => [m[1], m[2].trim()]));
  for (const k of ['bg', 'ink', 'accent', 'on-accent', 'font-display', 'font-body']) r.add(`brand.md: --brand-${k}`, !unfilled(vars[k]), unfilled(vars[k]) ? 'no value in the CSS block' : vars[k]);
  const pair = (a, b, label) => { const [x, y] = [parseColor(vars[a]), parseColor(vars[b])]; if (x && y) { const c = contrast(x, y); r.add('brand.md: ' + label, c >= 4.5 ? 'PASS' : 'WARN', c.toFixed(1) + ':1' + (c < 4.5 ? ', needs 4.5 for body text' : '')); } };
  pair('ink', 'bg', 'ink on background'); pair('on-accent', 'accent', 'text on accent');
  const todo = (brand.match(/\bTODO\b/g) || []).length;
  if (!small) r.add('brand.md: no TODO left', !todo, todo ? todo + ' left' : '');
  // Contrast figures written by hand are often guesses. Compare them with the real ones.
  for (const [label, a, b] of [['ink on background', 'ink', 'bg'], ['muted on background', 'muted', 'bg'], ['text on accent', 'on-accent', 'accent'], ['text on dark', 'on-dark', 'dark']]) {
    const said = brand.match(new RegExp(label + '\\D{0,12}([\\d.]+):1', 'i')), x = parseColor(vars[a]), y = parseColor(vars[b]);
    if (said && x && y && Math.abs(+said[1] - contrast(x, y)) > 0.3) r.add('brand.md: written contrast, ' + label, 'FAIL', `the file says ${said[1]}:1, the colors give ${contrast(x, y).toFixed(1)}:1`);
  }
  if (!small) need('brand.md', brand, [['Recognizable', 'the three things that identify the brand'], ['Voice', 'three words and two quoted lines']]);
}

// ---------- the brand kit, when there is no brand or no logo ----------
const MIGRATE = 'All steps: references/migrate-to-0.3.0.md in the skill folder';
if (!small) {
  const said = answer(brand, 'Brand status');
  const bare = /\b(no|without|missing)\s+((a|an|any|the|its|own|real)\s+)*(logo|wordmark)\b/i.test(said), fresh = /^\W*(new\b|no brand|none\b)/i.test(said), own = !bare && /^\W*existing\b.*\b(logo|wordmark)/i.test(said);
  if (brand != null && !fresh && !bare && !own && (said || mode !== 'new')) r.add('brand.md: Brand status', 'FAIL', `${said ? `"${said.split('\n')[0].slice(0, 40)}" is none of the three answers` : 'missing. Is this project older than 0.3.0? Then this is the 0.3.0 migration, not a fault in the brand sheet'}. Add one line to brand.md: "- Brand status: existing with a logo: <file>", "- Brand status: existing without a logo" or "- Brand status: new". The last two also need brand-kit.md, confirmed by the user. ${MIGRATE}`);
  else if (own) { const named = /[\w-]\.(svg|png|webp|jpe?g|ico|gif|avif)\b|https?:|inline|wordmark/i.test(said); r.add('brand.md: Brand status', named ? 'PASS' : 'WARN', named ? 'the logo is reused, so no brand kit is needed: ' + said.split('\n')[0].slice(0, 80) : 'name the logo file or its address, so that it is reused and not redrawn'); }
  if (fresh || bare || (!said && mode === 'new')) kitCheck(read('brand-kit.md'));
}
function kitCheck(kit) {
  if (kit == null) return r.add('brand-kit.md', 'FAIL', 'file is missing: with no brand or no logo, show three font pairings, three logos and the palette, and wait for a yes. No reference, concept or direction work before this' + (brand != null && !answer(brand, 'Brand status') ? `. Is this project older than 0.3.0, and does its brand have a logo? Then add "- Brand status: existing with a logo: <file>" to brand.md. ${MIGRATE}` : ''));
  const rows = name => (part(kit, name) || '').split('\n').filter(l => /^\s*\|/.test(l)).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.replace(/[`*]/g, '').trim())).filter(c => !/^:?-+:?$/.test(c[1] || ''));
  const options = name => ['A', 'B', 'C'].map(k => [k, rows(name).find(c => c[0].toUpperCase() === k) || []]);
  const load = (cells, type) => { const name = cells.join(' ').match(new RegExp('[^\\s()\\[\\]]+\\.' + type + '\\b', 'i'))?.[0], file = name && path.resolve(dir, name); return { name, file, text: file && fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null }; };
  const open = (c, n) => c.length < n || c.slice(1, n).some(unfilled), list = (name, bad, ok) => r.add('brand-kit.md: ' + name, !bad.length, bad.length ? bad.slice(0, 4).join('; ') : ok);

  list('three font pairings', options('Font pairings').flatMap(([k, c]) => {
    if (open(c, 5)) return [`${k}: fonts, license, specimen or reason is not filled in`];
    const page = load(c, 'html'); if (page.text == null) return [`${k}: specimen page ${page.name || ''} not found`];
    const faces = page.text.match(/@font-face\s*\{[^}]*\}/gi) || [], urls = faces.flatMap(f => [...f.matchAll(/url\(\s*["']?([^"')]+)/gi)].map(m => m[1]));
    if (/(?:<link\b[^>]*href=|@import\s+(?:url\()?)\s*["']?(?:https?:)?\/\/[^"'>]*font/i.test(page.text) || urls.some(u => /^(https?:)?\/\//i.test(u))) return [`${k}: ${page.name} loads a font from another server. Host the file yourself`];
    if (!urls.length) return [`${k}: ${page.name} has no @font-face with a font file, so it may show a fallback font`];
    return urls.filter(u => !/^data:/i.test(u) && !fs.existsSync(path.resolve(path.dirname(page.file), u.split(/[?#]/)[0]))).map(u => `${k}: font file ${u} not found`);
  }), 'each with a license, a reason and a specimen with its own font files');

  list('three logos as clean SVG', options('Logo options').flatMap(([k, c]) => {
    if (open(c, 5)) return [`${k}: kind, pairing, file or idea is not filled in`];
    const svg = load(c, 'svg'); if (!/<svg\b/i.test(svg.text || '')) return [`${k}: ${svg.name || 'an SVG file'} not found, or not an SVG`];
    const bad = [[/<image\b|data:image/i, 'holds a picture. Draw it as paths'], [/<text\b/i, 'holds live text, which falls back to another font. Turn it into paths'], [/<foreignObject\b|<script\b/i, 'holds HTML or a script']].find(([re]) => re.test(svg.text));
    return bad ? [`${k}: ${svg.name} ${bad[1]}`] : [];
  }), 'three files, no picture and no live text inside');

  const sizes = rows('Logo sizes');
  list('logos checked at every size, on light and dark', ['A', 'B', 'C'].flatMap(k => ['favicon', 'header', 'social'].filter(s => { const c = sizes.find(c => c[0].toUpperCase() === k && c[1]?.toLowerCase().startsWith(s)) || []; return open(c, 4); }).map(s => `${k}: ${s} has no note for light or dark`)), 'notes for 3 logos at 3 sizes. Whether they are true is for your eyes');

  const pairs = rows('Palette').slice(1).filter(c => c.slice(1).some(x => x)), seen = [];
  const wrong = pairs.flatMap(c => {
    const [x, y] = [parseColor(c[1]), parseColor(c[2])], ratio = c[3]?.match(/([\d.]+)\s*:\s*1\b/)?.[1]; if (!x || !y || !ratio) return [`${c[0]}: two colors and a ratio like 7.2:1 are needed`];
    const real = contrast(x, y), job = c[4] || ''; if (Math.abs(ratio - real) > 0.3) return [`${c[0]}: the file says ${ratio}:1, the colors give ${real.toFixed(1)}:1`];
    if (!/not for text/i.test(job) && real < (/\blarge\b/i.test(job) ? 3 : 4.5)) seen.push(`${c[0]} ${real.toFixed(1)}:1`); return [];
  });
  for (const k of ['ink on background', 'text on accent']) if (!pairs.some(c => c[0].toLowerCase().startsWith(k))) wrong.push(`${k}: missing`);
  list('palette with measured contrast', wrong, pairs.length + ' pairs, recalculated');
  if (seen.length) r.add('brand-kit.md: contrast is enough for text', 'WARN', seen.join('; ') + '. Text needs 4.5:1, large text 3:1');

  for (const k of ['Chosen fonts', 'Chosen logo']) { const v = answer(kit, k); r.add('brand-kit.md: ' + k, /\b[ABC]\b/.test(v), v.slice(0, 60) || 'the user has not chosen yet'); }
  const pick = options('Font pairings').find(([k]) => k === answer(kit, 'Chosen fonts').match(/\b[ABC]\b/)?.[0])?.[1][1], lead = brand?.match(/^\s*--brand-font-display:\s*["']?([^"',;\n]+)/m)?.[1].trim();
  if (pick && lead && !unfilled(lead) && !pick.toLowerCase().includes(lead.toLowerCase())) r.add('brand.md uses the chosen fonts', 'WARN', `--brand-font-display is ${lead}, the user chose "${pick.slice(0, 60)}"`);
  confirmed('brand-kit.md: Brand kit confirmed by the user', answer(kit, 'Brand kit confirmed'), 'the three pairings, the three logos and the palette', 'reference, concept or direction work');
}

if (!small) {
  need('story.md', story, [['Promise', 'one line: what, for whom'], ['Protagonist', 'who the visitor follows'], ['Stakes', 'what is at risk'], ['Turn', 'what changes things'], ['Payoff', 'how it ends'], ['Travelling thread', 'the object that returns changed'], ['Screenshot moment', 'the one frame worth posting'], ['Ending', 'the reward at the bottom'], ['Spine', 'h1 and h2s with their joins']]);
  if (story) {
    const lines = (part(story, 'Spine') || '').split('\n').map(l => l.match(/^\s*(?:\d+\.|[-*])\s+(.*)/)?.[1]).filter(Boolean);
    const weak = lines.slice(1).filter(l => /^\**(and|also|plus)\b/i.test(l)), none = lines.slice(1).filter(l => !/^\**(so|but|then|until|because|and|also|plus)\b/i.test(l));
    r.add('story.md: spine has at least 4 lines', lines.length >= 4, lines.length + ' found');
    if (lines.length > 1) r.add('story.md: spine joins', none.length ? 'FAIL' : weak.length ? 'WARN' : 'PASS', none.length ? 'no join word on: "' + none[0].slice(0, 60) + '"' : weak.length ? '"and/also" between scenes: "' + weak[0].slice(0, 60) + '"' : '');
  }
  if (copy == null) r.add('copy.md', 'FAIL', 'file is missing: finish Step 4');
  else {
    r.add('copy.md: one H1', (copy.match(/^#\s+\S/gm) || []).length === 1, (copy.match(/^#\s+\S/gm) || []).length + ' found');
    const ctas = [...new Set([...copy.matchAll(/^\s*\**CTA:\**\s*(.+)$/gim)].map(m => m[1].replace(/["*]/g, '').trim()))];
    r.add('copy.md: one CTA wording', ctas.length === 1 ? 'PASS' : ctas.length ? 'WARN' : 'FAIL', ctas.join(' / ') || 'no "CTA:" line');
    const bad = copy.split('\n').filter(l => /^\s*\**(headline|subline|cta):/i.test(l) && unfilled(l.replace(/^[^:]+:\**/, '')));
    r.add('copy.md: no empty lines', !bad.length, bad.slice(0, 2).join(' | '));
  }
}

// ---------- centerpiece, L2 to L5 ----------
const said = part(plan || '', 'Level') || '', level = unfilled(said) ? 0 : +(said.match(/\bL([1-5])\b/)?.[1] || 0); // 0 = not known yet, held to the rules for L2 to L5
if (!small && level !== 1) {
  const names = {};
  for (const [file, md] of [['story.md', story], ['design-plan.md', plan]]) {
    if (md == null) continue; // reported above or below as a missing file
    const piece = part(md, 'Centerpiece'), moves = part(md, 'Transformations');
    names[file] = piece || '';
    r.add(`${file}: Centerpiece`, !(piece == null || unfilled(piece)), piece == null ? 'missing: the one monumental element or world the page is built around' : unfilled(piece) ? 'not filled in' : piece.trim().split('\n')[0].slice(0, 80));
    const rows = (moves || '').split('\n').map(l => l.match(/^\s*(?:\d+[.)]|[-*])\s+(.*)/)?.[1]).filter(l => l && !unfilled(l));
    const n = rows.length || (moves && !unfilled(moves) ? moves.split(/;|→|->/).filter(x => x.trim().length > 3).length : 0);
    r.add(`${file}: 3 to 5 scroll transformations`, n > 5 ? 'WARN' : n >= 3, moves == null ? 'missing: what the centerpiece does as the visitor scrolls' : n > 5 ? n + ' found. More than five and none of them is remembered' : n + ' found');
  }
  const words = s => new Set((s.toLowerCase().match(/\p{L}{4,}/gu) || []).filter(w => !/^(that|this|with|from|into|page|whole|scroll|visitor|over|they|when|then|same)$/.test(w))), [a, b] = [names['story.md'], names['design-plan.md']].map(s => words(s || ''));
  if (a.size && b.size && ![...a].some(w => b.has(w))) r.add('the centerpiece is the same in both files', 'WARN', 'story.md and design-plan.md describe it with no word in common');
}

// ---------- three directions, one chosen ----------
if (!small && plan) {
  const list = part(plan, 'Directions') || '', rows = list.split('\n').map(l => l.match(/^\s*[-*]?\s*\**([A-C1-3])\**\s*[:.|)]\s*(.+)/)?.[2]).filter(l => l && !unfilled(l)), chosen = part(plan, 'Chosen direction'), hard = mode === 'upgrade' ? 'WARN' : 'FAIL', why = mode === 'upgrade' ? '. Needed for a major Upgrade. For a small one say so in this line' : '';
  r.add('design-plan.md: three directions', rows.length >= 3 ? 'PASS' : hard, rows.length >= 3 ? '' : rows.length + ' of 3 found under "Directions", one line of story each' + why);
  if (rows.length) {
    const levels = rows.map(l => l.match(/\bL([1-5])\b/)?.[1]), bare = rows.filter((l, i) => !levels[i] || !/because/i.test(l));
    r.add('design-plan.md: a lighter L2 direction', levels.includes('2') ? 'PASS' : hard, levels.includes('2') ? '' : `found ${levels.map(l => (l ? 'L' + l : 'no level')).join(', ')}. At least one of the three is L2 Lively` + why);
    r.add('design-plan.md: every direction says why its level fits', bare.length ? 'WARN' : 'PASS', bare.length ? `write the level and "fits because...", by conversion and readability: "${bare[0].slice(0, 50)}"` : '');
  }
  r.add('design-plan.md: Chosen direction', chosen == null || unfilled(chosen) ? hard : 'PASS', chosen == null || unfilled(chosen) ? 'which one, who chose it and when. No page code before this' + why : chosen.trim().split('\n')[0].slice(0, 80));
}

// ---------- concept frames: portrait first ----------
const frames = path.join(dir, 'storyboard', 'directions'), pictures = !small && !desktopFirst && fs.existsSync(frames) ? fs.readdirSync(frames).map(f => [f, imageSize(path.join(frames, f))]).filter(([, s]) => s) : [];
if (pictures.length) {
  const letter = f => f.match(/^([a-c1-3])(?=[-_.])/i)?.[1].toUpperCase(), upright = list => list.some(([, { w, h }]) => h > w), flat = [...new Set(pictures.map(([f]) => letter(f)).filter(Boolean))].filter(k => !upright(pictures.filter(([f]) => letter(f) === k)));
  r.add('storyboard/directions: the frames start with the phone', !upright(pictures) ? 'FAIL' : flat.length ? 'WARN' : 'PASS', !upright(pictures) ? `none of ${pictures.length} pictures is portrait. Make the phone frame first, the desktop one is its adaptation` : flat.length ? 'no portrait frame for: ' + flat.join(', ') : `${pictures.filter(p => upright([p])).length} of ${pictures.length} are portrait`);
}
/** Width and height of a PNG, JPEG or WebP, read from its header. Anything else is null. */
function imageSize(file) {
  if (!/\.(png|jpe?g|webp)$/i.test(file)) return null;
  const b = fs.readFileSync(file), id = (a, z) => b.toString('latin1', a, z);
  try {
    if (id(1, 4) === 'PNG') return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    if (id(8, 12) === 'WEBP') { const k = id(12, 16); return k === 'VP8X' ? { w: b.readUIntLE(24, 3) + 1, h: b.readUIntLE(27, 3) + 1 } : k === 'VP8L' ? { w: (b.readUInt32LE(21) & 0x3fff) + 1, h: ((b.readUInt32LE(21) >>> 14) & 0x3fff) + 1 } : { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff }; }
    if (b[0] === 0xff && b[1] === 0xd8) for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1])) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
  } catch {} // a cut-off file has no size
  return null;
}

need('design-plan.md', plan, [['Level', 'L1 to L5 and why'], ['Signature move', '"Only <brand> could do this, because..."'], ...(small ? [] : [['Style', 'SS-NN and why'], ['Quiet parts', 'what stays plain'], ['Color', 'four to six named values'], ['Type', 'type roles'], ['Generic-default review', 'the three answers']])]);
if (plan) {
  r.add('design-plan.md: level is L1 to L5', /\bL[1-5]\b/.test(part(plan, 'Level') || ''));
  const reads = !small && level > 3 && [part(intake || '', 'Offer'), part(intake || '', 'What it contains')].join(' ').match(/\b(newsletters?|docs|documentation|blog|magazine|articles?|guides?)\b/i)?.[0];
  if (reads) r.add('design-plan.md: a reading offer above L3 has a reason', /because/i.test(said) ? 'PASS' : 'WARN', /because/i.test(said) ? '' : `"${reads}" in the offer: the default is L2 or L3. Write "L${level}, because..." or go lower`);
  const sig = part(plan, 'Signature move') || '';
  if (!unfilled(sig)) r.add('design-plan.md: signature move gives its reason', /because/i.test(sig) ? 'PASS' : 'WARN', /because/i.test(sig) ? '' : 'say why only this brand could do it');
  if (!small) {
    r.add('design-plan.md: style has a number', /SS-\d\d/.test(part(plan, 'Style') || ''), 'SS-NN from styles/index.md');
    const FIT = { '01': [4, 5], '02': [2, 3], '03': [3, 4], '04': [3, 3], '05': [1, 2], '06': [5, 5] };
    const lv = +(part(plan, 'Level') || '').match(/\bL([1-5])\b/)?.[1], st = (part(plan, 'Style') || '').match(/SS-(\d\d)/)?.[1];
    if (lv && st && FIT[st]) {
      const [lo, hi] = FIT[st], fits = lv >= lo && lv <= hi;
      const explained = /calm|adapt|quiet version|level decides|precedence/i.test(plan);
      r.add('design-plan.md: style fits the level, or the plan says how it is adapted', fits || explained ? 'PASS' : 'WARN', fits ? '' : 'SS-' + st + ' is rated L' + lo + (hi !== lo ? ' to L' + hi : '') + ', the plan says L' + lv + ': write how the style is calmed down or raised (the level decides motion and weight, the style decides what is shown)');
    }
    const n = new Set((part(plan, 'Color') || '').replace(/^.*\btints?\b.*$/gim, '').match(/#[0-9a-f]{6}\b/gi)?.map(x => x.toLowerCase())).size;
    r.add('design-plan.md: 4 to 6 colors', n >= 4 && n <= 6 ? 'PASS' : n >= 3 && n <= 8 ? 'WARN' : 'FAIL', n + ' hex values, without lines that name tints');
    r.add('design-plan.md: wireframe', /```[\s\S]{40,}?```/.test(plan) && !/<ASCII sketch>/.test(plan), 'a code block with a sketch per key scene');
    // The labels above the sketches, such as "HERO, PHONE 390". Lines of the drawing itself are left out.
    const sketches = plan.split(/^##\s+[^\n]*wireframe[^\n]*$/im)[1]?.split(/^##\s/m)[0] || '', labels = [...sketches.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map(m => m[1]).join('\n').split('\n').concat(sketches.split('\n').filter(l => /^(#|\*\*)|:\s*$/.test(l))).filter(l => !/[|+]/.test(l)).join('\n');
    if (/```/.test(sketches) && !/<ASCII sketch>/.test(sketches)) {
      const phone = labels.search(/\b(phone|mobile|390)\b/i), desk = labels.search(/\b(desktop|1440)\b/i);
      r.add('design-plan.md: the phone is sketched first', phone < 0 ? 'FAIL' : desk >= 0 && desk < phone && !desktopFirst ? 'WARN' : 'PASS', phone < 0 ? 'no sketch is labelled "PHONE 390"' : desk >= 0 && desk < phone && !desktopFirst ? 'the desktop sketch comes first. Draw the phone, then adapt it' : '');
    }
    r.add('design-plan.md: reduced motion is planned', /reduced motion/i.test(plan));
  }
}
r.print();
if (opts.json) writeJson(opts.json, { dir, mode, checks: r.checks });
process.exit(r.exitCode);
