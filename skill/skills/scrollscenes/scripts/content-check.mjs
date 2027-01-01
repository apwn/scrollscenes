#!/usr/bin/env node
// content-check.mjs - is the page asking once, and was its copy written for this subject? (Step 8, and before any batch of content ships)
//
// Usage:
//   node content-check.mjs <url or built folder> --cta "<button text>"    the page, and the text of every page in the folder
//   node content-check.mjs <file.json|file.md|file.txt> [more files]      generated or batch-written content, before it is published
// Options:
//   --cta "<text>"   the main action. Several labels with commas. Without it the first button below the headline is taken
//   --fields <a,b>   JSON files: read only these fields, for example what_to_steal,description. Sizes are then not compared
//   --json <file>    also write the result as JSON
//
// Checks, each with the id to use in a waiver:
//   single-ask        one loud ask (button or form) in one place, and at most one quiet text link that repeats it. Links in the footer are free
//   template-prefix   three or more texts of one kind, and a tenth of them, open with the same words or label; descriptions also end alike
//   same-description  two pages share a meta description
//   measured-advice   "Type ratio: 64 px desktop H1", "Scroll mechanics: ...": a measured value sold as a tip
//   wrong-claim       "No explicit button detected", "undefined px", an H1 size for a record without an H1. Must-pass
//   value-mismatch    an H1 size in the text that is not among the measured ones of the same JSON record
//   sample-length     a sample issue or article is under 3 phone screens at 390 px. Mark the section with data-sample if its heading does not say so
//   sample-link       it links to the full one
// Text inside data-exhibit and data-mockup is skipped. It reads English best, and cannot tell a good line from a dull one.
// Exit code 0 = no FAIL, 1 = FAIL, 2 = error.
import fs from 'node:fs';
import path from 'node:path';
import { DESKTOP, MOBILE, Report, fatal, labels, launch, parse, toUrl, visit, writeJson } from './lib/common.mjs';
import { findAsks, findSamples, judgeAsks, judgeSamples, judgeText, readHtml, readJson } from './lib/content.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--cta', '--fields', '--json'], min: 1 });
const units = [], entries = [], isText = s => !/^https?:/i.test(s) && /\.(json|md|txt)$/i.test(s), targets = pos.filter(s => !isText(s)), MAX = 300;
for (const f of pos) if (!/^https?:/i.test(f) && !fs.existsSync(f)) fatal('not found: ' + f);
for (const f of pos.filter(isText)) {
  const text = fs.readFileSync(f, 'utf8'), name = path.basename(f);
  if (/\.json$/i.test(f)) { let data; try { data = JSON.parse(text); } catch (e) { fatal(`${f} is not valid JSON: ${e.message}`); } const r = readJson(data, name, labels(opts.fields)); units.push(...r.units); entries.push(...r.entries); }
  else text.split('\n').forEach((l, i) => units.push({ text: l.replace(/^\s*([-*+>]|\d+[.)]|#+)\s+/, ''), group: `${name} ${/^\s*#/.test(l) ? 'headings' : /^\s*([-*+]|\d+[.)])\s/.test(l) ? 'list items' : 'lines'}`, where: `${name}:${i + 1}` }));
}
const r = new Report('Content check: ' + pos.join(', ')), asks = {}; let samples = [];
if (targets.length) {
  const browser = await launch();
  try {
    const reader = await (await browser.newContext()).newPage(), seen = new Set();
    for (const t of targets) {
      const url = await toUrl(t), local = !/^https?:/i.test(t), root = local && fs.statSync(t).isDirectory() ? t : null, pages = [];
      const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { if (e.name.startsWith('.') || e.name === 'node_modules') continue; const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.html?$/i.test(e.name)) pages.push([path.relative(root, f), () => fs.readFileSync(f, 'utf8')]); } };
      if (root) walk(root); else pages.push([local ? path.basename(t) : new URL(url).pathname, async () => (await fetch(url)).text()]);
      if (pages.length > MAX) r.add('every page was read', 'NOTE', `the first ${MAX} of ${pages.length}`);
      for (const [name, get] of pages.slice(0, MAX)) {
        const { description, texts } = await reader.evaluate(readHtml, await get());
        if (description) units.push({ text: description, group: 'meta description', where: name });
        // A line that stands on many pages word for word belongs to the layout.
        for (const x of texts) { if (seen.has(x.text)) continue; seen.add(x.text); units.push({ text: x.text, group: x.kind, where: name }); }
      }
      if (root && !fs.existsSync(path.join(root, 'index.html'))) { r.add('the page', 'NOTE', `no index.html in ${t}, so only the text was read`); continue; }
      for (const [k, d] of [['desktop', DESKTOP], ['phone', MOBILE]]) {
        const p = await (await browser.newContext({ ...d, reducedMotion: 'reduce' })).newPage(); await visit(p, url, 400);
        if (k === 'phone') samples.push(...(await p.evaluate(findSamples))); // before the FAQ is opened
        const a = judgeAsks(await p.evaluate(findAsks, labels(opts.cta))), rank = s => ['NOTE', 'PASS', 'WARN'].indexOf(s); if (!asks[t] || rank(a.status) > rank(asks[t].status)) asks[t] = { ...a, detail: a.status === 'WARN' ? `${k}: ${a.detail}` : a.detail };
      }
      r.add(asks[t].name, asks[t].status, asks[t].detail);
    }
  } catch (e) { console.error('ERROR: ' + e.message); await browser.close(); process.exit(2); }
  await browser.close();
}
for (const c of [...judgeSamples(samples), ...judgeText(units, entries)]) r.add(c.name, c.status, c.detail);
r.print();
if (opts.json) writeJson(opts.json, { target: pos, cta: opts.cta || null, asks, samples, texts: units.length, checks: r.checks });
process.exit(r.exitCode);
