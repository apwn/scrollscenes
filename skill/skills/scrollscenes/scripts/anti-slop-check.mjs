#!/usr/bin/env node
// anti-slop-check.mjs - list detectable signs of a generic, machine-made design.
//
// Usage:
//   node anti-slop-check.mjs <url or index.html> [--brand brand.json|brand.md] [--json <file>]
//
// Findings are WARN, because a pattern can be right for a page. Patterns that the brand itself uses
// are WAIVED: brand.json lists them under "tells", brand.md on its "Allowed patterns:" line.
// Elements inside data-exhibit are skipped: a "before" or a bad example shown on purpose. The report says how much
// of the page that is, so nothing hides behind the marker. data-diagram marks a large SVG that is a chart or diagram.
// The default headline font is check 5 of craft-lint.mjs. Only placeholder copy is a FAIL. What to do about each one: references/anti-slop.md
// Exit code 0 = no FAIL, 1 = placeholder copy found, 2 = error.
import { DESKTOP, Report, deltaE, launch, parse, parseColor, scrollThrough, toUrl, visit, writeJson } from './lib/common.mjs';
import { hiddenReveals, tells } from './lib/probe.mjs';
import { brandOrigin, isFallback, readBrand } from './lib/brand.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--brand', '--json'], min: 1 });
const url = await toUrl(pos[0]), brand = opts.brand ? await readBrand(opts.brand, url) : null, allowed = brand?.allowed || [];
const NAMES = {
  'eyebrow-caps': 'small all-caps label above headings', 'numbered-labels': '01 / 02 / 03 labels', 'accent-word-headline': 'one accented word or phrase in a headline', 'arrow-buttons': 'arrows at the end of buttons or links',
  'middle-dot-meta': 'meta lines joined with middle dots', 'identical-cards': 'grid of identical rounded cards', 'purple-gradient': 'purple gradient', 'gradient-text': 'gradient-filled text', 'glass-panels': 'glass panels', 'emoji-icons': 'emoji used as icons',
  'everything-centered': 'every section is centered', 'stock-phrases': 'stock marketing phrases', 'placeholder-copy': 'placeholder copy', 'reveal-everywhere': 'the same fade-and-slide on most sections',
  'pulsing-dot': 'small dot that pulses forever', 'edge-stripe': 'colored stripe on one side of a card', 'icon-tile': 'icon in a tinted square over every heading', 'blurred-blob': 'blurred color blob', 'default-accent': 'button color of a component kit',
  'staccato-slogan': 'slogan of one-word sentences', 'narrated-ui': 'copy that explains the interface', 'stand-in-content': 'stand-in people, companies or pictures',
  'svg-scenery': 'large scenery drawn as flat SVG',
};
const ADVICE = { 'svg-scenery': '. For L3 to L5 use a photograph or a generated image (asset-pipeline.md). A chart or diagram gets data-diagram' };
const browser = await launch();
let found, exhibits;
try {
  const page = await (await browser.newContext(DESKTOP)).newPage();
  await visit(page, url);
  const rev = await page.evaluate(hiddenReveals);
  await scrollThrough(page);
  found = await page.evaluate(tells);
  exhibits = await page.evaluate(() => { const list = [...document.querySelectorAll('[data-exhibit]')].filter(e => !e.parentElement.closest('[data-exhibit]')), area = e => { const b = e.getBoundingClientRect(); return b.width * b.height; }; return { count: list.length, share: Math.min(100, Math.round((list.reduce((a, e) => a + area(e), 0) / (document.documentElement.scrollWidth * document.documentElement.scrollHeight)) * 100)) }; });
  if (rev.sections >= 4) found['reveal-everywhere'] = { count: rev.count, examples: [rev.sections + ' sections start faded and shifted'] };
  // The color of a kit is fine when it is the brand's own.
  const mine = Object.values(brand?.colors || {}).map(parseColor).filter(Boolean), kit = found['default-accent'];
  if (kit && mine.some(c => deltaE(c, parseColor(kit.examples[0].slice(0, 7))) < 2)) delete found['default-accent'];
} catch (e) { console.error('ERROR: ' + e.message); await browser.close(); process.exit(2); }
await browser.close();
const r = new Report('Generic-design check: ' + url + (brand ? '\n  Brand values: ' + brandOrigin(brand) : ''));
for (const [id, name] of Object.entries(NAMES)) {
  const f = found[id];
  if (!f) continue;
  const detail = `${f.count} found, for example "${f.examples.join('", "')}"${ADVICE[id] || ''}`;
  r.add(`${name} [${id}]`, id === 'placeholder-copy' ? 'FAIL' : allowed.includes(id) ? 'WAIVED' : 'WARN', allowed.includes(id) ? 'the brand uses it (allowed patterns in the brand file)' : detail);
}
if (!r.checks.length) r.add('no detectable patterns', 'PASS', 'still answer the uniqueness gate by eye');
if (exhibits.count) r.add('exhibits were skipped', exhibits.share > 40 ? 'WARN' : 'NOTE', `${exhibits.count} data-exhibit, ${exhibits.share}% of the page${exhibits.share > 40 ? '. That is most of the page: mark only the example itself' : ''}`);
if (isFallback(brand)) r.add('brand.md has --brand-* values', 'NOTE', `${brandOrigin(brand)}. This check only uses the "Allowed patterns:" line`);
r.print();
if (opts.json) writeJson(opts.json, { url, ...(brand ? { brandFrom: brand.from } : {}), allowed, found, exhibits, checks: r.checks });
process.exit(r.exitCode);
