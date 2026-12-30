// Builds dist/ from src/ and public/. Run: node build.mjs
import fs from 'node:fs';
const r = (f) => fs.readFileSync(new URL(`./src/${f}`, import.meta.url), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const FAQ = [
  ['What does Halyard check for?', 'Settings that would break a rollback: missing health checks, migrations that can’t be reversed, and pinned images that no longer exist.'],
  ['Does Halyard change my files?', 'No, never. It reads your deploy config and prints a list. You decide what to edit.'],
  ['Does Halyard run the rollback for me?', 'No. It is a check, not a deploy tool. You keep deploying and rolling back the way you do now.'],
  ['Can I read the install script first?', 'Yes. Print it with `curl -fsSL https://halyard.dev/install.sh` and read it before you pipe it into a shell.'],
];
const FILE = ['services:', '  web:', '    image: shop/web:v42', '    ports: ["80:8080"]',
  ['    healthcheck: missing', '    healthcheck: {test: ./ok.sh}'], '  migrate:', '    image: shop/web:v42',
  ['    command: ./up 0042_drop_email', '    command: ./up 0042_keep_email'], '    restart: "no"', '  worker:',
  ['    image: shop/worker:v39-rc1', '    image: shop/worker:v41'], '    command: ./work', '    restart: always'];
let n = 0;
const file = `<ol class="file" aria-label="Deploy file, Docker Compose">${FILE.map((l, i) => {
  const num = i === 4 ? '+' : ++n;
  return Array.isArray(l) ? `<li class="snag"><span class="n">${num}</span><span class="code"><span class="old">${esc(l[0])}</span><span class="new">${esc(l[1])}</span></span></li>`
    : `<li><span class="n">${num}</span><span class="code"><span>${esc(l)}</span></span></li>`;
}).join('')}</ol>`;
const copy = (c) => `<a class="btn${c}" href="#install" data-copy><span class="ask">Copy install command</span><span class="done" aria-hidden="true">Copied</span></a>`;
const ld = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'SoftwareApplication', name: 'Halyard', url: 'https://halyard.dev/', applicationCategory: 'DeveloperApplication', description: 'A command-line check for small engineering teams. It reads deploy config in CI, finds the settings that would break a rollback and prints the fix for each.', featureList: ['Finds missing health checks', 'Finds migrations that can’t be reversed', 'Finds pinned images that no longer exist', 'Reads Docker Compose, Kubernetes manifests and shell deploy scripts', 'Never changes files'] },
  { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/`/g, '') } })) }] };
const min = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '');
const parts = { '/*CSS*/': min(r('style.css')), '/*JS*/': r('main.js'), '/*LD*/': JSON.stringify(ld), '<!--ART-->': r('art.svg.html').replace(/>\s+</g, '><').trim(), '<!--FILE-->': file,
  '<!--KNOTS-->': [4, 7, 10].map((i) => `<svg class="knot" style="--i:${i}" aria-hidden="true"><use href="#art-knot"/></svg>`).join(''),
  '<!--CMD-->': '<code class="cmd"><span>curl -fsSL</span> <span>https://halyard.dev/install.sh | sh</span></code>',
  '<!--COPY-->': copy(''), '<!--COPYLINE-->': copy(' line'),
  '<!--FAQ-->': FAQ.map(([q, a]) => `<div><h3>${q}</h3><p>${a.replace(/`(.+?)`/g, '<code>$1</code>')}</p></div>`).join('') };
let html = r('index.html');
for (const [k, v] of Object.entries(parts)) html = html.split(k).join(v);
fs.rmSync(new URL('./dist', import.meta.url), { recursive: true, force: true });
fs.cpSync(new URL('./public', import.meta.url), new URL('./dist', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('./dist/index.html', import.meta.url), html);
console.log('dist/index.html', html.length, 'bytes');
