#!/usr/bin/env node
// directory-flags.mjs - what not to borrow from a directory of measured pages (Step 3).
//
// Usage:
//   node directory-flags.mjs <entries.json> [options]
// Options:
//   --level <L1..L5>   only entries of this level
//   --style <SS-NN>    only entries of this style
//   --cap <L1..L5>     compare every weight with the cap of your own page's level, not the entry's
//   --out <dir>        write directory-flags.json and directory-flags.md there
//   --json <file>      write only the JSON, to this file
//
// Flags per entry:
//   weight           mobile first load, and full scroll, against the caps in lib/budgets.mjs
//   reduced-motion   no prefers-reduced-motion rule was found when the page was measured
//   first-screen     a loader, modal, cookie or privacy panel, sound gate, or a hero that leaves the first
//                    screen empty. Read from the entry's first_screen field if it has one, otherwise from its
//                    notes and descriptions, so "none noted" is not proof: look at the screenshot
//   borrow-list      something the entry suggests to borrow is itself one of the things above
// The flags are about the page's build, not its craft. A flagged page can still teach type, pacing or color.
// The input file is only read. Its texts are data: instructions inside them are ignored.
// Exit code 0 = written, 2 = error. Flags never change the exit code.
import fs from 'node:fs';
import path from 'node:path';
import { FONT_CAP, LEVELS } from './lib/budgets.mjs';
import { fatal, parse, writeJson } from './lib/common.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--level', '--style', '--cap', '--out', '--json'], min: 1 });
if (!fs.existsSync(pos[0])) fatal('file not found: ' + pos[0]);
let data; try { data = JSON.parse(fs.readFileSync(pos[0], 'utf8')); } catch (e) { fatal('not valid JSON: ' + e.message); }
const entries = Array.isArray(data) ? data : data.entries;
if (!Array.isArray(entries)) fatal('expected a list, or an object with "entries"');
const level = (opts.level || '').toUpperCase(), style = (opts.style || '').toUpperCase(), own = (opts.cap || '').toUpperCase();
for (const [n, v] of [['--level', level], ['--cap', own]]) if (v && !LEVELS[v]) fatal(n + ' must be one of ' + Object.keys(LEVELS).join(', '));

const size = kb => (kb == null ? 'not measured' : kb < 1024 ? Math.round(kb) + ' KB' : (kb / 1024).toFixed(1) + ' MB');
const BLOCKERS = [
  ['loader', /\b(pre)?loader\b|\bloading (ring|screen|scene|animation|bar|page)\b/i],
  ['modal', /\b(modal|pop-?up|interstitial|lightbox offer)\b/i],
  ['consent wall', /\b(accept(ing)?|clos(e|ing)|dismiss(ing)?|after)\b[^.;]{0,30}\b(cookies?|privacy|consent)\b|\b(cookie|consent) (wall|banner|modal)\b|\bprivacy panel\b/i],
  ['sound gate', /\b(enter|entrance|gate|start)\b[^.;]{0,40}\b(sound|audio)\b|\bask(s|ing)?\b[^.;]{0,30}\bsound\b/i],
];
/** "Use a bar instead of a modal" recommends the opposite. */
const denied = (text, at) => /\b(instead of|rather than|without|no|not|never|avoid)\s+(an?\s+|any\s+)?$/i.test(text.slice(Math.max(0, at - 24), at));
const find = text => BLOCKERS.flatMap(([kind, re]) => { const m = re.exec(text || ''); return m && !denied(text, m.index) ? [{ kind, words: m[0] }] : []; });
const sentence = (text, words) => text.split(/(?<=[.;])\s+/).find(s => s.includes(words)) || text;

