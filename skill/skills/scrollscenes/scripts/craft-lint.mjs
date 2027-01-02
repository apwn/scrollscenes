#!/usr/bin/env node
// craft-lint.mjs - 31 checks on type, spacing, shape, motion and feel, with the values it found (Step 8).
//
// Usage:
//   node craft-lint.mjs <url, index.html or folder> [--level <L1..L5>] [--style <SS-NN>] [--mode <mode>]
//                       [--brand <brand.md|brand.json>] [--json <file>]
//
// qa.mjs runs it as the suite "craft". The brand wins: fonts, spacing, radii and easing written in the
// brand file are accepted. Without --brand-* values, fonts named in its prose count too. Fonts read from
// the page's own CSS never do: a page cannot excuse itself. The defaults behind the checks:
// design-plan.md (type, spacing, radii), build-recipes.md (fonts), motion-rules.md (motion) and interface-feel.md (hover, press, focus), all in
// references/.
//   --level   sets the font budget (check 3). Without it that check is skipped
//   --style   SS-04 may overshoot (check 21), SS-05 has its own section padding range (check 12)
//   --mode    new: "transition: all" is a FAIL, and a brand written for this page does not excuse
//             four font families
// Check 30 reads the CSS: more rules in max-width than in min-width queries means that the phone is the exception. It cannot tell
// which screen was designed first, and it does not read <picture>, container queries or layout done by a script.
// Check 31 measures at 390 px how far the text of each section stands from the left and the right edge, line by line. Under 24 px is a FAIL, and
// brand spacing does not excuse it. That holds for full-bleed scenes too: the picture may touch the edge, the text in it may not. It skips cards
// that stand clear of the edge, sideways rows, fixed bars and [data-exhibit]. 24 to 27 px, over 40 px and values a few pixels apart only warn.
// Each check ends in an id. Waive a warning in qa-notes.md with it: waive: craft-11 | <reason>
// Exit code 0 = no FAIL, 1 = FAIL, 2 = error.
import fs from 'node:fs';
import { DESKTOP, MOBILE, Report, launch, parse, scrollThrough, toUrl, visit, writeJson } from './lib/common.mjs';
import { brandOrigin, isFallback, readBrand, readSpacing } from './lib/brand.mjs';
import { SECTION_RANGE, UNCHOSEN, arm, craft, judgeEdges, judgeGutters } from './lib/craft.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--level', '--style', '--mode', '--brand', '--json'], min: 1 });
const url = await toUrl(pos[0]), level = (opts.level || '').toUpperCase(), style = (opts.style || '').toUpperCase(), isNew = (opts.mode || '').toLowerCase() === 'new';

// ---------- what the brand allows ----------
const brand = opts.brand ? await readBrand(opts.brand, url) : null, sheet = opts.brand ? fs.readFileSync(opts.brand, 'utf8') : '';
const flat = s => (s || '').toLowerCase().replace(/[^a-z0-9.,()-]/g, ''), numbers = s => [...s.matchAll(/(\d+(?:\.\d+)?)\s?px/g)].map(m => +m[1]);
const lines = sheet.split('\n'), brandFonts = lines.filter(l => /--brand-font/.test(l)).map(l => flat(l.split(':')[1]?.split(',')[0])).concat([...(isFallback(brand) ? brand.fonts : [brand?.display, brand?.body])].map(flat)).filter(Boolean);
const brandSpace = readSpacing(sheet);
const brandRadii = lines.filter(l => /radius|radii|rounded|moulded/i.test(l)).flatMap(numbers).concat(Object.values(brand?.radius || {}).map(parseFloat)).filter(Number.isFinite);
const brandEase = [...sheet.matchAll(/cubic-bezier\([^)]*\)/g)].map(m => flat(m[0]).replace(/\b0\./g, '.')), isBrandEase = f => brandEase.includes(flat(f).replace(/\b0\./g, '.'));
const brandMs = [...sheet.matchAll(/(\d+)\s?ms\b/g)].map(m => +m[1]);
const near = (v, list) => list.some(x => Math.abs(x - v) <= 1);

// ---------- defaults ----------
const FONT_KB = { L1: 60, L2: 90, L3: 120, L4: 150, L5: 150 };
const SCALE = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160], SECTION = [80, 112, 144], GUTTER = [20, 28, 40]; // section and gutter values from the same defaults

