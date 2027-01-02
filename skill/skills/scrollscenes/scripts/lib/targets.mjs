// How large the targets on a phone are, and whether two of them collide. Used by visual-qa.mjs. Not a command.

/**
 * Runs in the page at 390 px. The hit area counts, not the letters: padding, a label around the field, and an ::after that reaches further out.
 * kind: "source" is a citation or source link that stands alone, "inline" a link inside a running sentence, "control" everything else.
 */
export const readTargets = () => {
  const MIN = 44, clean = s => (s || '').replace(/\s+/g, ' ').trim(), box = e => e.getBoundingClientRect(), y0 = scrollY, words = s => s.split(' ').filter(w => /[\p{L}\d]/u.test(w)).length;
  const shown = e => { if (!e.checkVisibility({ visibilityProperty: true }) || e.closest('[data-exhibit], [data-mockup], [inert], [aria-hidden=true]')) return false; let o = 1; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p), b = box(p); o *= +s.opacity; if (p !== document.body && p !== document.documentElement && (s.overflow !== 'visible' || s.clipPath !== 'none' || s.clip !== 'auto') && (b.width < 3 || b.height < 3)) return false; } return o > 0.05; };
  const SOURCE = /(^|[-_\s])(sources?|src|cite|citations?|references?|refs?|footnotes?|credits?)([-_\s]|$)/i, COLON = /^\W*(sources?|via|data|figures|quelle|ref(erence)?s?)\s*:/i, LEAD = /^\W*(source|via|data from|figures from|quelle)\b/i, NAMED = t => COLON.test(t) || (LEAD.test(t) && words(t) <= 8), BLOCK = /^(block|flex|grid|list-item|table-cell|table-caption|flow-root|inline-block|inline-flex|inline-grid)$/;
  const kind = e => {
    if (!e.matches('a[href]')) return 'control';
    let host = e.parentElement; while (host && host !== document.body && !BLOCK.test(getComputedStyle(host).display)) host = host.parentElement;
    const copy = host.cloneNode(true); copy.querySelectorAll('a, button, script, style').forEach(x => x.remove()); const rest = clean(copy.textContent), around = words(rest), whole = clean(host.textContent);
    const marked = !!e.closest('cite, [data-source], [role=doc-noteref], [role=doc-biblioref]') || [e, e.parentElement, host].some(p => SOURCE.test(p.getAttribute?.('class') || '')) || NAMED(whole) || NAMED(clean(e.textContent)) || /^\[?\d{1,2}\]?$/.test(clean(e.textContent)) && !!e.closest('sup, li');
    // "31 Dec 2026 · Numbeo": an outside link with nothing but a date beside it.
    const dated = /^https?:/i.test(e.getAttribute('href')) && /\d{4}/.test(rest) && !/\p{L}/u.test(rest.replace(/(\d{1,2}\.?\s+)?\p{L}{3,9}\.?\s+(\d{1,2},?\s+)?\d{4}/gu, ''));
    // A sentence of its own around the link: making the link taller would push the lines apart.
    const line = /^inline/.test(getComputedStyle(e).display) && around >= 4 && !dated && !NAMED(whole) && !SOURCE.test(host.getAttribute('class') || '');
    return line ? 'inline' : marked || dated ? 'source' : 'control';
  };
  const skip = [...document.querySelectorAll('a, button')].slice(0, 3).filter(e => /^#./.test(e.getAttribute('href') || '') && (/^\s*skip\b/i.test(e.textContent) || box(e).bottom + scrollY <= 0));
  const list = [...document.querySelectorAll('a[href], button, [role=button], input:not([type=hidden]), select, textarea, summary')].filter(e => !e.disabled && !skip.includes(e) && shown(e) && box(e).width > 2 && box(e).height > 2).slice(0, 250).map(e => {
    const label = e.matches('input[type=checkbox], input[type=radio]') ? e.closest('label') || (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`)) : null, hit = label || e;
    // A link that breaks over two lines has one box for each line.
    const rects = [...hit.getClientRects()].filter(b => b.width > 2 && b.height > 2).map(b => ({ l: b.left, r: b.right, t: b.top + scrollY, b: b.bottom + scrollY })); if (!rects.length) return null;
    const pin = (() => { for (let p = e; p && p !== document.body; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return p; return null; })();
    return { e, hit, pin, rects, field: e.matches('input, select, textarea') };
  }).filter(Boolean);
  for (const x of list) {
    const reach = ['::before', '::after'].some(p => { const s = getComputedStyle(x.hit, p); return s.content !== 'none' && /absolute|fixed/.test(s.position); }); if (!reach) continue;
    x.hit.scrollIntoView({ block: 'center', behavior: 'instant' });
    const a = [...x.hit.getClientRects()].find(b => b.width > 2 && b.height > 2); if (!a) continue; const cx = a.left + a.width / 2, cy = a.top + a.height / 2, on = (px, py) => document.elementsFromPoint(px, py).some(n => n === x.hit || x.hit.contains(n));
    const go = (dx, dy, from) => { let n = from; while (n < from + 40 && on(cx + dx * (n + 0.5), cy + dy * (n + 0.5))) n += 0.5; return n + 0.5; };
    if (on(cx, cy)) x.rects[0] = { l: cx - go(-1, 0, a.width / 2 - 1), r: cx + go(1, 0, a.width / 2 - 1), t: cy + scrollY - go(0, -1, a.height / 2 - 1), b: cy + scrollY + go(0, 1, a.height / 2 - 1) };
  }
  scrollTo({ top: y0, behavior: 'instant' });
  const name = e => clean(e.innerText || e.getAttribute('aria-label') || e.querySelector('img')?.alt || e.value || e.name || e.tagName).slice(0, 30), round = Math.round;
  const small = list.map(x => { const w = Math.max(...x.rects.map(b => b.r - b.l)), h = Math.max(...x.rects.map(b => b.b - b.t)); return { name: name(x.e), w: round(w), h: round(h), kind: kind(x.e), ok: w >= MIN - 0.5 && h >= MIN - 0.5 }; }).filter(x => !x.ok);
  const clash = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const A = list[i], B = list[j]; if (A.pin !== B.pin || A.hit === B.hit || A.hit.contains(B.hit) || B.hit.contains(A.hit) || A.field !== B.field) continue; // a button inside its search field is normal
    let most = 0; for (const a of A.rects) for (const b of B.rects) { const w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t); if (w > 2 && h > 2) most = Math.max(most, Math.min(w, h)); }
    if (most) clash.push(`"${name(A.e)}" and "${name(B.e)}" by ${round(most)}px`);
  }
  return { count: list.length, small, clash };
};

/** One line per finding, for the report: [name, status, detail]. */
export function judgeTargets({ count, small, clash }) {
  const of = kind => small.filter(x => x.kind === kind), list = a => a.slice(0, 4).map(x => `"${x.name}" ${x.w}x${x.h}`).join(', ') + (a.length > 4 ? ` and ${a.length - 4} more` : ''), out = [];
  const source = of('source'), control = of('control'), inline = of('inline');
  out.push(['source links have a 44px tap area [tap-source]', source.length ? 'FAIL' : 'PASS', source.length ? list(source) + '. Give the link display: inline-flex, align-items: center, min-width and min-height: 44px' : '']);
  out.push(['tap targets are at least 44px [tap-target]', control.length ? 'WARN' : 'PASS', control.length ? list(control) : `${count} targets`]);
  if (inline.length) out.push(['links in running text are easy to hit [tap-inline]', 'WARN', list(inline) + '. Add padding-block up to 44px if it does not reach the next link. Otherwise waive it, or move the link to a line of its own']);
  out.push(['tap areas do not overlap [tap-overlap]', clash.length ? 'WARN' : 'PASS', clash.slice(0, 4).join('; ') + (clash.length > 4 ? ` and ${clash.length - 4} more` : '')]);
  return out;
}
