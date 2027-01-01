#!/usr/bin/env node
// eval-matrix.mjs - compare finished pages for the same brief, side by side: without and with the skill,
// or two versions of the skill. (For testing the skill, see evals/README.md)
//
// Usage:
//   node eval-matrix.mjs <arm>=<url or built folder> <arm>=<...> --level <L1..L5> --cta "<button text>" [options]
//   node eval-matrix.mjs --config matrix.json [options]
//   Example: node eval-matrix.mjs baseline=runs/plain/dist skill=runs/skill/dist --brief new-saas --level L2 --cta "Join the waitlist"
// Options:
//   --brief <name>    names the brief, also one from evals/evals.json (default: brief)
//   --out <dir>       default: eval-matrix
//   --only <a,b>      qa.mjs suites. Default: weight,inp,seo,visual,craft,slop
//   --config <file>   many briefs: {"briefs":[{"id":"new-saas","level":"L2","cta":"Join the waitlist",
//                       "arms":{"baseline":"runs/a/dist","skill":{"target":"runs/b/dist","cta":"Get a seat"}}}]}
//                     Paths are relative to the file. An arm may set its own cta and project
//   --demo            unpublished pages: noindex is allowed
//   --blind           also write blind/, with the arms as A, B... in random order. The key stays outside, in key.json
//   --shots-only      only the pictures, no checks
//
// The first arm is the one the others are compared with. Every arm gets the same checks: a brand sheet, copy
// file or waiver from scrollscenes/ is used only if every arm of the brief has a folder of its own.
// Writes matrix.md, matrix.json, gallery.html, and per page its screenshots and qa/ reports.
// The arms run one after the other, because the checks time the page. Allow 1 to 4 minutes per page, less with --only.
// Numbers do not judge taste. Exit code 0 = compared (also when pages fail their checks), 2 = error.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { fatal, hostLoad, launch, parse, scrollThrough, toUrl, visit, writeJson } from './lib/common.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--brief', '--level', '--cta', '--out', '--only', '--config'], flags: ['--demo', '--blind', '--shots-only'], min: 0 });
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(opts.out || 'eval-matrix'), slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
const known = (() => { try { return JSON.parse(fs.readFileSync(path.join(here, '../evals/evals.json'), 'utf8')).evals; } catch { return []; } })();

// ---------- what to compare ----------
let briefs, root = process.cwd();
if (opts.config) {
  if (!fs.existsSync(opts.config)) fatal('config not found: ' + opts.config);
  try { briefs = JSON.parse(fs.readFileSync(opts.config, 'utf8')).briefs; } catch (e) { fatal('config is not valid JSON: ' + e.message); }
  if (!Array.isArray(briefs) || !briefs.length) fatal('the config needs a "briefs" list'); root = path.dirname(path.resolve(opts.config));
} else {
  if (pos.length < 2) fatal('give at least two arms, such as baseline=<folder> skill=<folder>, or --config');
  briefs = [{ id: opts.brief || 'brief', arms: Object.fromEntries(pos.map(p => { const i = p.indexOf('='); if (i < 1 || /[/:?]/.test(p.slice(0, i))) fatal(`"${p}" needs a name: baseline=${p}`); return [p.slice(0, i), p.slice(i + 1)]; })) }];
  if (Object.keys(briefs[0].arms).length !== pos.length) fatal('two arms have the same name');
}
briefs = briefs.map((b, i) => {
  const id = String(b.id || 'brief-' + (i + 1)), level = String(b.level || opts.level || '').toUpperCase(), ref = known.find(e => e.name === id || String(e.id) === id);
  if (!/^L[1-5]$/.test(level)) fatal(`brief "${id}": a level L1..L5 is required`);
  const arms = Object.entries(b.arms || {}).map(([name, a]) => {
    if (typeof a === 'string') a = { target: a }; if (!a?.target) fatal(`brief "${id}", arm "${name}": no target`);
    const web = /^https?:/i.test(a.target), target = web ? a.target : path.resolve(root, a.target);
    if (!web && !fs.existsSync(target)) fatal(`brief "${id}", arm "${name}": not found: ${target}`);
    const dir = web ? null : fs.statSync(target).isDirectory() ? target : path.dirname(target);
    const project = a.project ? path.resolve(root, a.project) : dir && [path.join(dir, 'scrollscenes'), path.join(dir, '../scrollscenes')].find(d => fs.existsSync(d));
    return { name, target, shown: a.target, project: project && fs.existsSync(project) ? project : null, cta: a.cta || b.cta || opts.cta || '' };
  });
  if (arms.length < 2) fatal(`brief "${id}" needs at least two arms`);
  return { id: ref?.name || id, prompt: b.prompt || ref?.prompt || '', level, arms, files: arms.every(a => a.project) && new Set(arms.map(a => a.project)).size === arms.length };
});
for (const [what, names] of [['briefs', briefs.map(b => slug(b.id))], ...briefs.map(b => ['arms of ' + b.id, b.arms.map(a => slug(a.name))])]) if (new Set(names).size < names.length) fatal('two ' + what + ' have the same name');
fs.mkdirSync(out, { recursive: true });

