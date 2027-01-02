// Reads the reviews in qa-notes.md and decides what they are worth. Used by qa.mjs. Not a command.
// Every review scores clarity, simplicity and visual enough: PASS or FAIL, with the picture it was seen in. That holds at every level and in Polish.
// So does the phone verdict, "Mobile first": the hero, the climax, the second act and the CTA each work as designed at 390 px.
// A PASS counts only when it is whole: every question answered, each new one with the picture it was seen in, no answer NO or FAIL,
// no known defect in its own words, and no measured failure against it. A "narrow pass" is a FAIL.

/** The questions that only the eye can answer in full. Each needs YES or NO and the name of the picture. */
export const SEEN = ['Climax keeps the treatment', 'Phone keeps every scene', 'Climax beats the hero', 'No empty scene'];
/** The three scores of every review. Each needs PASS or FAIL and the name of the picture. */
export const SCORED = ['Clarity', 'Simplicity', 'Visual enough'];
/** The phone verdict: PASS or FAIL, a picture of the phone, and a yes or no for each part. L1 and Polish have fewer parts. */
export const PHONE = 'Mobile first';
const PARTS = { hero: /\bhero\b/i, climax: /\bclimax\b/i, 'second act': /\bsecond act\b/i, CTA: /\b(CTA|button|main action)\b/i }, PART_NO = /\b(hero|climax|second act|CTA|button|main action)[ :=]{1,2}(no|fail)\b/i;
const ASKED = ['Godly or Awwwards', 'Performs or explains', 'Centerpiece'];
const HEDGE = /\b(narrow(ly)?|bare?ly|borderline|marginal(ly)?|only just|just about|just enough|scrap(es|ed|ing) (by|through)|with reservations?|conditional(ly)?|more or less)\b/i;
const DEFECT = /\b(line[- ]art|plain text|text[- ]only|only text|nothing but text|text[- ]walls?|walls? of text|plain list|flat (svg|vector|drawing|drawn|dial|illustration|line)\w*|weaker than the hero|anti-?climax|dead(est)? (screen|text|stretch|section)\w*|falls? back to|climax (is|feels|lands|looks|stays) (flat|weak|weaker|calm|small)\w*)\b/gi;
const DENIED = /\b(no|not|never|without|nowhere|none|nothing|instead of|rather than|isn't|doesn't|don't|aren't)\b[^.;]{0,40}$/i;
const PICTURE = /[\w-]+\.(jpe?g|png|webp)\b/i, ON_PHONE = /\b(3[69]0[\w-]*|[\w-]*(mobile|phone)[\w-]*)\.(jpe?g|png|webp)\b/i;

