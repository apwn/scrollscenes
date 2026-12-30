#!/usr/bin/env node
// product-check.mjs - put the product from every panel next to the approved product sheet (Step 6).
//
// Usage:
//   node product-check.mjs --sheet <product-sheet image> --out <file.jpg> [--details <product.md>] \
//        <panel image>@x,y,w,h [<panel image>@x,y,w,h ...]
//
// The box marks the product in that panel, in pixels of the image or in percent:
//   panel-3.webp@520,380,200,270     panel-4.webp@63%,36%,14%,32%
// Give one box per view of the product. A panel may appear twice, for example once for the stone.
// --details is the written list of fixed details (cut, setting, prongs, band, metal). Lines that start
// with "- " are printed under the picture as the questions to answer for every crop.
// Without --sheet the crops are only compared with each other, and the script says so.
//
// The script does NOT decide whether the product is the same. It builds the picture to judge.
// lock-check.py is another test: a sketch and its color pass can line up perfectly and still show a
// different product than the panel before. Alignment is not consistency.
// Exit code 0 = picture written, 2 = error.
import fs from 'node:fs';
import path from 'node:path';
import { fatal, launch, parse } from './lib/common.mjs';

const { pos, opts } = parse(import.meta.url, { values: ['--sheet', '--out', '--details'], min: 1 });
const TYPES = { png: 'png', jpg: 'jpeg', jpeg: 'jpeg', webp: 'webp', avif: 'avif' };
const data = f => {
  if (!fs.existsSync(f)) fatal('not found: ' + f);
  const t = TYPES[path.extname(f).slice(1).toLowerCase()] || fatal('not a png, jpg, webp or avif image: ' + f);
  return `data:image/${t};base64,${fs.readFileSync(f).toString('base64')}`;
};
const crops = pos.map(s => {
  const m = s.match(/^(.+)@([\d.]+%?),([\d.]+%?),([\d.]+%?),([\d.]+%?)$/) || fatal(`"${s}" needs a box: image@x,y,w,h`);
  return { file: m[1], src: data(m[1]), box: m.slice(2, 6) };
});
const details = opts.details ? (fs.existsSync(opts.details) ? fs.readFileSync(opts.details, 'utf8') : fatal('not found: ' + opts.details)).split('\n').map(l => l.match(/^\s*[-*]\s+(.+)/)?.[1].replace(/[*`]/g, '')).filter(Boolean) : [];
if (opts.details && !details.length) fatal(opts.details + ' has no "- " lines');
const out = path.resolve(opts.out || 'qa/product-sheet.jpg');
fs.mkdirSync(path.dirname(out), { recursive: true });

const browser = await launch();
let error = '';
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  await page.setContent('<style>body{margin:0;background:#fff;color:#111;font:15px/1.4 sans-serif}main{width:1560px;padding:20px}h2{font-size:17px;margin:0 0 8px}.row{display:flex;flex-wrap:wrap;gap:14px;margin:0 0 20px}figure{margin:0}figcaption{padding:4px 0}canvas,img{display:block;outline:1px solid #bbb}ol{columns:2;margin:0;padding-left:22px}</style><main></main>');
  error = await page.evaluate(async ({ sheet, sheetName, crops, details }) => {
    const main = document.querySelector('main'), add = (tag, text, to = main) => { const e = to.appendChild(document.createElement(tag)); if (text) e.textContent = text; return e; };
    const load = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
    if (sheet) { add('h2', 'Approved product sheet: ' + sheetName); const row = add('div'); row.className = 'row'; const i = await load(sheet); i.style.cssText = 'max-width:1520px;max-height:620px'; row.append(i); }
    add('h2', 'The product in each panel, same height'); const row = add('div'); row.className = 'row';
    for (const c of crops) {
      const i = await load(c.src), W = i.naturalWidth, H = i.naturalHeight, px = (v, full) => (/%$/.test(v) ? (parseFloat(v) / 100) * full : +v);
      const [x, y, w, h] = [px(c.box[0], W), px(c.box[1], H), px(c.box[2], W), px(c.box[3], H)];
      if (w < 8 || h < 8 || x + w > W + 1 || y + h > H + 1) return `the box of ${c.name} is outside the image, which is ${W}x${H}`;
      const f = add('figure', '', row), k = 420 / h, cv = add('canvas', '', f); cv.width = Math.round(w * k); cv.height = 420;
      const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, x, y, w, h, 0, 0, cv.width, 420);
      add('figcaption', `${c.name} (${Math.round(w)}x${Math.round(h)} px)`, f);
    }
    if (details.length) { add('h2', 'Must be the same in every crop'); const ol = add('ol'); details.forEach(d => add('li', d, ol)); }
  }, { sheet: opts.sheet ? data(opts.sheet) : '', sheetName: opts.sheet ? path.basename(opts.sheet) : '', crops: crops.map(c => ({ name: path.basename(c.file), src: c.src, box: c.box })), details });
  if (!error) await page.locator('main').screenshot({ path: out, ...(/\.jpe?g$/i.test(out) ? { type: 'jpeg', quality: 88 } : {}) });
} catch (e) { error = e.message; }
await browser.close();
if (error) fatal(error);
console.log('Wrote ' + path.relative(process.cwd(), out));
if (!opts.sheet) console.log('WARN  no --sheet: there is no approved design to compare with. Make the product sheet first (asset-pipeline.md, "Lock the product").');
console.log('REVIEW NEEDED  open the picture and compare every crop with the sheet, one detail at a time:');
for (const d of details.length ? details : ['shape and cut', 'setting and fastening, with the count', 'body or band: plain or decorated', 'metal, material and color', 'proportions']) console.log('  [ ] ' + d);
console.log('A detail that differs means: make that panel again. This script does not judge, and a PASS from lock-check.py says nothing about it: alignment is not consistency.');
