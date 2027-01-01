#!/usr/bin/env node
// copy-check.mjs - does the copy answer the six questions, before anyone approves it? (Steps 4 and 8)
//
// Usage:
//   node copy-check.mjs <project-dir>                      reads story.md and copy.md, usually in scrollscenes/
//   node copy-check.mjs <project-dir> --page <url|folder>  the same, and the built page
//   node copy-check.mjs <url or built folder>              the page alone, with weaker checks
// Options:
//   --cta "<text>"    the main action, if copy.md has no "CTA:" line
//   --json <file>     also write the full result as JSON
//
// The six questions: Promise, Problem, Whose problem, Benefits, Emotion, Next action. Answer them in the table
// "Six questions" of story.md, each with the line of the copy that says it. The script checks that
//   - every question has an answer, and the quoted line really is in copy.md (and on the page)
//   - the problem comes before the benefits
//   - the main action is one label with a verb and an object
// On a page it also looks for proof within one screen below the main action, and for the action itself on the
// first screen. Mark proof the script cannot know with data-proof. It reads English best.
// Without a table it falls back to the story's Promise, Stakes, Protagonist and Payoff lines and warns.
// It cannot tell strong copy from weak copy. Read the lines aloud for that.
// Exit code 0 = no FAIL, 1 = FAIL, 2 = error.
import fs from 'node:fs';
import path from 'node:path';
import { DESKTOP, MOBILE, Report, fatal, launch, parse, toUrl, visit, writeJson } from './lib/common.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--page', '--cta', '--json'], min: 1 });
const read = f => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '') : null);
const isProject = !/^https?:/i.test(pos[0]) && ['copy.md', 'story.md'].some(f => fs.existsSync(path.join(pos[0], f)));
if (!isProject && opts.page) fatal('no story.md or copy.md in ' + pos[0]);
const pageArg = isProject ? opts.page : pos[0];
const r = new Report('Copy check: ' + pos[0] + (isProject && opts.page ? ' and ' + opts.page : ''));

const plain = s => (s || '').replace(/[*`]/g, '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\s+/g, ' ').trim();
const norm = s => plain(s).toLowerCase().replace(/^["']+|["']+$/g, '').replace(/[.!]$/, ''), short = s => (s.length > 90 ? s.slice(0, 87) + '...' : s);
const unfilled = s => { const t = plain(s); return !t || /\bTODO\b/.test(t) || /<[^<>]{2,}>/.test(t.replace(/<\/?h[1-6]>/g, '')) || /^(\.\.\.|-|tbd|none|n\/a)$/i.test(t); };
const QUESTIONS = [
  ['Promise', /^promise/i, 'Promise', 'what changes for the reader'],
  ['Problem', /^(the )?problem/i, 'Stakes', 'what goes wrong today'],
  ['Whose problem', /^whose/i, 'Protagonist', 'who has it, in words they use for themselves'],
  ['Benefits', /^benefits?/i, 'Payoff', 'what they get, as results and not as features'],
  ['Emotion', /^emotion/i, null, 'what they should feel, and which line does it'],
  ['Next action', /^next (action|step)/i, null, 'the one thing to do now'],
];
const LAZY = /^(submit|click here|learn more|read more|continue|next|go|ok|send|more|discover|explore|get started|sign up|start now|start)$/i;
const judgeLabel = cta => {
  if (LAZY.test(cta)) return ['WARN', `"${cta}" fits any page. Say what happens: a verb and an object`];
  const n = cta.split(' ').length;
  return n > 6 ? ['WARN', `"${cta}" has ${n} words, 2 to 5 read faster`] : n < 2 ? ['WARN', `"${cta}" has no object`] : ['PASS', `"${cta}"`];
};

let cta = opts.cta || '', answers = [];
if (isProject) {
  const story = read(path.join(pos[0], 'story.md')), copy = read(path.join(pos[0], 'copy.md'));
  if (story == null) r.add('story.md', 'FAIL', 'file is missing');
  if (copy == null) r.add('copy.md', 'FAIL', 'file is missing');
  const ctas = [...new Set([...(copy || '').matchAll(/^\s*\**CTA:\**\s*(.+)$/gim)].map(m => plain(m[1]).replace(/"/g, '')))]; cta ||= ctas[0] || '';
  const section = (story || '').match(/^#{2,4}\s+Six questions[^\n]*\n([\s\S]*?)(?=^#{1,4}\s|(?![\s\S]))/im)?.[1];
  const rows = (section || '').split('\n').filter(l => /^\s*\|/.test(l)).map(l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(plain));
  const line = name => (story || '').match(new RegExp('^\\s*[-*]\\s+\\**' + name + '[^:\\n]{0,20}:\\**\\s*(.+)$', 'im'))?.[1];
  const flat = norm(copy), at = q => flat.indexOf(norm(q));
  for (const [name, re, older, why] of QUESTIONS) {
    const row = rows.find(c => re.test(c[0])), label = 'question: ' + name;
    if (row) {
      const [, answer, quote] = row;
      if (unfilled(answer)) { r.add(label, 'FAIL', 'no answer: ' + why); continue; }
      const where = unfilled(quote) ? -1 : at(quote);
      answers.push({ name, answer, quote: unfilled(quote) ? '' : quote.replace(/^"+|"+$/g, ''), at: where });
      if (unfilled(quote)) r.add(label, 'WARN', `answered, but no line of the copy says it: ${short(answer)}`);
      else if (copy != null && where < 0) r.add(label, 'FAIL', `this line is not in copy.md: ${short(quote)}`);
      else r.add(label, 'PASS', short(quote));
    } else if (name === 'Next action' && cta) { answers.push({ name, answer: cta, quote: cta, at: at(cta) }); r.add(label, 'PASS', cta); }
    else {
      const old = older && line(older);
      if (old && !unfilled(old)) { answers.push({ name, answer: plain(old), quote: '', at: -1 }); r.add(label, 'WARN', `only the story's "${older}" line answers it. Name the line of the copy that says it`); }
      else r.add(label, section != null || name === 'Promise' || name === 'Next action' ? 'FAIL' : 'WARN', 'no answer: ' + why);
    }
  }
  if (section == null) r.add('story.md: table "Six questions"', 'WARN', 'missing. Copy it from assets/story-template.md');
  const p = answers.find(a => a.name === 'Problem'), b = answers.find(a => a.name === 'Benefits');
  if (p?.at >= 0 && b?.at >= 0) r.add('the problem comes before the benefits', p.at < b.at ? 'PASS' : 'WARN', p.at < b.at ? '' : 'a benefit means little before the reader has seen the problem');
  if (ctas.length > 1) r.add('one main action', 'WARN', 'different labels: ' + ctas.join(' / '));
  if (cta) r.add('the action says what happens', ...judgeLabel(cta));
}

