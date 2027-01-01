#!/usr/bin/env node
// brand-audit.mjs - read a site's real brand from the rendered page (Step 2).
//
// Usage:
//   node brand-audit.mjs <url or index.html> --out <dir> [--name "<brand>"]
//
// Writes to <dir>:
//   brand.json     measured values and the roles guessed from them
//   brand.md       a draft brand sheet; lines marked TODO need your judgment
//   desktop.png, mobile.png       first screens (1440x900, 390x844)
//   desktop-full.png              the whole page
//
// The roles (background, ink, accent...) are guesses. Check each one against the screenshots.
// Exit code 0 = written, 2 = error.
import fs from 'node:fs';
import path from 'node:path';
import { DESKTOP, MOBILE, contrast, launch, paintedColors, parse, parseColor, scrollThrough, toUrl, visit, writeJson } from './lib/common.mjs';
import { collect, roles, tells } from './lib/probe.mjs';
import { UNCHOSEN } from './lib/craft.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--out', '--name'], min: 1 });
const url = await toUrl(pos[0]), out = path.resolve(opts.out || 'scrollscenes');
fs.mkdirSync(out, { recursive: true });
const keep = path.join(out, 'brand.md');
const mdFile = fs.existsSync(keep) ? path.join(out, 'brand.draft.md') : keep; // never overwrite an edited sheet

