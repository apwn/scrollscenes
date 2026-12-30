#!/usr/bin/env node
// plan-check.mjs - check the plan files before writing page code (end of Step 5).
//
// Usage:
//   node plan-check.mjs <project-dir> [--mode <polish|upgrade|overhaul|new>] [--json <file>]
//
// <project-dir> holds intake.md, brand.md, story.md, copy.md and design-plan.md, usually scrollscenes/.
// The mode is read from intake.md unless you pass it. Polish needs only intake.md, brand.md and a
// short design-plan.md. The script finds missing and unfilled parts. It cannot judge a story.
// Exit code 0 = complete, 1 = something is missing, 2 = error.
import fs from 'node:fs';
import path from 'node:path';
import { Report, contrast, fatal, parse, parseColor, writeJson } from './lib/common.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--mode', '--json'], min: 1 });
const dir = pos[0];
if (!fs.existsSync(dir)) fatal('folder not found: ' + dir);
const read = f => { const p = path.join(dir, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
const r = new Report('Plan check: ' + dir);

/** Text that is still a template: empty, TODO, or a <placeholder>. HTML tags such as <h1> are fine. */
const unfilled = s => { const t = (s || '').replace(/`[^`]*`/g, 'x').trim(); return !t || /\bTODO\b/.test(t) || /<(?!\/?(h[1-6]|p|a|b|i|em|br|main|section|picture|details|summary|button|form|input|svg|img|video|canvas|title|meta|link)\b)[^<>]{2,}>/i.test(t) || /^(\.\.\.|-|tbd)$/i.test(t); };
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

need('intake.md', intake, [['Goal', 'what gets better'], ['Action', 'the one conversion action, in the words of the button'], ['Scope', 'pages or sections'], ...(small ? [['Must stay', 'what may not change']] : [['They came because', 'why visitors arrive'], ['They doubt', 'their objections'], ['They act now because', 'why now']])]);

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

need('design-plan.md', plan, [['Level', 'L1 to L5 and why'], ['Signature move', '"Only <brand> could do this, because..."'], ...(small ? [] : [['Style', 'SS-NN and why'], ['Quiet parts', 'what stays plain'], ['Color', 'four to six named values'], ['Type', 'type roles'], ['Generic-default review', 'the three answers']])]);
if (plan) {
  r.add('design-plan.md: level is L1 to L5', /\bL[1-5]\b/.test(part(plan, 'Level') || ''));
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
    r.add('design-plan.md: reduced motion is planned', /reduced motion/i.test(plan));
  }
}
r.print();
if (opts.json) writeJson(opts.json, { dir, mode, checks: r.checks });
process.exit(r.exitCode);
