// What content-check.mjs looks for. Not a command. The text rules are plain functions, so they can be tested without a browser.

const words = s => s.split(/\s+/).filter(Boolean), flat = s => String(s ?? '').replace(/\s+/g, ' ').trim(), short = s => (s.length > 80 ? s.slice(0, 77) + '...' : s);

// ---------- generated and template copy ----------
/** Measured values with a label in front, sold as a tip. They repeat what the page or the data already shows. */
const MEASURED = [
  /^(type|font|size|heading) (ratio|scale|sizes?)\s*:.*\d\s*px/i, /^scroll (mechanics|behaviou?r)\s*:/i, /^above[- ]the[- ]fold\b[^:]{0,30}\b(setup|layout|conversion)\s*:/i,
  /^(page|mobile|desktop|first)[ -](weight|load)\s*:\s*[\d.,]+\s*[km]b\b/i, /^(colou?rs?|palette|colou?r palette)\s*:\s*#[\da-f]{3,8}\b/i, /^motion\s*:.*\d+ (css )?(transitions|animations|keyframes)\b/i,
];
/** What a script writes when it found nothing. Never advice, and often simply wrong. */
const EMPTY = [
  /\bno (explicit |clear |visible |obvious )*(buttons?|ctas?|call[- ]to[- ]actions?|h1s?|headlines?|headings?|hero|fonts?|animations?|pricing|proof|sticky elements?) (was |were |is |are |could be )?(detected|found|identified|extracted)\b/i,
  /\b(undefined|null|nan)\s?(px|ms|kb|mb|%)/i, /\bnot (detected|measured|available)\s+(px|desktop h1|h1)\b/i, /\$\{[^}]*\}|\{\{[^}]*\}\}/,
];
const H1_SIZE = /(\d+(?:\.\d+)?)\s*px\s+(?:\w+\s+){0,2}h1\b|\bh1\b(?:\s+(?:is|of|at|size|in)){0,3}\s*:?\s*(\d+(?:\.\d+)?)\s*px/gi;