// ---------- checks ----------
const suites = b => opts.only || 'weight,inp,seo,visual,craft,slop' + (b.files && b.arms.every(a => fs.existsSync(path.join(a.project, 'brand.md'))) ? ',brand' : '');
const json = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const load = hostLoad();
async function check(b, a) {
  const qa = path.join(a.dir, 'qa'), copy = b.files && b.arms.every(x => fs.existsSync(path.join(x.project, 'copy.md')));
  const args = [path.join(here, 'qa.mjs'), a.target, '--level', b.level, '--out', qa, '--only', suites(b), '--project', b.files ? a.project : path.join(qa, 'no-project'), ...(copy ? [] : ['--copy', 'none']), ...(a.cta ? ['--cta', a.cta] : []), ...(opts.demo ? ['--demo'] : [])];
  fs.rmSync(path.join(qa, 'report.json'), { force: true });
  const text = await new Promise(done => { let t = ''; const p = spawn(process.execPath, args, { timeout: 15 * 60000 }); p.stdout.on('data', d => (t += d)); p.stderr.on('data', d => (t += d)); p.on('close', () => done(t)); });
  const rep = json(path.join(qa, 'report.json')); if (!rep) return { error: text.trim().split('\n').slice(-2).join(' ') || 'qa.mjs did not finish' };
  const ran = opts.only ? opts.only.split(',') : suites(b).split(','), w = ran.includes('weight') && json(path.join(qa, 'weight.json'))?.results, inp = ran.includes('inp') && json(path.join(qa, 'inp.json'))?.results?.find(x => x.label === 'phone');
  const count = s => rep.checks.filter(c => c.suite === s && ['FAIL', 'WARN'].includes(c.status)).length, m = w?.mobile || {}, kb = x => (x == null ? null : Math.round(x / 1024));
  return {
    gate: rep.gate, mustPassFailed: rep.tiers.mustPassFailed, warnOpen: rep.tiers.warnOpen,
    firstKB: kb(m.firstBytes), scrollKB: kb(m.scrollBytes), lcp: m.lcpMs ?? null, cls: m.cls ?? null, inp: inp?.maxInteraction ?? null, fontKB: kb(m.fontBytes),
    seo: ran.includes('seo') ? count('seo') : null, craft: ran.includes('craft') ? count('craft') : null, slop: ran.includes('slop') ? count('slop') : null,
    failed: rep.checks.filter(c => c.status === 'FAIL').map(c => `${c.suite}: ${c.name}${c.detail ? '. ' + c.detail : ''}`),
  };
}

// ---------- pictures ----------
const VIEWS = [['hero-1440', 'First screen, 1440 px'], ['hero-390', 'First screen, phone'], ['full-1440', 'Whole page, 1440 px'], ['full-390', 'Whole page, phone']];
async function shoot(browser, a) {
  const url = await toUrl(a.target), notes = [];
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) for (const full of [false, true]) {
    // The whole page is taken with reduced motion, so that every scene shows its final state.
    const page = await (await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile && !full ? 2 : 1, reducedMotion: full ? 'reduce' : 'no-preference' })).newPage();
    await visit(page, url, full ? 400 : 1800); const file = path.join(a.dir, `${full ? 'full' : 'hero'}-${w}.jpg`);
    if (full) { await scrollThrough(page, 60); const tall = await page.evaluate(() => document.documentElement.scrollHeight), H = Math.min(tall, 16000); if (tall > H) notes.push(`full-${w} is cut at ${H} of ${tall}px`); await page.screenshot({ path: file, type: 'jpeg', quality: 70, fullPage: true, clip: { x: 0, y: 0, width: w, height: H } }); }
    else await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
    await page.context().close();
  }
  return notes;
}

