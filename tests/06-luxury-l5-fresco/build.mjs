// node build.mjs : src/ -> dist/. No dependencies. Brand variables come from scrollscenes/brand.md.
import fs from 'node:fs';
const r = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const stones = JSON.parse(r('src/stones.json'));
const brand = r('scrollscenes/brand.md').match(/```css\n([\s\S]*?)```/)[1];
const tokens = r('src/tokens.css').replace(/\/\*[\s\S]*?\*\//g, '');
const X = [Math.min(...stones[1].map(p => p[0])), Math.max(...stones[1].map(p => p[0]))], Y = [Math.min(...stones[1].map(p => p[1])), Math.max(...stones[1].map(p => p[1]))];
// The cutout in the ending sits 2.5% inside the traced outline, so no plaster shows at the edge.
const in4 = v => (50 + (v - .5) * 95).toFixed(1);
const stone = 'clip-path:polygon(' + stones[1].map(([x, y]) => `${in4((x - X[0]) / (X[1] - X[0]))}% ${in4((y - Y[0]) / (Y[1] - Y[0]))}%`).join(',') + ')';
let css = r('src/style.css').replace('/*BRAND*/', brand).replace('/*TOKENS*/', tokens).replace('/*STONE*/', stone);
css = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').trim();

const art = (n, load, alt) => {
  const pic = (kind, a) => {
    const big = `/art/panel-${n}-${kind}-1200.webp`, [w, h] = n === '4' ? [1200, 676] : [1200, 900];
    const src = n === '4' ? `<source media="(max-width: 899px), (max-height: 599px)" srcset="/art/panel-4-${kind}-phone.webp" width="600" height="676">` : `<source media="(max-width: 768px)" srcset="/art/panel-${n}-${kind}-720.webp">`;
    const pr = load === 'eager' ? (kind === 'sketch' ? ' fetchpriority="high"' : '') : ' loading="lazy"';
    return `<picture class="${kind}">${src}<img src="${big}" width="${w}" height="${h}" alt="${a}"${pr} decoding="async" draggable="false"></picture>`;
  };
  return `<div class="art">${pic('sketch', '')}${pic('color', alt)}</div>`;
};
// Facets between the picture (the table of the cut) and the edge of the room. Light falls from the top left.
const facets = () => {
  const oct = (l, t, c) => [[`calc(${l} + ${c})`, t], [`calc(100% - ${l} - ${c})`, t], [`calc(100% - ${l})`, `calc(${t} + ${c})`], [`calc(100% - ${l})`, `calc(100% - ${t} - ${c})`], [`calc(100% - ${l} - ${c})`, `calc(100% - ${t})`], [`calc(${l} + ${c})`, `calc(100% - ${t})`], [l, `calc(100% - ${t} - ${c})`], [l, `calc(${t} + ${c})`]];
  const rings = [oct('0px', '0px', 'var(--pc)*2.2'), oct('var(--px)*.5', 'var(--py)*.5', 'var(--pc)*1.6'), oct('var(--px)', 'var(--py)', 'var(--pc)')];
  const tone = [['#17614A', '#0F4A38', '#0A3327', '#0B3A2C', '#072219', '#0A3126', '#10503D', '#1B6D54'], ['#0F4C3A', '#0A3A2C', '#08291F', '#092E23', '#061C15', '#08281E', '#0C4030', '#125643']];
  const fix = v => v.startsWith('var') ? `calc(${v})` : v;
  let out = '';
  for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8, a = rings[k], b = rings[k + 1];
    out += `<i style="background:${tone[k][i]};clip-path:polygon(${[a[i], a[j], b[j], b[i]].map(p => p.map(fix).join(' ')).join(',')})"></i>`;
  }
  return out;
};
const faq = [...r('scrollscenes/copy.md').split('## Scene 7')[1].split('## Scene 8')[0].matchAll(/^check: (.*\?)\ncheck: (.*)$/gm)].map(m => [m[1], m[2]]);
const ld = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'Organization', '@id': 'https://maisonverel.example/#house', name: 'Maison Verel', url: 'https://maisonverel.example/', description: 'A small jewellery house.' },
  { '@type': 'WebSite', name: 'Maison Verel', url: 'https://maisonverel.example/', publisher: { '@id': 'https://maisonverel.example/#house' } },
  { '@type': 'Product', name: 'The Verel Emerald', category: 'Emerald ring', description: 'An emerald ring, cut and set by hand in the workshop of Maison Verel and made to order.', brand: { '@type': 'Brand', name: 'Maison Verel' }, image: 'https://maisonverel.example/og.jpg' },
  { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };

const html = r('src/index.html').replace('/*CSS*/', () => css).replace('/*LD*/', () => JSON.stringify(ld))
  .replace(/<!--ART (\d) (\w+)\|(.*?)-->/g, (_, n, l, a) => art(n, l, a))
  .replace(/<!--BRUSH (\d)\|(.*?)-->/g, (_, n, a) => `<label class="brush"><span>Paint it yourself</span><input type="range" min="0" max="100" value="100" aria-label="Paint it yourself: ${a}"></label>`)
  .replace('<!--FACETS-->', facets()).replace('<!--FAQ-->', faq.map(([q, a]) => `<div><h3>${q}</h3><p>${a}</p></div>`).join('\n'));
const d = new URL('dist/', import.meta.url);
fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(new URL('art/', d), { recursive: true }); fs.mkdirSync(new URL('fonts/', d));
for (const k of ['art', 'fonts']) for (const f of fs.readdirSync(new URL(`src/${k}/`, import.meta.url))) fs.copyFileSync(new URL(`src/${k}/${f}`, import.meta.url), new URL(`${k}/${f}`, d));
for (const f of fs.readdirSync(new URL('src/public/', import.meta.url))) fs.copyFileSync(new URL(`src/public/${f}`, import.meta.url), new URL(f, d));
fs.writeFileSync(new URL('index.html', d), html);
fs.writeFileSync(new URL('page.js', d), r('src/page.js').replace('/*STONES*/0', JSON.stringify(stones)));
console.log('dist built', (html.length / 1024).toFixed(1), 'KB html');
