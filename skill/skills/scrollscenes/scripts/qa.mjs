#!/usr/bin/env node
// qa.mjs - run every check and print one GATE line (Step 8).
//
// Usage:
//   node qa.mjs <url or built folder> --level <L1..L5> --cta "<button text>" [options]
//   Two labels for the same action: --cta "Follow to unlock,Unlock free"
// Options:
//   --out <dir>       where reports and screenshots go (default: qa)
//   --project <dir>   working files (default: scrollscenes). brand.md and copy.md are used when found
//   --brand <file>    brand.md or brand.json, instead of the one in --project
//   --copy <file>     copy.md, instead of the one in --project. "none" skips it, for a baseline of an old page
//   --before <url, index.html or folder>   the old page: a side-by-side picture, and kept-check compares
//                     links, forms, headings and tracking. In polish, upgrade and overhaul mode a before/
//                     folder next to --project is found by itself
//   --mode <polish|upgrade|overhaul|new>   polish reports page-wide problems that already exist in
//                     --before as WARN, and lists files and text that changed (needs --before)
//   --style <SS-NN>   for the craft lint. Without it, the style named first in design-plan.md is used
//   --demo            unpublished page: noindex is allowed, canonical is only a warning
//   --only <a,b>      run some of: weight, inp, seo, visual, craft, brand, kept, slop, content, ambition
//
// A folder is served locally with gzip while the checks run. A full run takes 2 to 5 minutes, longer
// in polish mode, which also checks the old page. Run it in the background on a slow machine.
// Writes <out>/report.md, <out>/report.json, one .txt and .json per check, and the screenshots.
//
// Three tiers:
//   FAIL  Must-pass. One is enough for GATE: FAIL. Cannot be overruled.
//   WARN  Fix it, or overrule it with a written reason in <project>/qa-notes.md, one line each:
//           waive: <start of the check name> | <reason>
//         It then shows as WAIVED. A check about a pinned scene that covers text on a phone needs its
//         full name, scene and screen included, so one line cannot hide the next one. Patterns on the "Allowed patterns:" line of brand.md are waived already.
//   NOTE  Worth knowing, never blocks.
// Ambition, L2 to L5, not in Polish: ambition-check.mjs measures whether the climax keeps the treatment and the strength of the hero,
// and whether every section keeps its scene on a phone. Must-pass, whatever a waiver, a marker in the HTML or a reviewer says.
// It also warns when less than three fifths of the stretch from 50% to 85% of the scroll perform.
// A full run also reads the "Ambition review" in qa-notes.md (not in Polish). No verdict is a WARN. A verdict of
// FAIL is a FAIL. So is a PASS that is narrow, leaves a question open, or contradicts an answer or a measured failure.
// Clarity, Simplicity, Visual enough and Mobile first need PASS and a picture at every level. In Polish they are read from the "Fresh review".
// Polish round, in every mode: a full run and --only ambition read "## Polish round" in qa-notes.md. Every area needs a line, and the
// full run after it is the rerun. So the order is: run, fix, polish, run once more, review. Full runs are listed in <out>/runs.json.
// Missing is a WARN, and a FAIL when a review is already written down. No waiver counts.
// Review rounds: at most 2 in one job. A third one in qa-notes.md is a FAIL: stop, and give the user the open issues.
// Credits: more spent than the cap in intake.md, or anything spent without a cap, is a FAIL. The log in qa-notes.md has a row for each generation.
// The line before the last counts the tiers. The last line is GATE: PASS or GATE: FAIL.
// Exit code 0 = PASS, 1 = FAIL, 2 = error.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { fatal, hostLoad, parse, toUrl, writeJson } from './lib/common.mjs';
import { judgeCredits } from './lib/credits.mjs';
import { PHONE, SCORED, judge, judgePolish, judgeRound, judgeRounds } from './lib/review.mjs';
import { serve } from './lib/serve.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--level', '--cta', '--out', '--project', '--brand', '--copy', '--before', '--mode', '--style', '--only'], flags: ['--demo'], min: 1 });
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(opts.out || 'qa'), project = opts.project || 'scrollscenes';
const all = ['weight', 'inp', 'seo', 'visual', 'craft', 'brand', 'kept', 'slop', 'content', 'ambition'], only = opts.only ? opts.only.split(',') : all, mode = (opts.mode || '').toLowerCase(), changes = ['polish', 'upgrade', 'overhaul'].includes(mode);
const hasPage = d => fs.existsSync(d) && fs.readdirSync(d).some(f => /\.html?$/i.test(f)), beside = path.join(path.dirname(path.resolve(project)), 'before');
if (!opts.before && changes && hasPage(beside)) { opts.before = path.relative(process.cwd(), beside) || '.'; console.log('Old page: ' + opts.before); }
if (only.some(x => !all.includes(x))) fatal('--only accepts ' + all.join(', '));
if (!/^L[1-5]$/i.test(opts.level || '') && only.includes('weight')) fatal('--level L1..L5 is required');
if (mode && !['polish', 'upgrade', 'overhaul', 'new'].includes(mode)) fatal('--mode must be polish, upgrade, overhaul or new');
if (mode === 'polish' && !opts.before) fatal('--mode polish needs --before, to tell old problems from new ones');
if (!opts.cta) console.log('NOTE: no --cta given, so the call to action is not checked.');
fs.mkdirSync(out, { recursive: true });
const pick = (given, name) => given || (fs.existsSync(path.join(project, name)) ? path.join(project, name) : '');
const brand = pick(opts.brand, 'brand.md') || pick('', 'brand.json'), copy = opts.copy === 'none' ? '' : pick(opts.copy, 'copy.md');
const plan = pick('', 'design-plan.md'), style = opts.style || (plan && (fs.readFileSync(plan, 'utf8').match(/^[-*\s]*style\W+(SS-\d\d)\b/im) || [])[1]) || '';

