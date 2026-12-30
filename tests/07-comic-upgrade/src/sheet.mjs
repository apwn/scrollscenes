// Contact sheet of the art: node src/sheet.mjs  -> scrollscenes/storyboard/sheet.png
import * as A from './art.mjs'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire(process.env.NODE_PATH+'/x.js')('playwright');
const pat=`<pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.8" fill="#1d1b2e"/></pattern><clipPath id="a-clip"><rect width="300" height="300"/></clipPath>`;
import os from 'os'; const T=path.join(process.env.TMP07||os.tmpdir(),'sheet-07.html');
const css=fs.readFileSync('src/art.css','utf8');
const svg=(vb,s,cl='',w)=>`<svg class="art ${cl}" viewBox="${vb}" width="${w}">${s}</svg>`;
const ps=(cl)=>A.strip.map((s,i)=>svg('0 0 300 300',s+(i==1?A.s2smoke:'')+A.stripSay[i],cl,300)).join('');
const fr=(t,b)=>`<h4>${t}</h4><div style="display:flex;gap:10px;flex-wrap:wrap">${b}</div>`;
const html=`<style>${css} @font-face{font-family:"Bricolage Grotesque";src:url(file://${path.resolve('before/fonts/bricolage-grotesque-latin-wght-normal.woff2)')};font-weight:200 800}@font-face{font-family:Nunito;src:url(file://${path.resolve('before/fonts/nunito-latin-wght-normal.woff2')});font-weight:200 1000} body{margin:16px;background:#fff8ec;font:600 14px Nunito;width:1460px}h4{margin:14px 0 6px}</style>
<svg width="0" height="0" style="position:absolute"><defs>${pat}${A.defs.join('')}</defs></svg>
${fr('hero wide',svg('0 0 1440 800',A.roomWide('full'),'',1440))}
${fr('strip',ps(''))}${fr('pencil',ps('pencil'))}${fr('ink',ps('ink'))}
${fr('scene 2',svg('0 0 760 420',A.shoes,'',640)+svg('0 0 420 420',A.breakfast,'',350)+svg('0 0 420 420',A.dogP,'',350))}
${fr('scenes 4-6',svg('0 0 600 490',A.envelope,'',400)+svg('0 0 500 140',A.tip,'',400)+svg('0 0 236 140',A.timer,'',200)+svg('0 0 640 400',A.cover14,'',500)+svg('0 0 240 160',A.cover13,'',220)+svg('0 0 240 160',A.cover12,'',220)+svg('0 0 240 160',A.cover11,'',220)+svg('0 0 560 460',A.portrait,'',400))}
${fr('tall + night',svg('0 0 600 640',A.roomTall('full'),'',420)+svg('0 0 1440 800',A.roomWide('empty'),'night',900))}`;
fs.mkdirSync('scrollscenes/storyboard',{recursive:true}); fs.writeFileSync(T,html);
const b=await chromium.launch(); const g=await b.newPage({viewport:{width:1492,height:900}}); await g.goto('file://'+T); await g.evaluate(()=>document.fonts.ready); await g.waitForTimeout(300);
await g.screenshot({path:'scrollscenes/storyboard/sheet.png',fullPage:true}); await b.close();