const browser = await launch(); let m, d, fluid, fluidM, fontBytes = 0, scripted = false;
try {
  const read = async (device, watch) => {
    const page = await (await browser.newContext(device)).newPage(), jobs = [];
    if (watch) page.on('response', r => { if (r.request().resourceType() === 'font') jobs.push(r.body().then(b => b.length, () => 0)); if (r.request().resourceType() === 'script') r.text().then(t => (scripted ||= /prefers-reduced-motion/.test(t)), () => {}); });
    await visit(page, url); await page.evaluate(arm);
    const bytes = (await Promise.all(jobs)).reduce((a, b) => a + b, 0);
    if (watch) { fontBytes = bytes; scripted ||= await page.evaluate(() => [...document.scripts].some(s => /prefers-reduced-motion/.test(s.textContent))); }
    await scrollThrough(page); await page.waitForTimeout(400);
    return { page, data: await page.evaluate(craft) };
  };
  const [a, b] = await Promise.all([read(MOBILE, true), read(DESKTOP, false)]); m = a.data; d = b.data;
  // A spacing value that changes with the window is fluid on purpose: only fixed ones belong on the scale.
  // The height changes too, so the vh, svh and lvh margins that set the length of a pinned scene are not read as spacing.
  const other = async (page, width, height) => { await page.setViewportSize({ width, height }); await page.waitForTimeout(300); return (await page.evaluate(craft)).space; };
  [fluid, fluidM] = await Promise.all([other(b.page, 1380, 860), other(a.page, 376, 810)]);
} catch (e) { console.error('ERROR: ' + e.message); await browser.close(); process.exit(2); }
await browser.close();

const r = new Report('Craft lint: ' + url + (brand ? '\n  Brand values: ' + brandOrigin(brand) : '')), kb = Math.round(fontBytes / 1024);
/** items: the values found. qa.mjs compares them with the old page in Polish mode. */
const add = (id, name, status, items = [], ok = '', tail = '') => { r.add(`${name} [craft-${String(id).padStart(2, '0')}]`, status, items.length ? items.slice(0, 8).join('; ') + (items.length > 8 ? ` and ${items.length - 8} more` : '') + tail : ok); r.checks.at(-1).items = items; };
const both = f => { const out = new Map(); for (const [w, x] of [[390, m], [1440, d]]) for (const i of f(x)) out.set(i, [...(out.get(i) || []), w]); return [...out].map(([i, w]) => i + (w.length === 1 ? ` (${w[0]})` : '')); };
const keys = k => [...new Set([...Object.keys(m.motion[k]), ...Object.keys(d.motion[k])])];
const warn = l => (l.length ? 'WARN' : 'PASS');

// ---------- fonts ----------
const fams = [...m.fonts.families, ...d.fonts.families].filter((f, i, a) => a.findIndex(x => x.family === f.family) === i), mono = fams.find(f => f.mono), counted = fams.filter(f => f !== mono), list = fams.map(f => f.family).join(', ');
const brandHasAll = !isNew && counted.every(f => brandFonts.includes(flat(f.family)));
add(1, 'at most 2 font families, plus one mono', counted.length <= 2 || brandHasAll ? 'PASS' : counted.length >= 4 ? 'FAIL' : 'WARN', counted.length > 2 && !brandHasAll ? [`${counted.length}: ${counted.map(f => f.family).join(', ')}`] : [], list + (counted.length > 2 ? ' (the brand uses them)' : ''));
add(2, 'every @font-face has font-display', d.fonts.noDisplay.length ? 'FAIL' : 'PASS', d.fonts.noDisplay, d.fonts.faces + ' faces');
if (FONT_KB[level]) add(3, 'font weight is within the level budget', kb > FONT_KB[level] ? 'WARN' : 'PASS', kb > FONT_KB[level] ? [`${kb} KB, budget ${FONT_KB[level]} KB at ${level}`] : [], `${kb} KB of ${FONT_KB[level]} KB`);
const pre = m.fonts.preload, idle = pre.filter(p => !p.used);
add(4, 'at most 2 fonts preloaded, all used on the first screen', warn([...(pre.length > 2 ? [1] : []), ...idle]), [...(pre.length > 2 ? [`${pre.length} preloaded: ${pre.map(p => p.file).join(', ')}`] : []), ...idle.map(p => `${p.file} is not used on the first screen`)], pre.map(p => p.file).join(', ') || 'none preloaded');
const face = d.fonts.display, unchosen = UNCHOSEN.some(f => flat(f) === flat(face)) && !brandFonts.includes(flat(face)) && !brand?.allowed?.includes('default-headline-font');
add(5, 'display font was chosen [default-headline-font]', unchosen ? 'WARN' : 'PASS', unchosen ? [`${face} is a common default and is not in the brand file`] : [], face);

