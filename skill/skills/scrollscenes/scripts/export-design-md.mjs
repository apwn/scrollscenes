#!/usr/bin/env node
// export-design-md.mjs - turn the brand sheet into a DESIGN.md that any coding agent can read. (Steps 2 and 9)
//
// Usage:
//   node export-design-md.mjs scrollscenes/brand.md [--out DESIGN.md]
//   node export-design-md.mjs <url or index.html>   measures the page with brand-audit.mjs first
// Options:
//   --out <file>     where to write (default DESIGN.md in the current folder, where agents look for it)
//   --name "<name>"  brand name, for a URL
//   --json <file>    also write the tokens and the checks as JSON
//
// The file follows Google's DESIGN.md format: tokens as YAML front matter, then the rules in words.
// brand.md stays the source. Edit that and export again: an exported file is replaced, a DESIGN.md that
// someone wrote by hand is not (the export is then called DESIGN.draft.md).
// Checks: missing tokens, contrast, one spacing scale, section padding on that scale, and vague words that
// should be values. Validate the format with: npx -p @google/design.md designmd lint DESIGN.md
// Exit code 0 = written, 1 = a FAIL (nothing is written if the main color, the ground, the ink or a font is missing), 2 = error.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Report, contrast, fatal, hex, parse, parseColor, writeJson } from './lib/common.mjs';
import { readBrand } from './lib/brand.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--out', '--name', '--json'], min: 1 });
const MARK = 'Exported from the brand sheet by export-design-md.mjs';
let file = pos[0], temp;
if (!/\.md$/i.test(file)) {
  temp = fs.mkdtempSync(path.join(os.tmpdir(), 'design-md-'));
  const run = spawnSync(process.execPath, [fileURLToPath(new URL('./brand-audit.mjs', import.meta.url)), file, '--out', temp, ...(opts.name ? ['--name', opts.name] : [])], { encoding: 'utf8' });
  if (run.status) { fs.rmSync(temp, { recursive: true, force: true }); fatal('the audit of ' + file + ' failed: ' + (run.stderr || run.stdout).trim()); }
  file = path.join(temp, 'brand.md');
}
const brand = await readBrand(file), text = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
if (temp) fs.rmSync(temp, { recursive: true, force: true });
const r = new Report('DESIGN.md export: ' + pos[0]);

