#!/usr/bin/env node
// brand-match.mjs - compare a built page with the brand it should belong to (Step 8).
//
// Usage:
//   node brand-match.mjs <built-url or index.html> --brand <brand.md|brand.json> --out <dir>
//                        [--before <old-url or index.html>] [--json <file>]
//
// Use brand.md when it exists: it is the reviewed sheet. brand.json is the raw audit.
// With --before it also writes before-after.jpg, old page beside new page on desktop and mobile.
//
// FAIL: the headline font differs, or the accent color is missing.
// WARN: body font, other colors, button color, radii or name differ. Fix them, or note why in brand.md.
// Without --brand-* values in brand.md, clear values from its prose are used, then the CSS of the built page.
// Such values are partly guessed, so a miss is a WARN at most, and a match with the page's own CSS is a NOTE.
// Exit code 0 = no FAIL, 1 = FAIL, 2 = error.
import fs from 'node:fs';
import path from 'node:path';
import { DESKTOP, MOBILE, Report, deltaE, launch, paintedColors, parse, parseColor, scrollThrough, sheet, toUrl, visit, writeJson } from './lib/common.mjs';
import { collect, roles } from './lib/probe.mjs';
import { brandOrigin, isFallback, readBrand } from './lib/brand.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--brand', '--out', '--before', '--json'], min: 1 });
if (!opts.brand) { console.error('ERROR: --brand is required'); process.exit(2); }
const url = await toUrl(pos[0]), brand = await readBrand(opts.brand, url), out = path.resolve(opts.out || 'qa');
fs.mkdirSync(out, { recursive: true });
const browser = await launch();
const shot = async (u, device) => { const p = await (await browser.newContext(device)).newPage(); await visit(p, u, 2500); /* entrances are over by then */ const png = await p.screenshot({ type: 'jpeg', quality: 85 }); await p.context().close(); return png; };
let d, built, painted;
try {
  const page = await (await browser.newContext({ ...DESKTOP, reducedMotion: 'reduce' })).newPage();
  await visit(page, url); await scrollThrough(page);
  d = await page.evaluate(collect); built = await roles(page, d);
  painted = await paintedColors(browser, await page.screenshot({ fullPage: true }), 30);
  if (opts.before) {
    const b = await toUrl(opts.before), [bd, ad, bm, am] = await Promise.all([shot(b, DESKTOP), shot(url, DESKTOP), shot(b, MOBILE), shot(url, MOBILE)]);
    const c = (label, png, width) => ({ label, png, width, type: 'jpeg' });
    await sheet(browser, [[c('Before', bd, 760), c('After', ad, 760)], [c('Before', bm, 300), c('After', am, 300)]], path.join(out, 'before-after.jpg'));
  }
} catch (e) { console.error('ERROR: ' + e.message); await browser.close(); process.exit(2); }
await browser.close();

const r = new Report(`Brand match: ${url} against ${brand.name || opts.brand}\n  Brand values: ${brandOrigin(brand)}`);
/** A brand value that was not a token cannot fail the page, and the page's own CSS cannot prove a match. */
const add = (key, label, status, detail) => {
  const own = brand.origin?.[key] === 'built CSS';
  r.add(label, isFallback(brand) && status === 'FAIL' ? 'WARN' : own && status === 'PASS' ? 'NOTE' : status, detail + (own ? ". The value was read from this page's own CSS" + (status === 'PASS' ? ', so this proves no match' : '') : ''));
};
if (isFallback(brand)) r.add('brand.md has --brand-* values', 'WARN', `${brandOrigin(brand)}. Add the CSS block from brand-template.md for the full check`);
const norm = s => (s || '').toLowerCase().replace(/\b(variable|vf|subset|latin)\b/g, '').replace(/[^a-z0-9]/g, '');
const same = (a, b) => norm(a) && norm(b) && (norm(a).startsWith(norm(b)) || norm(b).startsWith(norm(a)));
const generic = f => /^(system-ui|-apple-system|ui-|sans-serif|serif|monospace|blinkmacsystemfont)/i.test(f || '');
const font = (key, label, want, wantDrawn, asked, drawn, hard) => {
  if (!want) return add(key, label, 'WARN', 'the brand sheet names no font');
  const got = (asked || '').split(',')[0].replace(/["']/g, '').trim();
  const asks = same(got, want);
  const loaded = asks && (d.fontsLoaded || []).some(f => same(f, want));
  const draws = generic(want) || same(drawn, want) || same(drawn, wantDrawn) || (loaded && !!drawn);
  add(key, label, asks && draws ? 'PASS' : hard ? 'FAIL' : 'WARN', asks && !draws ? `CSS asks for ${want}, but the browser drew ${drawn}: the font file is not loading` : `brand ${want}, page ${got || 'none'}`);
};
font('display', 'headline font', brand.display, brand.drawn.h1, d.type.h1?.family, built.fonts.rendered.h1?.family, true);
font('body', 'body font', brand.body, brand.drawn.body, d.type.body?.family, built.fonts.rendered.body?.family, false);

const seen = [...d.backgrounds, ...d.textColors, ...d.borders].map(x => parseColor(x.value)).filter(c => c && c[3] > 0.5).concat(painted.map(p => parseColor(p.hex)), d.buttons.map(b => parseColor(b.background)).filter(c => c && c[3] > 0.5));
const color = (key, label, status) => {
  const want = parseColor(brand.colors[key]);
  if (!want) return;
  const best = Math.min(...seen.map(c => deltaE(c, want)));
  add(key, label, best < 3 ? 'PASS' : status, `${brand.colors[key]}, nearest on the page ${best.toFixed(1)} away` + (best < 3 ? '' : ' (3 or less counts as the same)'));
};
color('accent', 'accent color is used', 'FAIL');
color('bg', 'background color is used', 'WARN'); color('ink', 'ink color is used', 'WARN'); color('dark', 'dark ground is used', 'WARN');

if (brand.colors.accent && d.buttons.length) {
  const a = parseColor(brand.colors.accent), hit = d.buttons.find(b => { const c = parseColor(b.background); return c && c[3] > 0.5 && deltaE(c, a) < 3; });
  add('accent', 'main button uses the accent', hit ? 'PASS' : 'WARN', hit ? `"${hit.text}"` : `buttons are ${[...new Set(d.buttons.map(b => b.background))].slice(0, 3).join(', ')}`);
}
const radius = (label, want, got) => {
  if (!want || !got || /var|clamp/.test(want)) return;
  const px = s => (/%/.test(s) ? 999 : parseFloat(s) || 0), a = px(want), b = px(got);
  r.add(label, Math.abs(a - b) <= 2 || (a >= 40 && b >= 40) ? 'PASS' : 'WARN', `brand ${want}, page ${got}`);
};
radius('button radius', brand.radius.button, built.radius.button); radius('card radius', brand.radius.card, built.radius.card);

if (brand.name) {
  const top = (d.logo.text + ' ' + d.logo.images.map(i => i.alt + ' ' + i.src).join(' '));
  r.add('brand name or logo in the header', norm(top).includes(norm(brand.name)) ? 'PASS' : 'WARN', d.logo.text || d.logo.images.map(i => i.alt).filter(Boolean).join(', ') || 'nothing found');
}
r.print();
if (opts.before) console.log('Look at ' + path.join(path.relative(process.cwd(), out), 'before-after.jpg') + ' and ask: could another brand use this page unchanged?');
writeJson(opts.json || path.join(out, 'brand-match.json'), { url, brand, page: { fonts: built.fonts, colors: built.colors, radius: built.radius }, checks: r.checks });
process.exit(r.exitCode);