const browser = await launch();
const data = {}; let painted, brand, found, darkMode, declared = [];
try {
  await Promise.all([['desktop', DESKTOP], ['mobile', MOBILE]].map(async ([name, device]) => {
    const page = await (await browser.newContext(device)).newPage();
    await visit(page, url);
    await page.screenshot({ path: path.join(out, name + '.png') });
    await scrollThrough(page);
    data[name] = await page.evaluate(collect);
    if (name === 'desktop') {
      brand = await roles(page, data.desktop);
      found = await page.evaluate(tells, UNCHOSEN);
      painted = await paintedColors(browser, await page.screenshot({ path: path.join(out, 'desktop-full.png'), fullPage: true }));
      declared = await page.evaluate(() => { const out = []; for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch { continue; } for (const r of rules) { if (!r.style) continue; for (const n of r.style) if (n.startsWith('--')) { const v = r.style.getPropertyValue(n).trim(); if (/^#[0-9a-f]{3,8}$/i.test(v) || /^(rgb|hsl)a?\(/i.test(v)) out.push(n + ': ' + v); } } } return [...new Set(out)]; });
      await page.emulateMedia({ colorScheme: 'dark' }); await page.waitForTimeout(300);
      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor + getComputedStyle(document.documentElement).backgroundColor);
      await page.emulateMedia({ colorScheme: 'light' }); await page.waitForTimeout(300);
      darkMode = bg !== await page.evaluate(() => getComputedStyle(document.body).backgroundColor + getComputedStyle(document.documentElement).backgroundColor);
    }
    await page.context().close();
  }));
} catch (e) { console.error('ERROR: ' + e.message); await browser.close(); process.exit(2); }
await browser.close();
if (opts.name) brand.name = opts.name;

const D = data.desktop, M = data.mobile, C = brand.colors;
const date = new Date().toISOString().slice(0, 10);
writeJson(path.join(out, 'brand.json'), { url: pos[0], date, brand, painted, hasDarkTheme: darkMode, tells: Object.keys(found), desktop: D, mobile: M });

const v = x => (x == null || x === '' ? 'TODO' : x);
const ratio = (a, b) => (a && b ? contrast(parseColor(a), parseColor(b)).toFixed(1) + ':1' : 'n/a');
const size = t => (t ? `${t.size} / ${t.lineHeight}` : '-');
const row = (label, k) => { const t = D.type[k], m = M.type[k]; return `| ${label} | ${t ? t.family.split(',')[0].replace(/["']/g, '') + ' ' + t.weight : 'not on the page'} | ${size(t)} | ${size(m)} | ${t ? t.letterSpacing + (t.textTransform !== 'none' ? ', ' + t.textTransform : '') : '-'} |`; };
const topVals = (a, n = 4) => a.slice(0, n).map(x => '`' + x.value + '`').join(', ') || 'none';
const pads = s => [...new Set(s.map(x => x.paddingTop).filter(p => parseFloat(p) >= 24))].slice(0, 5).join(', ') || 'none found';
const ease = D.transitions.map(t => t.value.split(' | '));
const btn = D.buttons[0];
const md = `# Brand sheet: ${brand.name}

- Source: ${pos[0]}
- Brand status: TODO: "existing with a logo: <file>", "existing without a logo" or "new". ${D.logo.images.length ? 'The header has a picture that may be the logo' : D.logo.text ? 'The header has only text. Look if it is set as a wordmark' : 'No logo found in the header'}
- Date: ${date}
- Method: Playwright computed styles, 1440 and 390 px (\`brand-audit.mjs\`). Open lines need a person's judgment.

## In one line
TODO: what the brand feels like, in plain words.

## Recognizable at a glance
TODO: the three things that must be on the page for a customer to recognize the brand.

## Color
| Role | Value | Where it is used | Core or may evolve |
|---|---|---|---|
| Background | ${v(C.bg)} | page | core |
| Alternate background | ${v(C.bgAlt)} | bands, cards | core |
| Ink | ${v(C.ink)} | text | core |
| Muted text | ${v(C.muted)} | secondary text | core |
| Line | ${v(C.line)} | borders | core |
| Accent (CTA) | ${v(C.accent)} | ${btn ? 'button "' + btn.text + '"' : 'TODO'} | core |
| Text on accent | ${v(C.onAccent)} | button label | core |
| Dark ground | ${v(C.dark)} | dark bands | core |
| Text on dark | ${v(C.onDark)} | text on dark bands | core |

Contrast: ink on background ${ratio(C.ink, C.bg)}, muted on background ${ratio(C.muted, C.bg)}, text on accent ${ratio(C.onAccent, C.accent)}, text on dark ${ratio(C.onDark, C.dark)}. Body text needs at least 4.5:1.

Painted share of the page: ${painted.slice(0, 8).map(p => p.hex + ' ' + p.share + '%').join(', ')}.
Color variables declared in the CSS (some may never be painted; check them by eye): ${declared.slice(0, 16).map(x => '`' + x + '`').join(', ') || 'none found'}.
${darkMode ? '\nThe site also has a dark theme. Audit it too.\n' : ''}
## Type
| Role | Family and weight | Desktop size / line | Mobile size / line | Tracking, case |
|---|---|---|---|---|
${row('H1', 'h1')}
${row('H2', 'h2')}
${row('H3', 'h3')}
${row('Body', 'body')}
| Button | ${btn ? btn.family.split(',')[0].replace(/["']/g, '') + ' ' + btn.weight : '-'} | ${size(btn)} | ${size(M.buttons[0])} | ${btn ? btn.letterSpacing + (btn.textTransform !== 'none' ? ', ' + btn.textTransform : '') : '-'} |

Fonts really drawn: headline ${brand.fonts.rendered.h1?.family || '?'}, body ${brand.fonts.rendered.body?.family || '?'}. Web fonts loaded: ${D.fontsLoaded.join(', ') || 'none, the site uses system fonts'}.
Font files and licenses: TODO

## Shape and space
- Radius: buttons ${v(brand.radius.button)}, cards ${brand.radius.card || 'no cards found'}. All: ${topVals(D.radii)}
- Shadows: ${topVals(D.shadows, 3)}
- Section padding: desktop ${pads(D.sections)}; mobile ${pads(M.sections)}
- Container width: ${D.containerWidths.map(w => w.value).slice(0, 3).join(', ') || 'none found'}

## Motion
- Durations: ${[...new Set(ease.map(e => e[1]))].slice(0, 4).join(', ') || 'no transitions found'}
- Easing: ${[...new Set(ease.map(e => e[2]))].slice(0, 4).join('; ') || 'none'}
- Running animations: ${D.animations.slice(0, 5).map(x => x.value.split(' | ').slice(0, 3).join(' ')).join('; ') || 'none'}
- Keyframes: ${D.keyframes.slice(0, 8).join(', ') || 'none'}; scroll-driven rules: ${D.scrollDrivenRules}; reduced-motion rules: ${D.reducedMotionRules}

## Logo, mascot and imagery
- Logo: ${D.logo.images.map(i => i.src || '(inline ' + i.kind + ')').join(', ') || (D.logo.text ? 'text wordmark "' + D.logo.text + '"' : 'TODO')}
- Favicon: ${D.logo.icon || 'none linked, try /favicon.ico'}
- Larger images: ${D.images.filter(i => i.src).slice(0, 6).map(i => i.src.startsWith('data:') ? '(inline image)' : i.src).join(', ') || 'none'}
- Rules: TODO

## Voice
- Three words: TODO
- Headline: "${D.voice.h1}"
- Paragraph: "${D.voice.paragraphs[0] || ''}"
- Actions: ${D.voice.actions.map(a => '"' + a + '"').join(', ')}
- Words the brand uses / never uses: TODO

## Facts that may be shown
TODO: only verified numbers, quotes and customers, each with a source.

## Patterns the brand uses on purpose
Checks that look for generic design skip the patterns listed here. Delete the ones that are not deliberate.
Allowed patterns: ${Object.keys(found).filter(k => !['stock-phrases', 'placeholder-copy', 'stand-in-content', 'narrated-ui'].includes(k)).join(', ') || 'none'}

## CSS
Load this before the style's \`tokens.css\`.

\`\`\`css
:root {
${[['bg', C.bg], ['bg-alt', C.bgAlt], ['ink', C.ink], ['muted', C.muted], ['line', C.line], ['accent', C.accent], ['on-accent', C.onAccent], ['dark', C.dark], ['on-dark', C.onDark], ['font-display', brand.fonts.display], ['font-body', brand.fonts.body], ['font-mono', brand.fonts.mono || 'ui-monospace, monospace'], ['radius-card', brand.radius.card || '0px'], ['radius-button', brand.radius.button || '0px'], ['ease', ease[0]?.[2] || 'TODO: no transitions found'], ['duration', ease[0]?.[1] || 'TODO: no transitions found']].map(([k, x]) => `  --brand-${k}: ${v(x)};`).join('\n')}
}
\`\`\`
`;
fs.writeFileSync(mdFile, md);
console.log(`Brand audit: ${url}
  name      ${brand.name}
  colors    ${Object.entries(C).filter(e => e[1]).map(e => e[0] + ' ' + e[1]).join(', ')}
  fonts     headline ${brand.fonts.rendered.h1?.family || brand.fonts.display}, body ${brand.fonts.rendered.body?.family || brand.fonts.body}
  radius    button ${brand.radius.button}, card ${brand.radius.card}
  open      ${(md.match(/TODO/g) || []).length} TODO marks to fill in
Wrote ${path.relative(process.cwd(), mdFile)}, brand.json and 3 screenshots to ${path.relative(process.cwd(), out) || '.'}`);