for (const b of briefs) for (const a of b.arms) {
  a.dir = path.join(out, slug(b.id), slug(a.name)); fs.mkdirSync(a.dir, { recursive: true });
  if (opts['shots-only']) continue;
  const t = Date.now(); a.result = await check(b, a);
  console.log(`${b.id} / ${a.name}: ${a.result.error ? 'ERROR ' + a.result.error : `${a.result.gate}, ${a.result.mustPassFailed} fail, ${a.result.warnOpen} warn`} (${Math.round((Date.now() - t) / 1000)} s)`);
}
const browser = await launch(), jobs = briefs.flatMap(b => b.arms);
await Promise.all([0, 1].map(async () => { for (let a; (a = jobs.shift());) try { a.shotNotes = await shoot(browser, a); } catch (e) { a.shotNotes = ['no pictures: ' + e.message.split('\n')[0]]; } }));
await browser.close();

// ---------- the report ----------
const ROWS = [
  ['Gate', 'gate'], ['Must-pass checks failed', 'mustPassFailed'], ['Warnings open', 'warnOpen'], ['Mobile first load', 'firstKB', ' KB'], ['Mobile full scroll', 'scrollKB', ' KB'], ['Fonts', 'fontKB', ' KB'],
  ['LCP, phone', 'lcp', ' ms'], ['CLS, phone', 'cls'], ['Slowest press, phone', 'inp', ' ms'], ['SEO findings', 'seo'], ['Craft findings', 'craft'], ['Generic-design tells', 'slop'],
];
const cell = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' '), show = (x, first, k, unit = '') => {
  const v = x?.[k], f = first?.[k]; if (x?.error) return k === 'gate' ? 'ERROR' : '-'; if (v == null) return '-';
  if (typeof v !== 'number' || x === first || typeof f !== 'number' || v === f) return v + unit;
  return `${v}${unit} (${v > f ? '+' : ''}${unit && f ? Math.round((v / f - 1) * 100) + '%' : +(v - f).toFixed(3)})`;
};
const failedOnes = b => b.arms.filter(a => a.result?.failed?.length || a.result?.error);
const md = `# Eval matrix

- Date: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC, ${load.text}${load.busy ? '. **Busy machine: do not compare LCP and slowest press.**' : ''}
- In brackets: the difference from the first arm. For every row except the gate, lower is better
- One run per page. A single pair shows a difference, not that the skill caused it

${briefs.map(b => `## ${b.id} (${b.level})
${b.prompt ? '\n> ' + b.prompt.replace(/\n+/g, ' ') + '\n' : ''}
${opts['shots-only'] ? 'Pictures only, no checks.' : `| | ${b.arms.map(a => cell(a.name)).join(' | ')} |
|---|${b.arms.map(() => '---|').join('')}
${ROWS.filter(([, k]) => b.arms.some(a => a.result?.error || a.result?.[k] != null)).map(([label, k, unit]) => `| ${label} | ${b.arms.map(a => show(a.result, b.arms[0].result, k, unit)).join(' | ')} |`).join('\n')}

Suites: ${suites(b)}. Files from \`scrollscenes/\`: ${b.files ? 'used for every arm' : 'not used, because not every arm has a folder of its own'}.
${failedOnes(b).map(a => `\n**${a.name}**, must-pass failures:\n${(a.result.error ? [a.result.error] : a.result.failed).map(f => '- ' + f).join('\n')}\n`).join('')}`}
${b.arms.map(a => `- ${a.name}: \`${a.shown}\`. Pictures and reports in [${slug(a.name)}](${slug(b.id)}/${slug(a.name)}/)${a.shotNotes?.length ? '. ' + a.shotNotes.join('. ') : ''}`).join('\n')}
`).join('\n')}
Look at [gallery.html](gallery.html) before you draw a conclusion, and fill in the rubric from \`evals/README.md\`.
`;
fs.writeFileSync(path.join(out, 'matrix.md'), md);

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const gallery = (groups, title) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title>
<style>:root{color-scheme:light dark}body{font:16px/1.5 system-ui,sans-serif;margin:24px}h2{margin-top:56px}blockquote{margin:0 0 16px;max-width:70ch}.row{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:16px;margin:0 0 32px}figure{margin:0}figcaption{font-weight:600;margin-bottom:4px}img{display:block;width:100%;height:auto}.phone img{max-width:390px}.full div{height:80vh;overflow:auto;border:1px solid #8886}</style>
<h1>${title}</h1><p>Whole pages are taken with reduced motion and scroll together. Open the real pages to judge the motion.</p>
${groups.map(g => `<h2>${esc(g.title)}</h2>${g.prompt ? `<blockquote>${esc(g.prompt)}</blockquote>` : ''}
${VIEWS.map(([v, label]) => `<h3>${label}</h3><div class="row ${v.startsWith('full') ? 'full' : ''} ${v.endsWith('390') ? 'phone' : ''}" style="--n:${g.arms.length}">${g.arms.map(a => `<figure><figcaption>${esc(a.label)}</figcaption><div${v.startsWith('full') ? ' tabindex="0"' : ''}><img src="${a.src(v)}" alt="${esc(a.label)}, ${label.toLowerCase()}"></div></figure>`).join('')}</div>`).join('\n')}`).join('\n')}
<script>for (const row of document.querySelectorAll('.full')) { const all = [...row.querySelectorAll('div')]; let lead; for (const d of all) { for (const e of ['pointerenter', 'focus', 'touchstart']) d.addEventListener(e, () => (lead = d), { passive: true }); d.addEventListener('scroll', () => { if (d !== lead) return; const p = d.scrollTop / Math.max(1, d.scrollHeight - d.clientHeight); for (const o of all) if (o !== d) o.scrollTop = p * (o.scrollHeight - o.clientHeight); }); } }</script></html>
`;
fs.writeFileSync(path.join(out, 'gallery.html'), gallery(briefs.map(b => ({ title: `${b.id} (${b.level})`, prompt: b.prompt, arms: b.arms.map(a => ({ label: a.name, src: v => `${slug(b.id)}/${slug(a.name)}/${v}.jpg` })) })), 'Eval matrix'));
if (opts.blind) {
  const dir = path.join(out, 'blind'), key = {}; fs.mkdirSync(dir, { recursive: true });
  const groups = briefs.map(b => {
    const order = b.arms.map(a => [Math.random(), a]).sort((x, y) => x[0] - y[0]).map(x => x[1]); key[b.id] = {};
    return { title: b.id, prompt: b.prompt, arms: order.map((a, i) => { const L = String.fromCharCode(65 + i); key[b.id][L] = a.name; for (const [v] of VIEWS) { const f = path.join(a.dir, v + '.jpg'); if (fs.existsSync(f)) fs.copyFileSync(f, path.join(dir, `${slug(b.id)}-${L}-${v}.jpg`)); } return { label: L, src: v => `${slug(b.id)}-${L}-${v}.jpg` }; }) };
  });
  fs.writeFileSync(path.join(dir, 'gallery.html'), gallery(groups, 'Which page answers the brief better?')); writeJson(path.join(out, 'key.json'), key);
}
writeJson(path.join(out, 'matrix.json'), { date: new Date().toISOString(), load, briefs: briefs.map(b => ({ id: b.id, prompt: b.prompt, level: b.level, suites: opts['shots-only'] ? '' : suites(b), projectFiles: b.files, arms: b.arms.map(a => ({ name: a.name, target: a.shown, cta: a.cta, ...a.result, notes: a.shotNotes })) })) });
console.log('Wrote matrix.md, matrix.json and gallery.html' + (opts.blind ? ', blind/ and key.json' : '') + ' to ' + (path.relative(process.cwd(), out) || '.'));
process.exit(briefs.some(b => b.arms.some(a => a.result?.error)) ? 2 : 0);