/** The start that a template would share: a label of two or more words before a colon, or else the first four words. Numbers count as the same. */
const start = t => { const label = t.match(/^([^:.!?"\u201c]{6,50}):\s/)?.[1]; return (label && words(label).length > 1 ? label + ':' : words(t).slice(0, 4).join(' ')).toLowerCase().replace(/(?<![a-z\d])\d+([.,]\d+)*/g, 'N'); };

/**
 * units: [{ text, group, where }]. A group is one kind of text: a JSON field, the list items or the descriptions of a site.
 * entries: [{ where, h1: [numbers], typed: boolean, texts: [] }], the records of a data file, to compare claims with values.
 * Returns [{ id, name, status, detail }], one per rule.
 */
export function judgeText(units, entries = []) {
  const list = units.map(u => ({ ...u, text: flat(u.text) })).filter(u => u.text), out = [], say = (id, name, bad, status, what) => out.push({ name: `${name} [${id}]`, status: bad.length ? status : 'PASS', detail: bad.length ? `${what} ${bad.slice(0, 4).join('; ')}${bad.length > 4 ? `; and ${bad.length - 4} more` : ''}` : '' });
  const quote = u => `"${short(u.text)}" (${u.where})`;

  const groups = new Map(); for (const u of list) groups.set(u.group, [...(groups.get(u.group) || []), u]);
  const same = [], twins = [];
  for (const [group, all] of groups) {
    const meta = /description$/.test(group), long = all.filter(u => words(u.text).length >= 4), need = Math.max(3, Math.ceil(long.length * 0.1)), count = (key, fits) => { const m = new Map(); for (const u of long) if (fits(u)) m.set(key(u.text), [...(m.get(key(u.text)) || []), u]); return [...m].filter(([, v]) => v.length >= need); };
    // Short lines may start alike ("Read the full ..."). From seven words on, or after a label, it is a template.
    for (const [k, v] of count(start, u => words(u.text).length >= 7 || start(u.text).endsWith(':'))) same.push(`${v.length} of ${all.length} in ${group} start with "${k}"`);
    if (!meta) continue;
    for (const [k, v] of count(t => words(t).slice(-5).join(' ').toLowerCase(), u => words(u.text).length >= 9)) same.push(`${v.length} of ${all.length} in ${group} end with "${k}"`);
    const seen = new Map(); for (const u of all) seen.set(u.text, [...(seen.get(u.text) || []), u.where]); for (const [t, w] of seen) if (w.length > 1) twins.push(`"${short(t)}" on ${w.slice(0, 3).join(', ')}`);
  }
  say('template-prefix', 'no repeated template openings', same, 'WARN', 'Write each one for its own subject:');
  say('same-description', 'every page has its own description', twins, 'WARN', 'The same text:');
  say('measured-advice', 'advice says what to do, not what was measured', list.filter(u => MEASURED.some(re => re.test(u.text))).map(quote), 'WARN', 'Say what to do and why it works there:');
  const wrong = list.filter(u => EMPTY.some(re => re.test(u.text))).map(quote), off = [];
  for (const e of entries) for (const t of e.texts.map(flat)) for (const m of t.matchAll(H1_SIZE)) {
    const n = +(m[1] || m[2]); if (!e.h1.length) { if (e.typed) wrong.push(`"${short(t)}" (${e.where}, where no H1 was measured)`); } else if (!e.h1.some(v => Math.abs(v - n) <= 1)) off.push(`"${short(t)}" (${e.where}, measured ${[...new Set(e.h1)].join(' and ')} px)`);
  }
  say('wrong-claim', 'no empty result or unsupported claim in the copy', wrong, 'FAIL', 'Look at the subject and write what is true, or leave it out. An example inside a mock-up gets data-mockup:');
  if (off.length) say('value-mismatch', 'sizes in the copy match the measured ones', off, 'WARN', 'Check:');
  return out;
}

/** Every text of a JSON value, grouped by field, and its records with their H1 sizes. With fields, only the text in those. */
export function readJson(data, file, fields = []) {
  const units = [], entries = [], isObj = v => v && typeof v === 'object';
  const walk = (v, path, group, where) => {
    if (typeof v === 'string') return units.push({ text: v, group: `${file} ${group || 'text'}`, where: `${where} ${path}`.trim() });
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}[${i}]`, group, where));
    if (isObj(v)) for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k, group ? `${group}.${k}` : k, where);
  };
  const lists = Array.isArray(data) ? [data] : isObj(data) ? Object.values(data).filter(v => Array.isArray(v) && v.some(x => isObj(x) && !Array.isArray(x))) : [], records = Array.isArray(data) || (isObj(data) && Array.isArray(data.entries)) ? (Array.isArray(data) ? data : data.entries) : lists.length === 1 && Object.keys(data).length < 4 ? lists[0] : [data];
  records.forEach((e, i) => {
    const where = `${file}: ${(isObj(e) && (e.slug || e.id || e.name || e.title)) || i + 1}`, h1 = [], texts = []; let typed = false;
    const dig = v => { if (typeof v === 'string') texts.push(v); else if (Array.isArray(v)) v.forEach(dig); else if (isObj(v)) for (const [k, x] of Object.entries(v)) { if (/^h1/i.test(k)) { typed = true; for (const n of isObj(x) ? Object.values(x) : [x]) { const m = typeof n === 'number' ? n : parseFloat(n); if (m > 0) h1.push(m); } } else if (/type_?scale/i.test(k)) typed = true; dig(x); } };
    dig(e); entries.push({ where, h1, typed, texts }); walk(e, '', '', where);
  });
  return fields.length ? { units: units.filter(u => fields.some(f => u.group.split(/[ .]/).includes(f))), entries: [] } : { units, entries };
}

/** Runs in the page, on raw HTML that is parsed but not shown. Examples and mock-ups are skipped. */
export const readHtml = html => {
  const doc = new DOMParser().parseFromString(html, 'text/html'), t = e => (e.textContent || '').replace(/\s+/g, ' ').trim();
  doc.querySelectorAll('script, style, svg, template, noscript, [data-exhibit], [data-mockup]').forEach(e => e.remove());
  const own = e => ![...e.children].some(c => c.matches('p, li, ul, ol, dl, div, h1, h2, h3, h4')) && !e.closest('nav, footer');
  return { description: (doc.querySelector('meta[name=description i]')?.content || '').trim(), texts: [...doc.querySelectorAll('p, li, dd, td, h1, h2, h3, h4, figcaption')].filter(own).map(e => ({ kind: /^H/.test(e.tagName) ? 'headings' : e.tagName === 'LI' ? 'list items' : 'paragraphs', text: t(e) })).filter(x => x.text) };
};

// ---------- the main ask ----------
/** Runs in the page. Where the main action is asked for, and how loudly: a filled or outlined button or a form is loud, a text link is quiet. */
export const findAsks = want => {
  document.querySelectorAll('details').forEach(d => (d.open = true));
  const clean = s => (s || '').replace(/\s+/g, ' ').trim(), low = s => clean(s).toLowerCase(), box = e => e.getBoundingClientRect(), seen = e => e.checkVisibility({ visibilityProperty: true }) && box(e).height > 0 && box(e).width > 1;
  const label = e => clean(e.innerText || e.value || e.getAttribute('aria-label')), alpha = c => (c === 'transparent' ? 0 : +(c.match(/rgba\([^)]*,\s*([\d.]+)\)|\/\s*([\d.]+)\)/)?.slice(1).find(Boolean) ?? 1));
  const all = [...document.querySelectorAll('a[href], button, [role=button], input[type=submit]')].filter(e => seen(e) && label(e) && !/^skip to\b/i.test(label(e)) && !e.closest('[data-exhibit], [data-mockup]'));
  const ground = e => { for (let p = e.parentElement; p; p = p.parentElement) { const c = getComputedStyle(p).backgroundColor; if (alpha(c) > 0.5) return c; } return 'rgb(255, 255, 255)'; };
  const loud = e => { const s = getComputedStyle(e), b = box(e); if (b.height < 28) return false; return (alpha(s.backgroundColor) > 0.15 && s.backgroundColor !== ground(e)) || /gradient|url/.test(s.backgroundImage) || ['Top', 'Right', 'Bottom', 'Left'].every(k => parseFloat(s[`border${k}Width`]) >= 1 && s[`border${k}Style`] !== 'none' && alpha(s[`border${k}Color`]) > 0.15); };
  const h1 = document.querySelector('h1'), top = h1 ? box(h1).top : 0; let names = want.map(low), guessed = false;
  if (!names.length) { const m = all.find(e => !e.closest('nav, header, footer') && box(e).top >= top && loud(e)); if (!m) return { zones: [], guessed: true }; names = [low(label(m))]; guessed = true; }
  const link = e => { const h = e.getAttribute('href'); return h && !/^(#|\/|#top|javascript:.*)$/i.test(h) ? e.href : ''; }, goal = e => { const h = e.getAttribute('href') || ''; return /^#./.test(h) ? document.getElementById(decodeURIComponent(h.slice(1))) : null; };
  const core = all.filter(e => names.some(n => low(label(e)).includes(n))); if (!core.length) return { zones: [], guessed, label: names[0] };
  // The same ask in other words: the same address, a jump to the place of the ask, the button inside that place, or a shorter label.
  const hrefs = new Set(core.map(link).filter(Boolean)), places = core.map(goal).filter(Boolean);
  const mine = all.filter(e => core.includes(e) || hrefs.has(link(e)) || places.some(p => p.contains(e) && e.matches('form button:not([type=button]), form input[type=submit]')) || core.some(c => { const g = goal(e); const to = goal(c); return g && g !== document.body && !g.matches('main') && g.contains(c) && (!to || g.contains(to)); }) || names.some(n => low(label(e)).length > 4 && n.startsWith(low(label(e)) + ' ')));
  const fixed = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/fixed|sticky/.test(s.position) && box(p).height < innerHeight * 0.4) return p; } return null; };
  const zoneOf = e => { const bar = fixed(e), head = e.closest('body > header, body > nav, body > * > header') || (e.closest('header, nav') && box(e).top + scrollY < 140 ? e.closest('header, nav') : null); if (head) return ['header', 'header']; if (bar) return [bar, 'sticky bar']; if (e.closest('footer')) return [e.closest('footer'), 'footer']; const s = e.closest('section') || e.closest('main > *') || e.closest('body > *'); const h = s.querySelector('h1, h2, h3'); return [s, h ? `"${clean(h.innerText).slice(0, 40)}"` : s.id ? '#' + s.id : 'a section']; };
  const zones = new Map();
  for (const e of mine) { const [node, name] = zoneOf(e), z = zones.get(node) || { name, loud: false, labels: [] }, form = e.closest('form'); z.loud ||= loud(e) || !!form?.querySelector('input:not([type=hidden], [type=submit]), textarea'); if (!z.labels.includes(label(e))) z.labels.push(label(e)); zones.set(node, z); }
  return { zones: [...zones.values()], guessed, label: names[0] };
};
export function judgeAsks({ zones, guessed, label }) {
  const name = 'the main ask stands in one place [single-ask]', note = guessed ? '. The action is a guess, pass --cta' : ''; if (!zones.length) return { name, status: 'NOTE', detail: (label ? `no link or button says "${label}"` : 'no main action found') + note };
  const say = z => `${z.name} (${z.labels.slice(0, 2).join(', ')})`, big = zones.filter(z => z.loud), quiet = zones.filter(z => !z.loud && z.name !== 'footer').slice(big.length ? 0 : 1);
  if (big.length > 1) return { name, status: 'WARN', detail: `asked loudly in ${big.length} places: ${big.map(say).join('; ')}. Keep the clearest one, and at most one quiet text link, for example in the header${note}` };
  if (quiet.length > 1) return { name, status: 'WARN', detail: `${quiet.length} places repeat it as a text link: ${quiet.map(say).join('; ')}. One quiet repeat is enough${note}` };
  return { name, status: 'PASS', detail: `${big.length ? say(big[0]) : 'only as text links'}${quiet.length ? `, repeated quietly in ${say(quiet[0])}` : ''}${note}` };
}

// ---------- sample content ----------
/** Runs in the page at 390 px. The sections that show a sample: marked with data-sample, or named like one. */
export const findSamples = () => {
  const clean = s => (s || '').replace(/\s+/g, ' ').trim(), NAMED = /\b(sample|latest|recent|last|example|this week.s) (issue|edition|letter|episode|article|post|chapter|lesson)\b|\binside (an?|the|this|every|last) [\w' -]{0,20}(issue|edition|letter|episode|chapter)\b|\bwhat.s (inside|in (an?|every|each|the) )/i;
  const marked = [...document.querySelectorAll('[data-sample]')], named = marked.length ? [] : [...document.querySelectorAll('h2, h3')].filter(h => NAMED.test(h.innerText)).map(h => h.closest('section')).filter(Boolean);
  return [...new Set([...marked, ...named])].filter(e => e.checkVisibility() && !e.querySelector('h1')).map(e => ({
    name: clean(e.querySelector('h2, h3')?.innerText || e.id || 'sample').slice(0, 50), screens: +(e.getBoundingClientRect().height / 844).toFixed(1),
    held: [...e.querySelectorAll('*')].some(x => getComputedStyle(x).position === 'sticky' && x.getBoundingClientRect().height > 560), link: [...e.querySelectorAll('a[href]')].some(a => a.checkVisibility() && !/^(#.*|javascript:.*|mailto:.*|)$/i.test(a.getAttribute('href'))),
  }));
};
export const judgeSamples = list => list.flatMap(s => [
  s.held ? { name: 'sample content is compact on a phone [sample-length]', status: 'NOTE', detail: `"${s.name}" holds a scene while it scrolls, so its length is not judged` }
    : { name: 'sample content is compact on a phone [sample-length]', status: s.screens > 3 ? 'WARN' : 'PASS', detail: `"${s.name}" is ${s.screens} phone screens${s.screens > 3 ? '. Keep it under 3: show every recurring part in a line or two, and link to the full one' : ''}` },
  { name: 'sample content links to the full item [sample-link]', status: s.link ? 'PASS' : 'WARN', detail: s.link ? '' : `"${s.name}" has no link to a full issue or article` },
]);