const open = [];
const target = async s => { if (/^https?:/i.test(s)) return s; const p = fs.statSync(s, { throwIfNoEntry: false }); if (!p) fatal('not found: ' + s); const v = await serve(p.isDirectory() ? s : path.dirname(s)); open.push(v); return v.url + (p.isDirectory() ? '' : path.basename(s)); };
const url = await target(pos[0]), before = opts.before ? await target(opts.before) : '';

const run = (id, script, args, dir = out) => new Promise(done => {
  const json = path.join(dir, id + '.json'); fs.rmSync(json, { force: true });
  const p = spawn(process.execPath, [path.join(here, script), ...args, '--json', json]); let text = '';
  p.stdout.on('data', d => (text += d)); p.stderr.on('data', d => (text += d));
  p.on('close', code => {
    fs.writeFileSync(path.join(dir, id + '.txt'), text);
    let checks = [], brandFrom;
    try { const j = JSON.parse(fs.readFileSync(json, 'utf8')); brandFrom = j.brandFrom || j.brand?.from; checks = j.checks.map(c => ({ name: c.name, status: c.status || (c.ok ? 'PASS' : c.hard ? 'FAIL' : 'WARN'), detail: c.detail || '', ...(c.items ? { items: c.items } : {}), ...(c.exact ? { exact: true } : {}) })); } catch {}
    if (code === 2 || !checks.length) checks = [{ name: script + ' did not finish', status: 'FAIL', detail: text.trim().split('\n').slice(-2).join(' ') }];
    done({ id, checks, brandFrom });
  });
});
const cta = opts.cta ? ['--cta', opts.cta] : [], start = Date.now(), suites = [];
const weight = u => ['weight-check.mjs', [u, '--level', (opts.level || 'L4').toUpperCase(), ...cta]];
const inp = u => ['inp-check.mjs', [u, ...cta]];
// Weight and INP run alone, because they time the page. The others do not depend on timing.
if (only.includes('weight')) suites.push(await run('weight', ...weight(url)));
if (only.includes('inp')) suites.push(await run('inp', ...inp(url)));
const craft = u => ['craft-lint.mjs', [u, ...(opts.level ? ['--level', opts.level] : []), ...(style ? ['--style', style] : []), ...(mode ? ['--mode', mode] : []), ...(brand ? ['--brand', brand] : [])]];
const cinematic = mode !== 'polish' && !/^L1$/i.test(opts.level || '');
const rest = [
  only.includes('ambition') && cinematic && (() => run('ambition', 'ambition-check.mjs', [url, '--out', out, ...(opts.level ? ['--level', opts.level] : []), ...cta])),
  only.includes('visual') && (() => run('visual', 'visual-qa.mjs', [url, '--out', out, ...cta])),
  only.includes('seo') && (() => run('seo', 'seo-copy-check.mjs', [url, ...(copy ? ['--copy', copy] : []), ...(opts.demo ? ['--demo'] : [])])),
  only.includes('craft') && (() => run('craft', ...craft(url))),
  only.includes('brand') && brand && (() => run('brand', 'brand-match.mjs', [url, '--brand', brand, '--out', out, ...(before ? ['--before', before] : [])])),
  only.includes('kept') && opts.before && mode !== 'new' && (() => run('kept', 'kept-check.mjs', [pos[0], '--before', opts.before, ...(fs.existsSync(project) ? ['--reasons', project] : [])])),
  only.includes('slop') && (() => run('slop', 'anti-slop-check.mjs', [url, ...(brand ? ['--brand', brand] : [])])),
  only.includes('content') && (() => run('content', 'content-check.mjs', [pos[0], ...cta])),
].filter(Boolean);
await Promise.all([0, 1].map(async () => { for (let j; (j = rest.shift());) suites.push(await j()); }));