const named = s => { for (const m of s.matchAll(DEFECT)) if (!DENIED.test(s.slice(0, m.index))) return m[0]; return ''; };
/** The text under every "## <title>" heading, all rounds together. */
const sections = (notes, title) => notes.split(new RegExp(`^##\\s+${title}.*$`, 'im')).slice(1).map(s => s.split(/^##\s/m)[0]);
/** Lines without the template's <placeholders>, and the last answer given to a question. */
const filled = text => text.split('\n').filter(l => !/<[^>]+>/.test(l));
const reader = lines => q => lines.map(l => l.match(new RegExp(`^\\s*[-*]?\\s*\\**${q}[^:]{0,40}:\\**[ \\t]*(\\S.*)$`, 'i'))?.[1]?.replace(/^[*_`"]+/, '').trim()).filter(Boolean).at(-1) || '';

/** What is wrong with the three scores and the phone verdict. failed: a FAIL the reviewer gave. gaps: one that is missing, hedged, or has no picture. */
function scores(answer, parts) {
  const verdict = q => answer(q).match(/^(pass|fail)\b(?![*\s]*(?:or|\/)[*\s]*(?:pass|fail)\b)/i)?.[1].toUpperCase(), all = [...SCORED, PHONE], bad = all.filter(q => verdict(q) === 'FAIL'), open = all.filter(q => !verdict(q)), gaps = [];
  const phone = answer(PHONE), blind = all.filter(q => !open.includes(q) && !PICTURE.test(answer(q))), soft = all.find(q => verdict(q) === 'PASS' && HEDGE.test(answer(q)));
  if (open.length) gaps.push(`no PASS or FAIL for: ${open.join(', ')}`);
  if (blind.length) gaps.push(`no picture named for: ${blind.join(', ')}`);
  if (soft) gaps.push(`"${answer(soft).match(HEDGE)[0]}" in ${soft}: a narrow pass is a FAIL`);
  if (verdict(PHONE) === 'PASS') {
    const skipped = parts.filter(k => !PARTS[k].test(phone));
    if (!blind.includes(PHONE) && !ON_PHONE.test(phone)) gaps.push(`${PHONE} names no picture of the phone, such as 390-scroll.jpg`);
    if (PART_NO.test(phone)) gaps.push(`${PHONE} says PASS and "${phone.match(PART_NO)[0]}"`);
    if (skipped.length) gaps.push(`${PHONE} does not say if this works on the phone: ${skipped.join(', ')}`);
  }
  return { failed: bad.length ? [`the reviewer said FAIL for ${bad.map(q => `${q}: ${answer(q).slice(0, 120)}`).join('; ')}`] : [], gaps };
}

/**
 * notes: qa-notes.md. level: L1..L5. measured: names of the failed checks of ambition-check.mjs.
 * Returns [{ status, detail }] for the check "ambition review". No waiver reaches it.
 */
export function judge(notes, { level = '', measured = [], file = 'qa-notes.md' } = {}) {
  const parts = sections(notes, 'Ambition review'), cinematic = !/^L1$/i.test(level), gallery = /^L[345]$/i.test(level);
  const text = filled(parts.length ? parts.join('\n') : notes.match(/^\s*[-*]?\s*\**Ambition review\W.*$/im)?.[0] || ''), answer = reader(text), { failed, gaps } = scores(answer, cinematic ? Object.keys(PARTS) : ['hero', 'CTA']);
  const verdict = text.map(l => l.match(/^\s*[-*]?\s*\**(?:Verdict|Ambition review)\W+(PASS|FAIL)\b(.*)$/i)).filter(Boolean).at(-1), why = verdict ? verdict[2].replace(/^\W+/, '').trim() : '';
  const no = SEEN.filter(q => /^no\b/i.test(answer(q))), told = no.map(q => `${q}: ${answer(q).slice(0, 120)}`);
  if (!verdict && !failed.length && !(cinematic && no.length)) return [{ status: 'WARN', detail: `no verdict in ${file}. Have someone who did not build the page look at the screenshots, then write "- Verdict: PASS" or "- Verdict: FAIL" under "## Ambition review". See qa-and-polish.md` }];
  const end = `. Change the page, then have it reviewed again, ${ROUNDS} rounds at most. A waiver does not count here`;
  if (verdict && /fail/i.test(verdict[1])) return [{ status: 'FAIL', detail: `the reviewer said FAIL${why ? ': ' + why.slice(0, 200) : ''}${end}` }];
  const against = [...failed, ...gaps];
  if (cinematic) {
    if (measured.length) against.push(`the measured checks failed: ${measured.join('; ')}`);
    if (told.length) against.push(`the reviewer answered NO to ${told.join('; ')}`);
    const open = SEEN.filter(q => !/^(yes|no)\b/i.test(answer(q))), blind = SEEN.filter(q => !open.includes(q) && !PICTURE.test(answer(q)));
    if (open.length) against.push(`no YES or NO for: ${open.join(', ')}`);
    if (blind.length) against.push(`no picture named for: ${blind.join(', ')}`);
    if (gallery && /^no\b/i.test(answer(ASKED[0]))) against.push(`"${ASKED[0]}: no" is below the bar for ${level.toUpperCase()}`);
    const lines = [['Verdict', why], ...[...ASKED, ...SEEN].map(q => [q, answer(q)])], soft = lines.find(([, s]) => HEDGE.test(s)), known = [...lines, ['Visual enough', answer('Visual enough')]].map(([q, s]) => [q, named(s)]).find(([, d]) => d);
    if (soft) against.push(`"${soft[1].match(HEDGE)[0]}" in ${soft[0]}: a narrow pass is a FAIL`);
    if (known) against.push(`${known[0]} names a known defect: "${known[1]}"`);
  }
  if (against.length) return [{ status: 'FAIL', detail: `${verdict ? 'the recorded PASS does not hold' : 'the page fails its review'}: ${against.join('. ')}${end}` }];
  const missing = ASKED.filter(q => answer(q).length < 10);
  return [{ status: missing.length ? 'WARN' : 'PASS', detail: missing.length ? `PASS without an answer for: ${missing.join(', ')}` : why.slice(0, 160) }];
}

/** Polish has no ambition review, so the three scores and the phone verdict are read from its "Fresh review". Nothing written yet is a WARN. */
export function judgePolish(notes, { file = 'qa-notes.md' } = {}) {
  const answer = reader(filled(sections(notes, 'Fresh review').join('\n'))), { failed, gaps } = scores(answer, []), against = [...failed, ...gaps];
  if (![...SCORED, PHONE].some(answer)) return [{ status: 'WARN', detail: `no score for ${SCORED.join(', ')} and no "${PHONE}" under "## Fresh review" in ${file}. See polish.md` }];
  return [against.length ? { status: 'FAIL', detail: `${against.join('. ')}. Change the scope, then have it reviewed again, ${ROUNDS} rounds at most. A waiver does not count here` } : { status: 'PASS', detail: [...SCORED, PHONE].join(', ') }];
}

/** At most this many independent reviews of one job. Then the best passing version ships, or the user gets the open issues. */
export const ROUNDS = 2;
/**
 * The cap on review rounds. It counts what is written down: the highest number in "- Review round: N", in "round N" on a reviewer's line or in a heading,
 * and the filled-in review sections of one kind. A round that nobody wrote down stays unseen. Returns [] as long as no review is recorded.
 */
export function judgeRounds(notes, { file = 'qa-notes.md' } = {}) {
  const lines = notes.split('\n').filter(l => !/<[^>]+>/.test(l)), told = lines.filter(l => /^#{2,4}\s+(?!polish round)|^\s*[-*]?\s*\**(?:review round|reviewer|(?:fresh|ambition) review|round \d)/i.test(l));
  const said = told.flatMap(l => [...l.matchAll(/\brounds?\b[:*\s]*(\d{1,2})\b(?:\s*(?:and|to|,|-)\s*(\d{1,2})\b)?/gi)].flatMap(m => [+m[1], +(m[2] || 0)]));
  const written = Math.max(...['Fresh review', 'Ambition review'].map(t => sections(notes, t).filter(s => ['Verdict', 'Clean', ...SCORED, PHONE].some(reader(filled(s)))).length)), n = Math.max(0, ...said, written);
  if (!n) return [];
  return [n > ROUNDS ? { status: 'FAIL', detail: `${n} rounds are written down in ${file}. Stop redesigning: show the user the best version, both verdicts and the open issues. They decide. A waiver does not count here` } : { status: 'PASS', detail: said.length ? `round ${n} of ${ROUNDS}` : `${n} found. Write "- Review round: ${n}" into ${file}, so that the count is certain` }];
}

/** The polish round: after the checks are green, before a reviewer or the user sees the page, in every mode. One line for each area. */
export const AREAS = ['Easing', 'Type', 'Spacing', 'Crops', 'Copy', 'Small details'];
const LOOKED = 'Phone first';

/**
 * notes: qa-notes.md. runs: the full runs before this one, [{ print }], oldest first. print: fingerprint of the build now, null for an address.
 * full: this run has every suite. Then it is the rerun after the polish itself, so nothing asks for another one.
 * Missing or half filled in is a WARN, and a FAIL once a review is written down: then the reviewer saw an unpolished page. No waiver reaches it.
 * It cannot tell if a line is true, or which of the two was written first.
 */
export function judgeRound(notes, { runs = [], print = null, full = true, file = 'qa-notes.md' } = {}) {
  // Only the template's own lines count as empty: "- Type: <h2> from 34 to 32 px" is an answer.
  const answer = reader(sections(notes, 'Polish round').join('\n').split('\n').filter(l => !/:\**\s*<(?!\/?h\d\b)[^>]*>\s*$/.test(l))), seen = reader(filled([...sections(notes, 'Fresh review'), ...sections(notes, 'Ambition review')].join('\n')));
  const reviewed = ['Verdict', 'Seen before', 'Clean', 'Carried', ...SCORED, PHONE].some(seen), open = AREAS.filter(q => answer(q).length < 12), gaps = [];
  if (open.length === AREAS.length && !answer(LOOKED)) gaps.push('not done yet');
  else {
    if (open.length) gaps.push(`no line, or only a word, for: ${open.join(', ')}. Write what changed, with values, or "nothing to change" and why`);
    if (!ON_PHONE.test(answer(LOOKED))) gaps.push(`"${LOOKED}" names no picture of the phone, such as 390-scroll.jpg`);
  }
  if (gaps.length) return { status: reviewed ? 'FAIL' : 'WARN', detail: `${gaps.join('. ')}. ${reviewed ? 'A review is already written down, so the reviewer saw an unpolished page. ' : ''}Do the round, fill in "## Polish round" in ${file}, build, then run all checks once more. See qa-and-polish.md, "Polish round"` };
  if (!runs.length) return { status: 'WARN', detail: full ? 'this is the first full run in this folder, so nothing was checked before the polish. Look at the pictures of this run, finish the round, then run all checks once more' : 'no full run in this folder yet. Run all checks, without --only' };
  if (!full && print && runs.at(-1).print && runs.at(-1).print !== print) return { status: 'WARN', detail: 'the page changed after the last full run. Run all checks once more, without --only' };
  const same = full && print && runs.every(r => r.print === print) && AREAS.some(q => !/^nothing\b/i.test(answer(q)));
  return { status: 'PASS', detail: same ? 'all areas have a line. The build is the same as in the runs before: if the round changed something, was it built?' : `all areas have a line, and ${full ? 'this run is the one after it' : 'the last full run is of this build'}` };
}
