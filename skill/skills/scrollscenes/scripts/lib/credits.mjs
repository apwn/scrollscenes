// The image budget: what was allowed, planned and spent. Used by qa.mjs and plan-check.mjs. Not a command.

/** One generated 2K image, in Magnific credits. Also the reserve that stays unspent for fixes. */
export const IMAGE = 65;
const num = s => { const n = s?.replace(/(\d)[,. ](?=\d{3}\b)/g, '$1').match(/\d+(?:\.\d+)?/)?.[0]; return n == null ? null : +n; };
const line = (md, name) => md.match(new RegExp(`^\\s*[-*]?\\s*\\**${name}[^:\\n]{0,30}:\\**[ \\t]*([^<\\n]+)$`, 'im'))?.[1];
/** The cap as a number. "do not generate" is 0, and null means that nobody wrote one. */
export const readCap = md => { const v = line(md, 'Magnific credit cap'); return v == null ? null : /do not generate|no generation|\bnone\b/i.test(v) ? 0 : num(v); };

/** The rows under "## Credit log": | what | credits | running total |, whatever stands in front. The last two cells count. */
export function readLog(notes) {
  const part = (notes.split(/^##\s+Credit log.*$/im)[1] || '').split(/^##\s/m)[0];
  return part.split('\n').filter(l => /^\s*\|/.test(l) && !/<[^>]+>/.test(l)).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())).filter(c => c.length >= 3 && /^\d/.test(c.at(-1)) && /^\d/.test(c.at(-2))).map(c => ({ what: c.slice(0, -2).join(' ').trim(), cost: num(c.at(-2)), total: num(c.at(-1)) }));
}

/**
 * plans: intake.md and design-plan.md together. notes: qa-notes.md. polish: a missing cap is 0 there.
 * Returns [{ name, status, detail }]. Spending over the cap, or without one, is a FAIL: no waiver reaches it, only the user can raise the cap.
 */
export function judgeCredits(plans, notes, { polish = false, file = 'qa-notes.md' } = {}) {
  const written = readCap(plans), cap = written ?? (polish ? 0 : null), rows = readLog(notes), sum = rows.reduce((a, r) => a + r.cost, 0), said = num(line(notes, 'Magnific credits spent')), name = 'credits spent are logged', out = [];
  const spent = said == null && !rows.length ? null : Math.max(said ?? 0, sum, rows.at(-1)?.total ?? 0);
  if (spent == null) {
    if (polish) return [];
    out.push({ name, status: 'NOTE', detail: `write "- Magnific credits spent: <number>" in ${file}, 0 if none` });
    if (cap == null) out.push({ name: 'images stay within the credit cap', status: 'WARN', detail: 'no cap in intake.md, and nothing says if images were generated' });
    return out;
  }
  if (polish && !spent) return [];
  let total = 0; const wrong = rows.find(r => (total += r.cost) !== r.total), off = rows.length && said != null && said !== sum;
  const gap = spent && !rows.length ? `no row under "## Credit log" in ${file}: one for each generation, with the running total` : wrong ? `the running total is wrong at "${wrong.what.slice(0, 40)}"` : off ? `the log adds up to ${sum}, the line says ${said}` : '';
  out.push({ name, status: gap ? 'WARN' : 'PASS', detail: `${spent} spent${gap ? `. ${gap[0].toUpperCase()}${gap.slice(1)}` : ''}` });
  const over = cap == null ? spent > 0 : spent > cap;
  out.push({ name: 'images stay within the credit cap', status: over ? 'FAIL' : 'PASS', detail: cap == null ? (spent ? `${spent} spent without a cap. Ask the user for a number and write it in intake.md` : 'nothing was generated') : `${spent} of ${cap}${over ? '. Stop generating and ask. Only the user raises the cap' : ''}` });
  // Nobody can prove that a build is finished. A review that passed is the sign for it.
  const finished = /^\s*[-*]?\s*\**(Verdict|Mobile first):?\**:?\s*PASS\b(?!\s*or\b)/im.test(notes);
  if (!over && spent && cap - spent < IMAGE && !finished) out.push({ name: 'the credits still cover one fix', status: 'WARN', detail: `${cap - spent} left, one image is about ${IMAGE}, and no review has passed yet. Tell the user before a fix is needed` });
  return out;
}

/** The plan in intake.md, before anything is generated. Returns null when nothing may be generated. */
export function judgeCreditPlan(intake, plan = '') {
  const md = `${intake}\n${plan}`, cap = readCap(md), name = 'intake.md: Magnific credit plan'; if (!cap) return null;
  const planned = num(line(md, 'Magnific credits planned')?.split(/[,(=]/)[0]), kept = line(md, 'Magnific credit reserve'), reserve = num(kept);
  if (planned == null) return { name, status: 'WARN', detail: `write "- Magnific credits planned: <total>, <images x cost>" and "- Magnific credit reserve: ${IMAGE}". Three concept frames alone are about ${3 * IMAGE}` };
  if (planned + (reserve ?? 0) > cap) return { name, status: 'FAIL', detail: `${planned} planned${reserve ? ` and ${reserve} in reserve` : ''} is more than the cap of ${cap}. Plan fewer images, or ask for more` };
  const thin = (reserve ?? cap - planned) < IMAGE && !/\b(user|owner|client)\b/i.test(kept || '');
  return { name, status: thin ? 'WARN' : 'PASS', detail: thin ? `keep about ${IMAGE} unspent for a fix, or write that the user decided otherwise` : `${planned} of ${cap}, ${reserve ?? cap - planned} kept for fixes` };
}