// In Polish mode the rest of the page is not ours. A failure that the old page has too is not a new one.
if (mode === 'polish') {
  const dir = path.join(out, 'before'); fs.mkdirSync(dir, { recursive: true });
  const old = [], jobs = [];
  if (only.includes('weight')) jobs.push(() => run('weight', ...weight(before), dir));
  if (only.includes('inp')) jobs.push(() => run('inp', ...inp(before), dir));
  if (only.includes('visual')) jobs.push(() => run('visual', 'visual-qa.mjs', [before, '--out', dir, ...cta], dir));
  if (only.includes('seo')) jobs.push(() => run('seo', 'seo-copy-check.mjs', [before, ...(opts.demo ? ['--demo'] : [])], dir));
  if (only.includes('craft')) jobs.push(() => run('craft', ...craft(before), dir));
  if (only.includes('content')) jobs.push(() => run('content', 'content-check.mjs', [opts.before, ...cta], dir));
  for (const j of jobs) old.push(await j());
  for (const s of suites) for (const c of s.checks) {
    const was = old.find(o => o.id === s.id)?.checks.find(o => o.name === c.name);
    // The craft lint lists the values it found. A value that the old page does not have is new, so the check counts in full.
    const fresh = was?.items && c.items ? c.items.filter(i => !was.items.includes(i)) : [];
    if (fresh.length && ['FAIL', 'WARN'].includes(c.status) && ['FAIL', 'WARN'].includes(was.status)) { c.detail = `new in this change: ${fresh.slice(0, 6).join('; ')}. All: ${c.detail}`; continue; }
    if (c.status === 'FAIL' && was?.status === 'FAIL') { c.status = 'WARN'; c.detail = 'already failing before this change; now: ' + c.detail; }
    else if (c.status === 'WARN' && was?.status === 'WARN') { c.status = 'NOTE'; c.detail = 'as before this change. ' + c.detail; }
  }
  // Everything outside the scope must stay. The script cannot know the scope, so it lists every difference.
  const lines = async u => new Set((await (await fetch(u)).text()).replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/?(b|i|em|strong|span|a|br|small|label|input|button|u|mark|abbr|sup|sub)\b[^>]*>/gi, ' ').split(/<[^>]+>/).map(t => t.replace(/\s+/g, ' ').replace(/ ([,.;:!?])/g, '$1').trim()).filter(t => t.length > 1));
  const [now, then] = await Promise.all([lines(url), lines(before)]), diff = [...[...then].filter(t => !now.has(t)).map(t => '- ' + t), ...[...now].filter(t => !then.has(t)).map(t => '+ ' + t)];
  const files = root => { const p = path.resolve(root), base = fs.existsSync(p) && (fs.statSync(p).isDirectory() ? p : path.dirname(p)), o = {}; if (!base) return null; const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name.startsWith('.') || e.name === 'node_modules') continue; const f = path.join(d, e.name); e.isDirectory() ? walk(f) : (o[path.relative(base, f)] = fs.readFileSync(f, 'base64')); } }; walk(base); return o; };
  const fa = files(pos[0]), fb = files(opts.before), changed = fa && fb ? [...new Set([...Object.keys(fa), ...Object.keys(fb)])].filter(f => fa[f] !== fb[f]) : null;
  suites.push({ id: 'scope', checks: [
    { name: 'text is unchanged', status: diff.length ? 'WARN' : 'PASS', detail: diff.length ? `${diff.length} difference(s), check that each is in scope: ` + diff.slice(0, 6).map(t => t.slice(0, 60)).join(' | ') : '' },
    ...(changed ? [{ name: 'changed files', status: 'PASS', detail: changed.join(', ') || 'none' }] : []),
  ] });
  const kb = id => { try { return JSON.parse(fs.readFileSync(path.join(id, 'weight.json'), 'utf8')).results.mobile.firstBytes / 1024; } catch { return null; } };
  const a = kb(out), b = kb(dir);
  if (only.includes('weight') && a != null && b != null) suites.find(s => s.id === 'weight').checks.push({ name: 'polish adds at most 100 KB to the mobile first load', status: a - b <= 100 ? 'PASS' : 'FAIL', detail: `${Math.round(b)} KB before, ${Math.round(a)} KB now` });
}
open.forEach(s => s.close());
if (only.includes('kept') && changes && !opts.before) suites.push({ id: 'kept', checks: [{ name: 'kept content', status: 'WARN', detail: 'no old page to compare with. Pass --before' }] });
if (only.includes('brand') && !brand) suites.push({ id: 'brand', checks: [{ name: 'brand match', status: 'FAIL', detail: `no brand file. Finish Step 2, or pass --brand` }] });