// ---------- type ----------
const small = [...(m.body && m.body < 15.95 ? [`body ${m.body}px (390)`] : []), ...(d.body && d.body < 15.95 ? [`body ${d.body}px (1440)`] : []), ...both(x => x.smallBody)];
add(6, 'body text is 16px or more', warn(small), small, `${m.body}px mobile, ${d.body}px desktop`);
const tiny = both(x => x.tiny); add(7, 'no text under 12px', tiny.length ? 'FAIL' : 'PASS', tiny);
add(8, 'paragraphs are 45 to 75ch wide at 1440', warn(d.measure), d.measure);
const lead = both(x => x.leading); add(9, 'display line height is 0.90 or more, 1.0 in capitals', lead.length ? 'FAIL' : 'PASS', lead);
const track = both(x => x.tracking); add(10, 'display tracking is not tighter than -0.07em', warn(track), track);

// ---------- spacing and shape ----------
const off = {}; for (const [k, v] of [...Object.entries(d.space).filter(([k]) => fluid[k]), ...Object.entries(m.space).filter(([k]) => fluidM[k])]) {
  const [prop, value] = k.split('|'), n = +value; if (near(n, [...SCALE, ...SECTION, ...brandSpace]) || (/padding|margin/.test(prop) && near(n, GUTTER))) continue;
  (off[n] ??= { n: 0, at: `${v.at} ${prop}` }).n += v.n;
}
const offList = Object.entries(off).sort((a, b) => b[1].n - a[1].n);
r.add('spacing is on the scale [craft-11]', warn(offList), offList.length ? `${offList.length} values: ` + offList.slice(0, 12).map(([v, x]) => `${v}px x${x.n} (${x.at})`).join(', ') + (offList.length > 12 ? ` and ${offList.slice(12).map(([v]) => v + 'px').join(', ')}` : '') : ''); r.checks.at(-1).items = offList.map(([v]) => v + 'px');
const range = SECTION_RANGE[style] || SECTION_RANGE.default, pads = []; for (const [x, [lo, hi], w] of [[m, range.phone, 390], [d, range.desktop, 1440]]) for (const [i, s] of x.sections.entries()) if (!s.scene) for (const k of i ? ['top', 'bottom'] : ['bottom']) { // the hero's top belongs to the header, not to a gap between sections
  const v = s[k]; if (v && (v < lo || v > hi) && !near(v, brandSpace)) pads.push(`${v}px ${k} "${s.name}" (${w})`); }
add(12, `section padding is ${range.phone.join(' to ')}px on phones, ${range.desktop.join(' to ')}px on desktop`, warn(pads), pads);
const heads = both(x => x.headings); add(13, 'more space above a heading than below it', warn(heads), heads);
const radii = Object.entries(d.radii).filter(([v]) => !near(+v, brandRadii)), inner = Object.entries({ ...m.nested, ...d.nested }).filter(([, [a, b]]) => !(near(a, brandRadii) && near(b, brandRadii))).map(([k]) => k);
const all = Object.entries(d.radii).map(([v, x]) => `${v}px x${x.n} (${x.at})`), many = Object.keys(d.radii).length > 3 && radii.length > 0;
add(14, 'one radius system', warn([...(many ? [1] : []), ...inner]), [...(many ? [`${all.length} radii: ${all.join(', ')}`] : []), ...inner], all.join(', ') || 'no radii besides pills');