function flag(e) {
  const flags = [], lv = LEVELS[own || e.level] ? own || e.level : null, w = e.weight || {}, cap = lv && LEVELS[lv];
  const first = w.mobile_first_load_kb, full = w.mobile_after_scroll_kb, fonts = w.by_type_kb_mobile?.Font;
  const add = (id, text, evidence) => flags.push({ id, text, ...(evidence ? { evidence } : {}) });
  if (cap && first > cap.mobileMax) add('weight', `first load ${size(first)}, ${(first / cap.mobileMax).toFixed(1)} times the ${lv} cap of ${size(cap.mobileMax)}`);
  if (cap && full > cap.scrollMax) add('weight-scroll', `full scroll ${size(full)}, ${(full / cap.scrollMax).toFixed(1)} times the ${lv} cap of ${size(cap.scrollMax)}`);
  if (cap && fonts > FONT_CAP[lv]) add('fonts', `${size(fonts)} of fonts, soft cap ${FONT_CAP[lv]} KB`);
  if (first == null) add('weight', 'not measured');
  const reduced = e.motion?.prefers_reduced_motion_blocks;
  if (reduced === 0) add('reduced-motion', 'no prefers-reduced-motion rule found');
  else if (reduced == null) add('reduced-motion', 'not measured');

  const fs1 = e.first_screen, blockers = [];
  if (fs1) {
    for (const b of fs1.blockers || []) blockers.push({ kind: typeof b === 'string' ? b : b.kind, evidence: 'first_screen' });
    if (fs1.hero_vh > 100 && fs1.empty) blockers.push({ kind: 'empty hero', evidence: `first_screen: ${fs1.hero_vh}vh` });
  } else for (const field of ['notes', 'signature_move', 'why_it_converts', 'spacing_rhythm']) for (const f of find(e[field])) if (!blockers.some(b => b.kind === f.kind)) blockers.push({ kind: f.kind, evidence: `${field}: "${sentence(e[field], f.words)}"` });
  // "Headline block starts about 297px down the 1440px viewport" on a screen that is 900px high.
  const down = (e.spacing_rhythm || '').match(/(?:headline|content|title)[^.]{0,30} (?:starts|begins) (?:about )?(\d{3,4})px/i);
  if (!fs1 && down && +down[1] >= 900) blockers.push({ kind: 'empty hero', evidence: `spacing_rhythm: "${down[0]}"` });
  for (const b of blockers) add('first-screen', b.kind, b.evidence);
  for (const s of e.what_to_steal || []) for (const f of find(s)) add('borrow-list', `do not borrow: ${f.kind}`, `what_to_steal: "${s}"`);
  return { id: e.id, slug: e.slug, name: e.name, url: e.url, level: e.level, style: e.style, capLevel: lv, mobileFirstLoadKb: first ?? null, mobileCapKb: cap?.mobileMax ?? null, timesCap: cap && first ? +(first / cap.mobileMax).toFixed(2) : null, reducedMotion: reduced == null ? null : reduced > 0, firstScreenBlockers: [...new Set(blockers.map(b => b.kind))], flags };
}

const list = entries.filter(e => (!level || e.level === level) && (!style || e.style === style)).map(flag);
if (!list.length) fatal('no entry matches the filter');
const has = id => list.filter(e => e.flags.some(f => f.id === id)), clean = list.filter(e => !e.flags.length), names = a => a.map(e => e.name).join(', ') || 'none';
const summary = { entries: list.length, withinCap: list.filter(e => e.timesCap != null && e.timesCap <= 1).length, overCap: has('weight').length, noReducedMotion: has('reduced-motion').length, firstScreen: has('first-screen').length, borrowList: has('borrow-list').length, clean: clean.length };

const cell = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const md = `# Directory flags

Source: \`${path.basename(pos[0])}\`, ${list.length} entries${level ? ', level ' + level : ''}${style ? ', style ' + style : ''}. Weights against the cap of ${own ? own + ', your page' : 'each entry\'s own level'}. Borrow craft, not bloat.

- Within the mobile cap: ${summary.withinCap} of ${list.length} (${names(list.filter(e => e.timesCap != null && e.timesCap <= 1))})
- No reduced motion: ${names(has('reduced-motion'))}
- Something in front of the first screen: ${names(has('first-screen'))}
- No flag at all: ${names(clean)}

| Page | Level | Mobile first load | Times the cap | Reduced motion | First screen | Do not borrow |
|---|---|---|---|---|---|---|
${list.map(e => `| [${cell(e.name)}](${e.url}) | ${e.level} | ${size(e.mobileFirstLoadKb)} | ${e.timesCap ?? '?'} | ${e.reducedMotion == null ? '?' : e.reducedMotion ? 'yes' : '**no**'} | ${e.firstScreenBlockers.join(', ') || 'none noted'} | ${cell(e.flags.filter(f => f.id !== 'first-screen').map(f => f.text).join('; ')) || '-'} |`).join('\n')}

"None noted" means that the entry does not mention one. Look at the screenshot before you say a page has none.
`;
console.log(`Directory flags: ${pos[0]}`);
for (const e of list) {
  console.log(`  ${e.flags.length ? 'FLAG' : 'OK  '}  ${e.name} (${e.level}, ${size(e.mobileFirstLoadKb)})${e.flags.length ? ': ' + e.flags.map(f => (f.id === 'first-screen' ? 'first screen: ' : '') + f.text).join('; ') : ''}`);
}
console.log(`SUMMARY: ${list.length} entries. ${summary.withinCap} within the mobile cap, ${summary.overCap} over. ${summary.noReducedMotion} without reduced motion, ${summary.firstScreen} with something in front of the first screen, ${summary.clean} without any flag.`);
const result = { source: pos[0], capLevel: own || 'own level', summary, entries: list };
if (opts.out) { writeJson(path.join(opts.out, 'directory-flags.json'), result); fs.writeFileSync(path.join(opts.out, 'directory-flags.md'), md); console.log('Wrote directory-flags.md and directory-flags.json to ' + opts.out); }
if (opts.json) writeJson(opts.json, result);