// ---------- read the sheet ----------
const open = s => !s || /\bTODO\b/.test(s) || /<[^<>]{2,}>/.test(s) || /^(-|none found|not on the page|n\/a)$/i.test(s.trim());
const section = name => (text.match(new RegExp(`^##\\s+${name}[^\\n]*\\n([\\s\\S]*?)(?=^##\\s|(?![\\s\\S]))`, 'im')) || [])[1]?.trim() || '';
const field = (body, label) => { const v = (body.match(new RegExp(`^\\s*[-*]\\s+\\**${label}[^:\\n]*:\\**\\s*(.+)$`, 'im')) || [])[1]?.trim(); return open(v) ? '' : v; };
const table = body => body.split('\n').filter(l => /^\s*\|/.test(l)).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(s => s.trim().replace(/`/g, ''))).slice(2);
const slug = s => s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const css = Object.fromEntries([...text.matchAll(/^\s*--brand-([a-z0-9-]+):\s*([^;\n]+);/gm)].map(m => [m[1], m[2].replace(/\/\*.*?\*\//g, '').trim()]).filter(([, v]) => !open(v)));
const shape = section('Shape and space'), motionText = section('Motion'), look = section('Logo'), voice = section('Voice');

// ---------- tokens ----------
const ROLE = { accent: 'primary', onAccent: 'on-primary', bg: 'surface', bgAlt: 'surface-alt', ink: 'on-surface', muted: 'on-surface-muted', line: 'outline', dark: 'surface-dark', onDark: 'on-surface-dark' };
const colors = {}, uses = {};
const put = (name, value) => { const c = parseColor(value); if (c && !colors[name]) colors[name] = c[3] == null || c[3] >= 1 ? hex(c) : value; };
for (const [k, name] of Object.entries(ROLE)) if (brand.colors?.[k]) put(name, brand.colors[k]);
for (const [k, v] of Object.entries(css)) if (!['accent', 'on-accent', 'bg', 'bg-alt', 'ink', 'muted', 'line', 'dark', 'on-dark'].includes(k)) put(k, v);
const rows = table(section('Color')), same = (a, b) => { const x = parseColor(a), y = parseColor(b); return x && y && hex(x) === hex(y); };
const FIXED = { background: 'surface', 'alternate-background': 'surface-alt', ink: 'on-surface', 'muted-text': 'on-surface-muted', line: 'outline', accent: 'primary', 'text-on-accent': 'on-primary', 'dark-ground': 'surface-dark', 'text-on-dark': 'on-surface-dark' };
for (const [role, value, use] of rows) {
  const c = (value || '').match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/i)?.[0]; if (!c) continue;
  let name = FIXED[slug(role)];
  if (!name) { name = Object.keys(colors).find(n => !Object.values(ROLE).includes(n) && same(colors[n], c)) || slug(role); put(name, c); }
  if (use && !open(use)) uses[name] ||= use;
}
const stacks = ['font-display', 'font-body', 'font-mono'].map(k => css[k]).filter(Boolean), firstOf = f => f.split(',')[0].replace(/["']/g, '').trim();
const px = s => { const m = (s || '').match(/(\d*\.?\d+)\s*(px|rem|em)?/); return m ? { n: +m[1], unit: m[2] || 'px' } : null; };
const face = (family, size, tracking) => {
  if (open(family) || open(size)) return null;
  const name = family.split(/,|\(|\s\d{3}\b/)[0].trim(), [a, b] = size.split('/'), s = px(a); if (!s) return null;
  const out = { fontFamily: stacks.find(f => firstOf(f).toLowerCase() === name.toLowerCase()) || name, fontSize: s.n + s.unit }, l = px(b);
  const w = family.match(/\b([1-9]\d{2})\b/); if (w) out.fontWeight = +w[1];
  if (l) out.lineHeight = +(l.n > 4 ? l.n / s.n : l.n).toFixed(2);
  const t = (tracking || '').match(/^-?\d*\.?\d+(em|px|rem)/); if (t && parseFloat(t[0])) out.letterSpacing = t[0].replace(/^(-?)\./, '$10.');
  return out;
};
const typography = {}, small = {};
for (const [role, family, desktop, mobile, tracking] of table(section('Type'))) { const k = slug(role), d = face(family, desktop, tracking), m = face(family, mobile, tracking); if (d) typography[k] = d; if (d && m) small[k] = m; }
if (!Object.keys(typography).length) { const d = css['font-display'] || brand.display, b = css['font-body'] || brand.body; if (d) typography.h1 = { fontFamily: d }; if (b) typography.body = { fontFamily: b }; }
const rounded = {}; for (const [k, v] of Object.entries(css)) if (k.startsWith('radius-') && /^\d*\.?\d+(px|rem|em)?$/.test(v)) rounded[k.slice(7)] = /\d$/.test(v) ? v + 'px' : v;

const DEFAULT = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160]; // design-plan.md, "Spacing"
const own = field(shape, 'Spacing scale'), scale = own ? [...new Set((own.match(/\d*\.?\d+/g) || []).map(Number))].filter(n => n > 0).sort((a, b) => a - b) : DEFAULT;
const spacing = Object.fromEntries(scale.map((n, i) => ['s' + (i + 1), n + 'px']));
const pad = field(shape, 'Section padding'), nums = (s = '') => (s.match(/\d*\.?\d+(?=px)/g) || s.match(/\d+/g) || []).map(Number);
const sides = pad.split(/;|mobile/i).length > 1 && /mobile\s+\d/i.test(pad) ? [nums(pad.split(/mobile/i)[0])[0], nums(pad.split(/mobile/i)[1])[0]] : nums(pad).slice(0, 2);
if (sides[0]) spacing.section = sides[0] + 'px'; if (sides[1]) spacing['section-mobile'] = sides[1] + 'px';
const container = nums(field(shape, 'Container'))[0]; if (container) spacing.container = container + 'px';
const ms = v => { const m = (v || '').match(/^(\d*\.?\d+)(ms|s)$/); return m ? Math.round(m[1] * (m[2] === 's' ? 1000 : 1)) + 'ms' : null; };
const motion = {}, dur = ms(css.duration), curve = /^(cubic-bezier\(.+\)|linear|ease(-in|-out|-in-out)?|steps\(.+\))$/;
if (dur || curve.test(css.ease || '')) motion['state-change'] = { ...(dur && { duration: dur }), ...(curve.test(css.ease || '') && { timingFunction: css.ease }) };
for (const [k, v] of Object.entries(css)) if (k.startsWith('ease-') && curve.test(v)) motion[k.slice(5)] = { ...(ms(css['duration-' + k.slice(5)]) && { duration: ms(css['duration-' + k.slice(5)]) }), timingFunction: v };
const components = colors.primary && colors['on-primary'] ? { 'button-primary': { backgroundColor: '{colors.primary}', textColor: '{colors.on-primary}', ...(typography.button && { typography: '{typography.button}' }), ...(rounded.button && { rounded: '{rounded.button}' }) } } : {};

// ---------- checks ----------
const need = [['the main color', colors.primary], ['the ground color', colors.surface], ['the ink color', colors['on-surface']], ['a font', Object.keys(typography).length]];
const gone = need.filter(x => !x[1]).map(x => x[0]);
r.add('tokens every page needs', gone.length ? 'FAIL' : 'PASS', gone.length ? 'missing: ' + gone.join(', ') + '. Fill in the CSS block of brand.md' : `${Object.keys(colors).length} colors, ${Object.keys(typography).length} type styles, ${Object.keys(rounded).length} radii`);
const absent = [[!Object.keys(rounded).length, 'radii'], [!Object.keys(motion).length, 'motion'], [!Object.keys(small).length, 'mobile type sizes'], [!spacing.section, 'section padding'], [!container, 'container width'], [!components['button-primary'], 'the main button']].filter(x => x[0]).map(x => x[1]);
r.add('the rest of the sheet', absent.length ? 'WARN' : 'PASS', absent.length ? 'not found, so an agent will guess: ' + absent.join(', ') : '');
for (const [a, b] of [['on-surface', 'surface'], ['on-surface-muted', 'surface'], ['on-primary', 'primary'], ['on-surface-dark', 'surface-dark']]) if (colors[a] && colors[b]) { const c = contrast(parseColor(colors[a]), parseColor(colors[b])); r.add(`contrast: ${a} on ${b}`, c >= 4.5 ? 'PASS' : a === 'on-surface' ? 'FAIL' : 'WARN', c.toFixed(1) + ':1' + (c >= 4.5 ? '' : ', text needs 4.5:1')); }
const gcd = (a, b) => (b ? gcd(b, a % b) : a), step = scale.reduce(gcd);
if (own) r.add('one spacing scale', step >= 2 ? 'PASS' : 'FAIL', step >= 2 ? `steps of ${step}px: ${scale.join(', ')}` : `${scale.join(', ')} have no common step. Two scales are mixed: pick one`);
else r.add('one spacing scale', 'NOTE', 'the sheet names none, so the default from design-plan.md is used. Add "- Spacing scale: 4, 8, 12, ..." to brand.md');
const off = ['section', 'section-mobile'].filter(k => spacing[k] && !scale.includes(parseFloat(spacing[k])));
if (sides[0]) r.add('section padding is on the scale', !off.length ? 'PASS' : own ? 'WARN' : 'NOTE', !off.length ? '' : off.map(k => `${k} ${spacing[k]}`).join(', ') + (own ? ' is not on it. Add the value to the scale or move it to the nearest step' : ' is the brand\'s own value and stays, as a named token'));
const VAGUE = /\b(modern|clean|sleek|minimal(ist)?|premium|elegant|beautiful|stunning|seamless|vibrant|bold|professional|sophisticated|delightful|polished|nice|subtle|generous|airy)\b/gi;
const inWords = section('In one line').split('\n\n')[0], vague = [...new Set([inWords, shape, motionText, look].join('\n').split('\n').filter(l => !/\b(never|not|no)\b/i.test(l)).flatMap(l => l.match(VAGUE) || []).map(s => s.toLowerCase()))];
r.add('values instead of vague words', vague.length ? 'WARN' : 'PASS', vague.length ? vague.join(', ') + '. Two agents read these differently. Say the number or the token' : '');
const todo = (text.match(/\bTODO\b/g) || []).length; if (todo) r.add('open lines in the sheet', 'WARN', `${todo} TODO lines were left out. A person should fill them in`);

// ---------- write ----------
const q = s => JSON.stringify(String(s)), yaml = (o, d = 0) => Object.entries(o).map(([k, v]) => '  '.repeat(d) + k + ':' + (typeof v === 'object' ? '\n' + yaml(v, d + 1) : ' ' + (typeof v === 'number' ? v : q(v)))).join('\n');
const name = opts.name || brand.name || 'Brand', line = open(inWords) ? '' : inWords.replace(/\s+/g, ' ');
const all = { version: 'alpha', name, description: line || `Design system of ${name}`, colors, typography: Object.keys(small).length ? { ...typography, sm: small } : typography, ...(Object.keys(rounded).length && { rounded }), spacing, ...(Object.keys(motion).length && { motion }), ...(Object.keys(components).length && { components }) };
const list = a => a.filter(Boolean).map(s => '- ' + s).join('\n'), said = body => body.split('\n').filter(l => /^\s*[-*\d]/.test(l) && !open(l.replace(/^\s*([-*]|\d+\.)\s*/, ''))).map(l => l.replace(/^\s*([-*]|\d+\.)\s*/, '').trim()).filter(Boolean);
const marks = said(section('Recognizable')), never = [...new Set([look, motionText].flatMap(said).filter(l => /\bnever\b/i.test(l)).map(l => l.replace(/^Rules?( \([^)]*\))?:\s*/i, '')))];
const parts = [
  ['Overview', [line, marks.length && 'A customer recognizes the brand by:\n\n' + list(marks), 'Use the token names from the top of this file. If a value is missing there, take the nearest token or ask. Do not add a new one.'].filter(Boolean).join('\n\n')],
  ['Colors', list(Object.entries(colors).map(([k, v]) => `**${k}** \`${v}\`${uses[k] ? ': ' + uses[k] : ''}`))],
  ['Typography', list([...Object.entries(typography).map(([k, t]) => `**${k}**: ${firstOf(t.fontFamily)}${t.fontWeight ? ' ' + t.fontWeight : ''}${t.fontSize ? `, ${t.fontSize}` : ''}${small[k] ? ` (${small[k].fontSize} on phones)` : ''}`), Object.keys(small).length && 'The sizes under `sm` are for screens up to 640px. Set sizes between the two with `clamp()`.', 'No sizes, weights or families besides these.'])],
  ['Layout', list([`One spacing scale, in px: ${scale.join(', ')}. Every margin, padding and gap is one of these. Never mix in a second scale, such as a framework default.`, sides[0] && `Section padding: ${spacing.section}${spacing['section-mobile'] ? `, ${spacing['section-mobile']} on phones` : ''}.`, container && `Content is at most ${container}px wide.`, field(shape, 'Grid') && 'Grid: ' + field(shape, 'Grid')])],
  ['Elevation & Depth', list([field(shape, 'Borders and shadows') || (field(shape, 'Shadows') && 'Shadows: ' + field(shape, 'Shadows'))])],
  ['Shapes', list([...Object.entries(rounded).map(([k, v]) => `${k}: ${v}`), field(shape, 'Radius') && 'Rule: ' + field(shape, 'Radius')])],
  ['Motion & Micro-interaction', list([field(motionText, 'Durations') && 'Durations: ' + field(motionText, 'Durations'), field(motionText, 'Easing') && 'Easing: ' + field(motionText, 'Easing'), field(motionText, 'Hover') && 'Hover and press: ' + field(motionText, 'Hover'), field(motionText, 'Rule') && 'Rule: ' + field(motionText, 'Rule'), 'Animate only `transform`, `opacity` and `clip-path`.', 'With `prefers-reduced-motion: reduce`, show the final state at once.'])],
  ['Voice & Content Strategy', list(said(voice))],
  ['Components', components['button-primary'] ? list(['**button-primary**: the one main action. Same words everywhere on the page.']) : ''],
  ["Do's and Don'ts", list(['Do use `primary` for the main action' + (uses.primary ? '' : ' and little else') + '.', 'Do keep text at 4.5:1 or more against its ground.', ...never.map(l => l[0].toUpperCase() + l.slice(1)), "Don't invent numbers, quotes or customers.", "Don't restyle, recolor or redraw the logo."])],
];
const md = `---\n${yaml(all)}\n---\n\n<!-- ${MARK}. Edit brand.md and export again. -->\n\n# ${name}\n\n` + parts.filter(p => p[1]).map(p => `## ${p[0]}\n\n${p[1]}\n`).join('\n');
let out = null;
if (!gone.length) {
  out = path.resolve(opts.out || 'DESIGN.md');
  if (fs.existsSync(out) && !fs.readFileSync(out, 'utf8').includes(MARK)) { out = out.replace(/(\.md)?$/i, '.draft.md'); r.add('the existing DESIGN.md was kept', 'NOTE', 'it was not written by this script. Compare it with ' + path.basename(out)); }
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, md);
}
r.print();
console.log(out ? 'Wrote ' + (path.relative(process.cwd(), out) || out) : 'Nothing written');
if (opts.json) writeJson(opts.json, { source: pos[0], out, tokens: all, checks: r.checks });
process.exit(r.exitCode);
