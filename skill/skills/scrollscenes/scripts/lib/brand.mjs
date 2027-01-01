// Reads a brand from brand.json (audit output) or brand.md (the edited sheet). Not a command.
//
// brand.md should end in a CSS block with --brand-* values. A sheet without one does not stop the checks:
// values that the prose states clearly are used first, then the CSS of the built page fills the gaps.
// brand.from says which: "audit", "tokens", "prose", "built CSS", "prose and built CSS" or "nothing".
import fs from 'node:fs';
import { fatal, parseColor } from './common.mjs';

const first = f => (f || '').split(',')[0].replace(/["']/g, '').trim();
const LABEL = { accent: 'accent', bg: 'background', ink: 'ink', dark: 'dark ground', display: 'headline font', body: 'body font' };

/** page: the URL of the built page. It is only read when the file has no --brand-* values. */
export async function readBrand(file, page) {
  if (!fs.existsSync(file)) fatal('brand file not found: ' + file);
  const text = fs.readFileSync(file, 'utf8');
  if (file.endsWith('.json')) {
    const j = JSON.parse(text), b = j.brand;
    if (!b) fatal(file + ' is not from brand-audit.mjs');
    return { source: file, from: 'audit', name: b.name, colors: b.colors, display: first(b.fonts.display), body: first(b.fonts.body), drawn: { h1: b.fonts.rendered?.h1?.family, body: b.fonts.rendered?.body?.family }, radius: b.radius, allowed: j.tells || [] };
  }
  const sheet = { name: (text.match(/^#\s*Brand sheet:\s*(.+)$/m) || [])[1]?.trim() || '', allowed: ((text.match(/^Allowed patterns:\s*(.+)$/m) || [])[1] || '').split(/[,\s]+/).filter(x => x && x !== 'none') };
  const v = Object.fromEntries([...text.matchAll(/^\s*--brand-([a-z-]+):\s*([^;\n]+);/gm)].map(m => [m[1], m[2].replace(/\/\*.*?\*\//g, '').trim()]));
  if (!Object.keys(v).length) return { source: file, ...sheet, ...(await withoutTokens(text, page)) };
  const col = k => (parseColor(v[k]) ? v[k] : null);
  return {
    source: file, from: 'tokens', ...sheet,
    colors: { bg: col('bg'), bgAlt: col('bg-alt'), ink: col('ink'), muted: col('muted'), line: col('line'), accent: col('accent'), onAccent: col('on-accent'), dark: col('dark'), onDark: col('on-dark') },
    display: first(v['font-display']), body: first(v['font-body']), drawn: {}, radius: { button: v['radius-button'], card: v['radius-card'] },
  };
}

/** One line for the top of a report. */
export function brandOrigin(b) {
  if (!b) return 'none given';
  if (b.from === 'tokens') return `tokens (the --brand-* values in ${b.source})`;
  if (b.from === 'audit') return `audit (${b.source})`;
  const by = s => Object.keys(LABEL).filter(k => b.origin[k] === s).map(k => `${LABEL[k]} ${b.colors[k] || b[k]}`).join(', ');
  const parts = ['prose', 'built CSS'].map(s => [s, by(s)]).filter(([, x]) => x).map(([s, x]) => `${s} (${x})`), missing = Object.keys(LABEL).filter(k => !b.origin[k]).map(k => LABEL[k]);
  return `${parts.join(', ') || 'nothing usable'}, because ${b.source} has no --brand-* values` + (missing.length ? `. Not found: ${missing.join(', ')}` : '') + (b.cssError ? `. The page's CSS could not be read: ${b.cssError}` : '');
}
export const isFallback = b => !!b?.origin;

/** Spacing values of a sheet, in px. "4, 8, 12", "4px 8px 12px", "144 / 64" and "1.5rem" all count. */
export function readSpacing(text) {
  const out = new Set();
  for (const raw of text.replace(/<!--[\s\S]*?-->|<[^<>\n]*>/g, '').split('\n')) {
    if (!/padding|spac(e|ing)|gap|margin|gutter/i.test(raw) || /"\w+":\s*\{/.test(raw) || /^#+\s/.test(raw)) continue;
    for (const [, n] of raw.matchAll(/(\d+(?:\.\d+)?)\s?px/g)) out.add(+n);
    if (/\b(letter|line|word)[- ]?spacing\b/i.test(raw)) continue; // type, not layout
    for (const [, n] of raw.matchAll(/(\d*\.?\d+)\s?rem\b/g)) out.add(+n * 16);
    // Bare numbers count only in a list ("4, 8, 12" or "144 / 64"), so a year or "two of 3" is not a value.
    const bare = raw.replace(/#[0-9a-f]{3,8}\b/gi, ' x ').replace(/\d*\.?\d+\s?(?:r?em|%|m?s|ch|[sdl]?v[hw]|fr|deg|°|x)(?![a-z])/gi, ' x ');
    for (const [run] of bare.matchAll(/(?<![\w.])\d+(?:\.\d+)?(?:\s?px)?(?:\s*(?:,|\/|\||·|\s)\s*\d+(?:\.\d+)?(?:\s?px)?(?![\w.]*\w))+/g)) for (const [n] of run.matchAll(/\d+(?:\.\d+)?/g)) if (+n > 0 && +n <= 320) out.add(+n);
  }
  return [...out].sort((a, b) => a - b);
}

// ---------- a sheet without --brand-* values ----------

async function withoutTokens(text, page) {
  const found = fromProse(text), out = { from: '', colors: {}, display: '', body: '', fonts: found.fonts, drawn: {}, radius: {}, origin: {} };
  const take = (values, source) => { for (const k of Object.keys(LABEL)) if (values[k] && !out.origin[k]) { out.origin[k] = source; if (k === 'display' || k === 'body') out[k] = values[k]; else out.colors[k] = values[k]; } };
  take(found, 'prose');
  if (page && Object.keys(LABEL).some(k => !out.origin[k])) try { take(fromCss(await pageCss(page)), 'built CSS'); } catch (e) { out.cssError = e.cause?.message || e.message; }
  const used = new Set(Object.values(out.origin));
  out.from = ['prose', 'built CSS'].filter(s => used.has(s)).join(' and ') || 'nothing';
  return out;
}

// Names in order of preference, without a "--", "color-" or "brand-" prefix.
const NAMES = { accent: ['accent', 'cta', 'primary', 'brand'], bg: ['bg', 'background', 'canvas', 'paper', 'page'], ink: ['ink', 'text', 'fg', 'foreground'], dark: ['dark', 'dark ground', 'night'] };
const bare = s => s.toLowerCase().replace(/^--/, '').replace(/^(brand|colou?r|clr|c)-(?=.)/, '').replace(/^(colou?r|clr)-(?=.)/, '');
const COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|rgba?\([^)]*\)/i;
// What a sheet writes next to a color when the name alone ("--void", "--amber") does not tell its job.
const JOB = { accent: /\baccent\b(?! (border|text|glyph))|\bCTA\b/i, bg: /\b(main|page|primary)( \w+)? (background|canvas)\b/i, ink: /\b(primary|main|body) text\b/i, dark: /\bdark (ground|scenes?|sections?|bands?)\b/i };

function fromProse(text) {
  const colors = [], out = { fonts: [] }; let heading = '';
  for (const line of text.replace(/<!--[\s\S]*?-->/g, '').split('\n')) {
    if (/^#+\s/.test(line)) { heading = line; continue; }
    // "| Label | value | use |" or "- **Label**: value"
    const cells = line.trim().startsWith('|') ? line.trim().replace(/^\||\|$/g, '').split('|').map(s => s.trim()) : null;
    const pair = cells || line.match(/^\s*(?:[-*+]\s+|\d+\.\s+)?([^:]{2,60}):\**\s*(.+)$/)?.slice(1) || [], label = (pair[0] || '').replace(/[*`_]/g, '').trim(), value = pair[1] || '';
    const at = line.search(COLOR);
    if (at >= 0 && !/\b(never|not|no|avoid|don['’]t|instead of)\b/i.test(line.slice(0, at))) {
      const names = [...line.matchAll(/--[a-z][\w-]*/gi)];
      if (names.length) names.forEach((m, i) => { const c = line.slice(m.index, names[i + 1]?.index).match(COLOR)?.[0]; if (c && parseColor(c)) colors.push({ name: bare(m[0]), value: c, job: i ? '' : line }); });
      else if (label && parseColor(line.match(COLOR)[0])) colors.push({ name: label.toLowerCase().replace(/\s*\(.*$/, ''), value: line.match(COLOR)[0], job: line });
    }
    if (/typ(e|o)|font/i.test(heading + ' ' + line)) {
      const f = fontName(value);
      if (f) {
        out.fonts.push(f);
        if (/\b(display|headlines?|headings?|titles?|h1)\b/i.test(label)) out.display ||= f;
        else if (/\b(body|text|paragraphs?|copy)\b/i.test(label)) out.body ||= f;
      }
      for (const [, name, job] of line.matchAll(/((?:[A-Z][\w-]*)(?: [A-Z][\w-]*){0,3})["'`*]* (?:for|on) (?:the |all )?(display|headlines?|headings?|titles?|body|text|paragraphs?|copy)\b/g)) {
        const n = fontName(name.replace(/^(Use|Set|Font|Fonts) /, '')); if (!n) continue;
        out.fonts.push(n); out[/^(body|text|para|copy)/.test(job) ? 'body' : 'display'] ||= n;
      }
    }
  }
  // An exact name first. "primary" and "brand" can mean many things in prose, so there the described job decides before them.
  const strict = { ...NAMES, accent: ['accent', 'cta'] };
  for (const k of Object.keys(NAMES)) out[k] = (colors.find(c => strict[k].includes(c.name)) || colors.find(c => JOB[k].test(c.job)) || colors.find(c => NAMES[k].includes(c.name)))?.value;
  return out;
}

/** The family at the start of a cell or value: `Fraunces`, "DM Sans", **Geist** or Bricolage Grotesque 800. Otherwise ''. */
function fontName(s) {
  s = s.trim();
  const marked = s.match(/^(?:\*\*|[`"'])+([^`*]+)/)?.[1], plain = s.match(/^([A-Z][\w-]*(?: [A-Z][\w-]*){0,3})(?=\s*(?:$|[,;.(|]|\d{3}\b))/)?.[1], name = first(marked || plain);
  return /^[a-z][\w .&-]{1,40}$/i.test(name) && !/\d(px|rem|em)\b/.test(name) && !/^(todo|none|font|family|typeface|n\/a|regular|normal|medium|(semi|extra)?-?bold|light|black|thin|italic|variable|uppercase|sentence case|inherit|clean|system|sans|serif|mono|desktop|mobile)\b/i.test(name) ? name : '';
}

/** All CSS of a page: style elements, linked stylesheets and their imports, in order. */
async function pageCss(url) {
  const get = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(`${r.status} for ${u}`); return { text: await r.text(), url: r.url }; };
  const seen = new Set();
  const sheet = async u => {
    if (seen.has(u) || seen.size >= 30) return ''; seen.add(u);
    try { const s = await get(u); return await imports(s.text, s.url); } catch { return ''; } // one missing file must not hide the others
  };
  const imports = async (css, base) => {
    css = css.replace(/\/\*[\s\S]*?\*\//g, ''); let head = '';
    for (const m of css.matchAll(/@import\s+(?:url\()?\s*["']?([^"')\s;]+)/g)) head += (await sheet(new URL(m[1], base).href)) + '\n';
    return head + css;
  };
  const html = await get(url); let css = '';
  for (const m of html.text.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>|<link\b[^>]*>/gi)) {
    if (m[1] !== undefined) { css += (await imports(m[1], html.url)) + '\n'; continue; }
    const href = m[0].match(/\bhref=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (href && /\brel=["']?[^"'>]*\bstylesheet\b/i.test(m[0])) css += (await sheet(new URL((href[1] || href[2] || href[3]).replace(/&amp;/g, '&'), html.url).href)) + '\n';
  }
  return css;
}

function fromCss(css) {
  const vars = {}, rules = [], faces = [];
  for (const [, sel, body] of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    const d = {}; for (const [, k, v] of body.matchAll(/(?:^|;)\s*([\w-]+)\s*:\s*((?:"[^"]*"|'[^']*'|\([^)]*\)|[^;"'(])*)/g)) d[k] = v.replace(/!important/, '').trim();
    if (/@font-face/.test(sel)) { const f = first(d['font-family']); if (f && !/fallback/i.test(f) && !faces.includes(f)) faces.push(f); continue; }
    for (const [k, v] of Object.entries(d)) if (k.startsWith('--')) vars[k] ??= v; // the first one is the default theme
    rules.push({ sel: sel.split(',').map(s => s.trim().toLowerCase()), d });
  }
  const resolve = (v, n = 0) => (v && n < 8 && /var\(/.test(v) ? resolve(v.replace(/var\(\s*(--[\w-]+)\s*(?:,([^()]*))?\)/g, (_, k, or) => vars[k] ?? or ?? ''), n + 1) : v || '').trim();
  const rule = (els, ...props) => { for (const el of els) for (const p of props) { const v = resolve(rules.findLast(r => r.sel.includes(el) && r.d[p])?.d[p]); if (v) return v; } return ''; };
  const color = v => { const c = resolve(v).match(COLOR)?.[0]; return c && (parseColor(c)?.[3] ?? 0) > 0.5 ? c : undefined; };
  const named = list => { for (const n of list) for (const k of Object.keys(vars)) if (bare(k) === n && color(vars[k])) return color(vars[k]); };
  const family = v => { const f = first(v); return f && !/^(inherit|initial|unset|revert|var\()/i.test(f) ? f : ''; };
  // "font: 600 2rem/1.1 'DM Sans', sans-serif": the family follows the size.
  const face = els => family(rule(els, 'font-family')) || family(rule(els, 'font').match(/(?:^|\s)(?:[\d.]+(?:px|r?em|%|vw)|(?:clamp|calc|min|max)\(.*\))(?:\s*\/\s*[\w.%]+)?\s+(.+)$/)?.[1]);
  const fontVar = (...names) => { for (const n of names) for (const k of Object.keys(vars)) if (bare(k) === n && family(resolve(vars[k]))) return family(resolve(vars[k])); return ''; };
  const page = ['body', 'html', ':root'], body = face(page) || fontVar('font-body', 'font-text', 'font-sans', 'body', 'sans');
  return {
    accent: named(NAMES.accent), dark: named(NAMES.dark),
    bg: named(NAMES.bg) || color(rule(page, 'background-color', 'background')), ink: named(NAMES.ink) || color(rule(page, 'color')),
    body, display: face(['h1']) || fontVar('font-display', 'font-heading', 'font-headline', 'display', 'heading') || (faces.length < 2 ? body || faces[0] : ''),
  };
}
