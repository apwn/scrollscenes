#!/usr/bin/env node
// anti-slop-check.mjs - list detectable signs of a generic, machine-made design.
//
// Usage:
//   node anti-slop-check.mjs <url or index.html> [--brand brand.json|brand.md] [--json <file>]
//
// Findings are WARN, because a pattern can be right for a page. Patterns that the brand itself uses
// are WAIVED: brand.json lists them under "tells", brand.md on its "Allowed patterns:" line.
// The default headline font is check 5 of craft-lint.mjs. Only placeholder copy is a FAIL. What to do about each one: references/anti-slop.md
// Exit code 0 = no FAIL, 1 = placeholder copy found, 2 = error.
import { DESKTOP, Report, launch, parse, scrollThrough, toUrl, visit, writeJson } from './lib/common.mjs';
import { hiddenReveals, tells } from './lib/probe.mjs';
import { brandOrigin, isFallback, readBrand } from './lib/brand.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--brand', '--json'], min: 1 });
const url = await toUrl(pos[0]), brand = opts.brand ? await readBrand(opts.brand, url) : null, allowed = brand?.allowed || [];
const NAMES = {
  'eyebrow-caps': 'small all-caps label above headings', 'numbered-labels': '01 / 02 / 03 labels', 'accent-word-headline': 'one accented word or phrase in a headline', 'arrow-buttons': 'arrows at the end of buttons or links',
  'middle-dot-meta': 'meta lines joined with middle dots', 'identical-cards': 'grid of identical rounded cards', 'purple-gradient': 'purple gradient', 'gradient-text': 'gradient-filled text', 'glass-panels': 'glass panels', 'emoji-icons': 'emoji used as icons',
  'everything-centered': 'every section is centered', 'stock-phrases': 'stock marketing phrases', 'placeholder-copy': 'placeholder copy', 'reveal-everywhere': 'the same fade-and-slide on most sections',
};
const browser = await launch();
let found;
try {
  const page = await (await browser.newContext(DESKTOP)).newPage();
  await visit(page, url);
  const rev = await page.evaluate(hiddenReveals);
  await scrollThrough(page);
  found = await page.evaluate(tells);
  if (rev.sections >= 4) found['reveal-everywhere'] = { count: rev.count, examples: [rev.sections + ' sections start faded and shifted'] };
} catch (e) { console.error('ERROR: ' + e.message); await browser.close(); process.exit(2); }
await browser.close();
const r = new Report('Generic-design check: ' + url + (brand ? '\n  Brand values: ' + brandOrigin(brand) : ''));
for (const [id, name] of Object.entries(NAMES)) {
  const f = found[id];
  if (!f) continue;
  const detail = `${f.count} found, for example "${f.examples.join('", "')}"`;
  r.add(`${name} [${id}]`, id === 'placeholder-copy' ? 'FAIL' : allowed.includes(id) ? 'WAIVED' : 'WARN', allowed.includes(id) ? 'the brand uses it (allowed patterns in the brand file)' : detail);
}
if (!r.checks.length) r.add('no detectable patterns', 'PASS', 'still answer the uniqueness gate by eye');
if (isFallback(brand)) r.add('brand.md has --brand-* values', 'NOTE', `${brandOrigin(brand)}. This check only uses the "Allowed patterns:" line`);
r.print();
if (opts.json) writeJson(opts.json, { url, ...(brand ? { brandFrom: brand.from } : {}), allowed, found, checks: r.checks });
process.exit(r.exitCode);
