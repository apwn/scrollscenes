// Reads a brand from brand.json (audit output) or brand.md (the edited sheet). Not a command.
import fs from 'node:fs';
import { fatal, parseColor } from './common.mjs';

const first = f => (f || '').split(',')[0].replace(/["']/g, '').trim();
export function readBrand(file) {
  if (!fs.existsSync(file)) fatal('brand file not found: ' + file);
  const text = fs.readFileSync(file, 'utf8');
  if (file.endsWith('.json')) {
    const j = JSON.parse(text), b = j.brand;
    if (!b) fatal(file + ' is not from brand-audit.mjs');
    return { source: file, name: b.name, colors: b.colors, display: first(b.fonts.display), body: first(b.fonts.body), drawn: { h1: b.fonts.rendered?.h1?.family, body: b.fonts.rendered?.body?.family }, radius: b.radius, allowed: j.tells || [] };
  }
  const v = Object.fromEntries([...text.matchAll(/^\s*--brand-([a-z-]+):\s*([^;\n]+);/gm)].map(m => [m[1], m[2].replace(/\/\*.*?\*\//g, '').trim()]));
  if (!Object.keys(v).length) fatal(file + ' has no --brand-* values in its CSS block');
  const col = k => (parseColor(v[k]) ? v[k] : null);
  return {
    source: file, name: (text.match(/^#\s*Brand sheet:\s*(.+)$/m) || [])[1]?.trim() || '',
    colors: { bg: col('bg'), bgAlt: col('bg-alt'), ink: col('ink'), muted: col('muted'), line: col('line'), accent: col('accent'), onAccent: col('on-accent'), dark: col('dark'), onDark: col('on-dark') },
    display: first(v['font-display']), body: first(v['font-body']), drawn: {}, radius: { button: v['radius-button'], card: v['radius-card'] },
    allowed: ((text.match(/^Allowed patterns:\s*(.+)$/m) || [])[1] || '').split(/[,\s]+/).filter(x => x && x !== 'none'),
  };
}