// ---------- the page ----------
/** Runs in the page. The hero's words, the main action, and what looks like proof within a screen below it. */
const scan = want => {
  const flat = s => (s || '').replace(/\s+/g, ' ').trim(), seen = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().height > 0;
  const h1 = document.querySelector('h1'), lede = document.querySelector('[data-lede]') || [...document.querySelectorAll('p')].find(p => h1 && (h1.compareDocumentPosition(p) & 4) && seen(p) && flat(p.innerText).length > 20);
  const label = e => flat(e.innerText || e.value || e.getAttribute('aria-label')), below = h1 ? h1.getBoundingClientRect().top : 0;
  const acts = [...document.querySelectorAll('main a, main button, main input[type=submit], section a, section button, a, button, input[type=submit]')].filter((e, i, a) => a.indexOf(e) === i && seen(e) && label(e));
  const hit = acts.filter(e => (want ? label(e).toLowerCase().includes(want.toLowerCase()) : !e.closest('nav, header') && e.getBoundingClientRect().top >= below && e.getBoundingClientRect().height >= 36));
  // The action of the hero counts, not its copy in the header.
  const main = hit.find(e => !e.closest('nav') && e.getBoundingClientRect().top >= below - 4) || hit[0], b = main?.getBoundingClientRect();
  const out = { lang: document.documentElement.lang || 'en', h1: flat(h1?.innerText), lede: flat(lede?.innerText), cta: main ? label(main) : '', labels: [...new Set(hit.map(label))], top: b ? Math.round(b.top) : null, onScreen: hit.some(e => { const q = e.getBoundingClientRect(); return label(e) === label(main) && q.top >= 0 && q.bottom <= innerHeight; }), input: !!main && !!main.closest('form')?.querySelector('input:not([type=hidden], [type=submit]), textarea'), proof: [], text: flat(document.body.innerText).slice(0, 60000) };
  if (!main) return out;
  const zone = e => { const q = e.getBoundingClientRect(); return seen(e) && q.top >= (h1 ? h1.getBoundingClientRect().top : 0) && q.top <= b.bottom + innerHeight; };
  const PROOF = [
    [/\b(trusted|used|loved|chosen|recommended|backed) by\b/i, 'named users'],
    [/\b\d[\d.,]*\s?(k|m|bn)?\s?\+?\s+([a-z-]+ )?(customers|teams|users|companies|businesses|developers|readers|subscribers|guests|people|reviews|stars|downloads|installs|sites|countries|makers|founders)\b/i, 'a number'],
    [/\b(\d(\.\d)?\s?(\/|out of)\s?(5|10)|★{3,}|rated \d)/i, 'a rating'], [/\b(as seen in|featured in|award|winner of)\b/i, 'press or an award'], [/\bsince (1[5-9]|20)\d\d\b/i, 'a history'],
  ];
  for (const e of document.querySelectorAll('[data-proof]')) if (zone(e)) out.proof.push({ kind: 'marked with data-proof', text: flat(e.innerText).slice(0, 70) });
  for (const e of document.querySelectorAll('blockquote, q')) if (zone(e)) out.proof.push({ kind: 'a quote', text: flat(e.innerText).slice(0, 70) });
  for (const e of document.querySelectorAll('p, li, span, strong, small, figcaption, dt, dd, div')) { if (e.children.length > 3 || !zone(e)) continue; const t = flat(e.innerText); if (t.length > 200) continue; for (const [re, kind] of PROOF) if (re.test(t) && !out.proof.some(p => p.kind === kind)) out.proof.push({ kind, text: t.slice(0, 70) }); }
  for (const e of document.querySelectorAll('ul, div')) { const pics = [...e.children].map(c => (c.matches('img, svg') ? c : c.children.length === 1 && c.querySelector(':scope > img, :scope > svg'))).filter(p => p && zone(p) && p.getBoundingClientRect().height <= 80); if (pics.length >= 4 && !flat(e.innerText)) { out.proof.push({ kind: 'a row of logos', text: pics.length + ' pictures' }); break; } }
  return out;
};
let pages;
if (pageArg) {
  const url = await toUrl(pageArg), browser = await launch(); pages = {};
  try { for (const [k, d] of [['desktop', DESKTOP], ['phone', MOBILE]]) { const p = await (await browser.newContext({ ...d, reducedMotion: 'reduce' })).newPage(); await visit(p, url, 400); pages[k] = await p.evaluate(scan, cta); } } catch (e) { console.error('ERROR: ' + e.message); await browser.close(); process.exit(2); }
  await browser.close();
  const { desktop: d, phone: m } = pages, hero = d.h1 + '. ' + d.lede, english = /^en/i.test(d.lang), soft = english ? 'WARN' : 'NOTE';
  if (!isProject) {
    const sentences = d.text.match(/[^.!?\n]{12,160}[.!?]/g) || [], says = re => (sentences.find(s => re.test(s)) || '').trim();
    const guess = (name, text, miss) => r.add(`question: ${name} (a guess from the page)`, text ? 'PASS' : soft, text ? short(text) : miss);
    r.add('question: Promise', d.h1 ? 'PASS' : 'FAIL', d.h1 ? short(d.h1) : 'no h1');
    guess('Problem', says(/\b(can't|cannot|can’t|won’t|don’t|nobody|no one|without|lost?|los(e|ing)|miss(ed|ing)?|break(s|ing)?|broke|fail(s|ed)?|stuck|slow|waste|wait(ing)?|buried|hidden|forgot(ten)?|late|too (many|much|late)|instead of|never)\b/i), 'no sentence names what goes wrong today');
    guess('Whose problem', /\b(for|you|your|teams?|parents|developers|founders|makers|guests)\b/i.test(hero) ? hero : '', 'headline and lede do not say who it is for');
    guess('Benefits', says(/\byou(’ll|'ll| will| can)?\s+(get|see|keep|know|save|have|own|sleep|ship|find|wake|stop)\b|\bso (that )?you\b|\bget (a|an|one|your|the)\b/i), 'no sentence says what the reader gets');
    r.add('question: Emotion', 'NOTE', 'only a person can judge this. Write it in the "Six questions" table of story.md');
    r.add('question: Next action', d.cta ? 'PASS' : 'FAIL', d.cta || 'no button found below the headline');
    if (d.cta) r.add('the action says what happens', ...judgeLabel(d.cta));
  } else {
    const tight = s => norm(s).replace(/\s/g, ''), gone = answers.filter(a => a.quote && !tight(d.text).includes(tight(a.quote)));
    r.add('the six lines are on the page', gone.length ? 'FAIL' : answers.some(a => a.quote) ? 'PASS' : 'NOTE', gone.length ? gone.map(a => `${a.name}: "${short(a.quote)}"`).slice(0, 3).join('; ') : answers.some(a => a.quote) ? '' : 'no line was named, so there is nothing to look for');
    if (!d.cta) r.add('the main action is on the page', 'FAIL', `no link or button contains "${cta}"`);
  }
  if (d.cta) {
    r.add('the main action is on the first screen', d.onScreen && m.onScreen, [!d.onScreen && `desktop: at ${d.top}px`, !m.onScreen && `phone: at ${m.top}px`].filter(Boolean).join(', ') || (d.input ? 'it is an input the visitor fills in' : ''));
    r.add('proof close to the first action', d.proof.length ? 'PASS' : soft, d.proof.length ? d.proof.slice(0, 3).map(p => `${p.kind}: "${p.text}"`).join('; ') + '. Check that it is true' : 'nothing within one screen below it. Move real proof up, or show the product at work. Never invent proof');
    if (cta && d.labels.length > 2) r.add('one label for the main action', 'WARN', d.labels.slice(0, 5).join(' / '));
  }
  if (!english) r.add('language', 'NOTE', `the page is in "${d.lang}". The word checks are made for English, so judge those lines yourself`);
}
r.print();
if (opts.json) writeJson(opts.json, { target: pos[0], page: pageArg || null, cta, answers, pages: pages && Object.fromEntries(Object.entries(pages).map(([k, { text, ...v }]) => [k, v])), checks: r.checks });
process.exit(r.exitCode);