const order = suites.sort((a, b) => (all.indexOf(a.id) + 99) % 99 - (all.indexOf(b.id) + 99) % 99), list = order.flatMap(s => s.checks.map(({ items, ...c }) => ({ suite: s.id, ...c })));

// ---------- written waivers and the review record ----------
const notesFile = path.join(project, 'qa-notes.md'), notes = fs.existsSync(notesFile) ? fs.readFileSync(notesFile, 'utf8').replace(/<!--[\s\S]*?-->/g, '') : '', squash = s => s.toLowerCase().replace(/[`*"]/g, '').replace(/\s+/g, ' ').trim();
for (const [, what, why] of notes.matchAll(/^\s*(?:[-*]\s+)?waive:\s*([^|\n]+)\|\s*(.*)$/gim)) {
  if (what.trim().startsWith('<')) continue; // the template's example
  const w = squash(what), hit = w.length < 6 ? [] : list.filter(c => [c.name, `${c.suite}: ${c.name}`].some(x => (c.exact ? squash(x) === w : squash(x).startsWith(w))) || c.name.includes(`[${w}]`)), say = detail => list.push({ suite: 'waiver', name: what.trim(), status: 'NOTE', detail });
  if (why.trim().length < 20) say('not used: the reason is missing or too short');
  else if (hit.some(c => c.status === 'FAIL')) say('not used: a must-pass check cannot be overruled');
  else if (!hit.length) say(list.some(c => c.exact && squash(c.name).startsWith(w)) ? 'not used: this check needs its full name, with the scene and the screen' : 'matches no check in this run');
  else for (const c of hit) if (c.status === 'WARN') { c.status = 'WAIVED'; c.detail = `${why.trim()} (was: ${c.detail})`; }
}
if (all.every(x => only.includes(x))) {
  const review = (notes.split(/^##\s+Fresh review.*$/im)[1] || '').split(/^##\s/m)[0], asked = ['Seen before', 'Clean', 'Carried', ...(changes ? ['Old page did better'] : []), ...(mode === 'polish' ? [] : [...SCORED, PHONE])];
  const open = asked.filter(q => !new RegExp(`^\\s*[-*]?\\s*\\**${q}\\**:\\**[ \\t]*\\S.{9,}`, 'im').test(review));
  if (open.length) list.push({ suite: 'review', name: 'fresh review is recorded', status: 'NOTE', detail: `no answer in ${notesFile} for: ${open.join(', ')}. See qa-and-polish.md` });
}
// Credits: what was allowed, and what was spent. In every mode, because Polish without a cap means 0.
if (only.includes('ambition')) {
  const plans = ['intake.md', 'design-plan.md'].map(f => path.join(project, f)).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
  for (const c of judgeCredits(plans, notes, { polish: mode === 'polish', file: notesFile })) list.push({ suite: 'review', ...c });
}
// Polish has no ambition review: its fresh review carries the three scores and the phone verdict, in a full run and with --only ambition.
if (mode === 'polish' && only.includes('ambition')) for (const c of judgePolish(notes, { file: notesFile })) list.push({ suite: 'review', name: 'clarity, simplicity, visual enough and mobile first', ...c });
// Ambition: the measured checks and the reviewer's record, in a full run and with --only ambition.
if (mode !== 'polish' && only.includes('ambition')) {
  const measured = list.filter(c => c.suite === 'ambition' && c.status === 'FAIL').map(c => c.name);
  for (const c of judge(notes, { level: opts.level, measured, file: notesFile })) list.push({ suite: 'review', name: 'ambition review', ...c });
}
// Two independent review rounds at most, in every mode. Counted from what the notes say.
if (only.includes('ambition')) for (const c of judgeRounds(notes, { file: notesFile })) list.push({ suite: 'review', name: 'at most 2 review rounds', ...c });
// The polish round, and that the checks ran again after it. This run counts as that one, so there is never a need for a third.
const everything = all.every(x => only.includes(x)), log = path.join(out, 'runs.json'), print = fingerprint(pos[0]);
let runs = []; try { const old = JSON.parse(fs.readFileSync(log, 'utf8')); if (Array.isArray(old)) runs = old; } catch {} // none yet, or not readable
if (only.includes('ambition')) list.push({ suite: 'review', name: 'polish round, then the checks again', ...judgeRound(notes, { runs, print, full: everything, file: notesFile }) });
/** One short value for all files of a built folder, without the reports and the working files. An address has none. */
function fingerprint(target) {
  const p = path.resolve(target); if (/^https?:/i.test(target) || !fs.existsSync(p)) return null;
  const base = fs.statSync(p).isDirectory() ? p : path.dirname(p), skip = [out, path.resolve(project), beside], hash = createHash('sha256');
  const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const f = path.join(d, e.name); if (e.name.startsWith('.') || e.name === 'node_modules' || skip.includes(f)) continue; if (e.isDirectory()) walk(f); else if (e.isFile()) hash.update(path.relative(base, f) + '\0').update(fs.readFileSync(f)); } };
  walk(base); return hash.digest('hex').slice(0, 16);
}
const n = s => list.filter(c => c.status === s).length, pass = !n('FAIL'), load = hostLoad();
const partial = all.filter(x => !only.includes(x));
const gate = `GATE: ${pass ? 'PASS' : 'FAIL'} (${n('FAIL')} fail, ${n('WARN')} warn, ${n('PASS')} pass)${partial.length ? ' - partial run, without ' + partial.join(', ') : ''}`;
const craftN = s => list.filter(c => c.suite === 'craft' && c.status === s).length;
const tiers = `TIERS: must-pass ${n('FAIL')} failed | warn ${n('WARN')} open, ${n('WAIVED')} waived | note ${n('NOTE')}${only.includes('craft') ? ` | craft lint ${craftN('FAIL')} failed, ${craftN('WARN')} warn, ${craftN('WAIVED')} waived, ${craftN('PASS')} pass` : ''}`;
const brandFrom = suites.find(s => s.brandFrom)?.brandFrom;
const cell = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
fs.writeFileSync(path.join(out, 'report.md'), `# QA report

${gate}

${tiers}

- Page: ${/^https?:/i.test(pos[0]) ? pos[0] : '`' + pos[0] + '`'}
- Level: ${opts.level || 'not given'}${mode ? `. Mode: ${mode}` : ''}. Brand: ${brand || 'none'}${brandFrom ? ` (values from ${brandFrom})` : ''}. Copy: ${copy || 'none'}
- Date: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC, ${Math.round((Date.now() - start) / 1000)} s, ${load.text}${load.busy ? '. **Busy machine: LCP is not reliable.**' : ''}
- Weights: bytes over the network, headers included, cache off. ${/^https?:/i.test(pos[0]) ? 'Compression as the host sends it' : 'Served from the folder with gzip'}. Files and unpacked sizes are in weight.txt
- Numbers printed on the page must come from this run, and only if the machine was quiet
- Not covered here: Lighthouse, taste, the uniqueness gate, whether the CTA leads somewhere

${[['FAIL', 'Must-pass: fix these'], ['WARN', `Warn: fix, or overrule with a reason in ${notesFile}`], ['WAIVED', 'Waived with a reason'], ['NOTE', 'Notes: they never block']].map(([s, title]) => `## ${title}\n${list.filter(c => c.status === s).map(c => `- **${s}** ${c.suite}: ${c.name}. ${c.detail}`).join('\n') || 'Nothing.'}\n`).join('\n')}
## All checks
| Suite | Check | Result | Detail |
|---|---|---|---|
${list.map(c => `| ${c.suite} | ${cell(c.name)} | ${c.status} | ${cell(c.detail).slice(0, 160)} |`).join('\n')}
`);
writeJson(path.join(out, 'report.json'), { gate: pass ? 'PASS' : 'FAIL', target: pos[0], level: opts.level, mode, load, partial, tiers: { mustPassFailed: n('FAIL'), warnOpen: n('WARN'), warnWaived: n('WAIVED'), notes: n('NOTE') }, checks: list });
if (everything) writeJson(log, [...runs, { date: new Date().toISOString(), gate: pass ? 'PASS' : 'FAIL', print }].slice(-50));
for (const s of ['FAIL', 'WARN', 'WAIVED', 'NOTE']) for (const c of list) if (c.status === s) console.log(`${c.status}  ${c.suite}: ${c.name}${c.detail ? ': ' + c.detail : ''}`);
console.log('Report: ' + path.join(path.relative(process.cwd(), out) || '.', 'report.md'));
if (n('WARN')) console.log(`Open warnings: fix each one, or add a line to ${notesFile}: waive: <check name> | <reason>`);
console.log(tiers);
console.log(gate);
process.exit(pass ? 0 : 1);