// ---------- motion ----------
const allT = keys('all'); add(15, 'no "transition: all"', allT.length ? (isNew ? 'FAIL' : 'WARN') : 'PASS', allT);
const linear = keys('linear'); add(16, 'state changes are not linear', warn(linear), linear);
const slow = Object.entries({ ...m.motion.slow, ...d.motion.slow }).sort((a, b) => b[1] - a[1]); add(17, 'hover and focus take 200ms or less', slow.some(([, t]) => t > 500) ? 'FAIL' : warn(slow), slow.map(([k]) => k), '', slow.some(([, t]) => t > 500) ? '. Over 500ms fails' : '');
const ease = keys('easeIn'); add(18, 'entrances do not start with ease-in', warn(ease), ease);
const exit = keys('exit'); add(19, 'exits are not longer than entrances', warn(exit), exit);
const stag = keys('stagger'); add(20, 'stagger is 80ms or less, the last item starts within 500ms', warn(stag), stag);
const over = style === 'SS-04' ? [] : Object.entries({ ...m.motion.over, ...d.motion.over }).filter(([, f]) => !isBrandEase(f)).map(([k]) => k); add(21, 'no overshoot outside SS-04', warn(over), over, style === 'SS-04' ? 'SS-04 may overshoot' : '');
const lay = keys('layout'); add(22, 'no animated width, height, position, margin or padding', warn(lay), lay);
const moves = m.moves || d.moves, answered = d.reducedCss > 0 || scripted;
add(23, 'reduced motion is handled', moves && !answered ? 'FAIL' : 'PASS', moves && !answered ? ['the page animates, and no stylesheet or script asks for prefers-reduced-motion'] : [], !moves ? 'nothing moves' : d.reducedCss ? `${d.reducedCss} CSS blocks` : 'by a script only');
const zero = keys('zero'); add(24, 'nothing grows from scale(0)', warn(zero), zero);

// ---------- hover, press and focus ----------
const feel = k => [...new Set([...Object.keys(m.feel[k]), ...Object.keys(d.feel[k])])], blind = d.fonts.unreadable ? 'not checked: the rule may be in a stylesheet on another host' : '';
const stuck = Object.keys(m.feel.hover); add(25, 'hover styles do not stick on touch', warn(stuck), stuck, '', stuck.length ? '. Put them inside @media (hover: hover) and (pointer: fine)' : '');
const flat0 = blind ? [] : feel('press'); add(26, 'buttons answer a press', warn(flat0), flat0, blind, flat0.length ? '. No :active rule in the CSS' : '');
const ringless = blind ? [] : feel('focus'); add(27, 'a removed focus outline is replaced', warn(ringless), ringless, blind);
const missed = feel('missed'); add(28, 'the transition names the property that moves', warn(missed), missed);
const times = Object.entries({ ...m.feel.times, ...d.feel.times }), own = times.filter(([t]) => !brandMs.includes(+t)), mixed = times.length > 3 && own.length ? times.map(([t, at]) => `${t}ms (${at})`) : [];
add(29, 'hover, press and focus share at most 3 durations', warn(mixed), mixed, times.map(([t]) => t + 'ms').join(', '));

// ---------- phone first ----------
const sum = k => Object.values(m.widths[k]).reduce((a, b) => a + b, 0), [up, down] = [sum('min'), sum('max')], back = !blind && down >= 3 && down > up ? Object.keys(m.widths.max).map(q => `@media ${q}`) : [];
add(30, 'base CSS is the phone, larger screens are added with min-width', warn(back), back, blind || `${up} rules in min-width queries, ${down} in max-width`, `. ${down} rules there, ${up} in min-width queries. A desktop-first page waives this with the reason in intake.md`);
const edges = judgeEdges(m.edges), gutters = judgeGutters(m.gutters, brandSpace);
add(31, 'text stands 24px or more from both edges on a phone, about 28 to 32px in every section', edges.length ? 'FAIL' : warn(gutters), [...edges, ...gutters], [...new Set(m.gutters.map(g => g.at + 'px'))].join(', ') || (m.edges.length ? `${Math.min(...m.edges.map(e => e.at))}px at the closest` : 'no section text to measure'), edges.length ? '. Under 24px fails. Set one side padding of 28 to 32px' : '');
if (d.fonts.unreadable) r.add('all stylesheets could be read', 'NOTE', `${d.fonts.unreadable} from another host could not, so their rules were not checked`);
if (isFallback(brand)) r.add('brand.md has --brand-* values', 'NOTE', brandOrigin(brand));
r.print();
if (opts.json) writeJson(opts.json, { url, level, style, ...(brand ? { brandFrom: brand.from } : {}), checks: r.checks, type: { mobile: m.body, desktop: d.body }, fonts: fams, fontKB: kb, sections: { mobile: m.sections, desktop: d.sections } });
process.exit(r.exitCode);
