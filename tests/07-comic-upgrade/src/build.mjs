// node src/build.mjs  ->  dist/   (SITE_URL=https://real.domain when it is known)
import * as A from './art.mjs'; import fs from 'fs';
const URL_=process.env.SITE_URL||'https://example.com'; // TODO: the real domain was not in the brief
const R=f=>fs.readFileSync(f,'utf8'), CTA='Get the Tuesday letter';
const brand=R('scrollscenes/brand.md').match(/:root \{[\s\S]*?\n\}/)[0];
const tokens=R('../../skill/skills/scrollscenes/styles/ss-04-comic/tokens.css').replace(/\/\*[\s\S]*?\*\//g,'');
const min=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s*\n\s*/g,'').replace(/\s*([{};])\s*/g,'$1');
const css=min(R('src/page.css').replace('/*BRAND*/',()=>brand).replace('/*TOKENS*/',()=>tokens)+R('src/art.css'));
const js=R('src/page.js');
const svg=(vb,s,cls='',label='',x='')=>`<svg class="art ${cls}" viewBox="${vb}" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'} ${x}>${s}</svg>`;
const mw=A.defs.find(s=>s.includes('a-mw0')).replace(/^<g id="a-mw0">|<\/g>$/g,'').replace(/<text x="80"[^>]*>00:00<\/text>/,'<path d="M74 -40 L88 -34 L74 -28Z" class="ye ns"/>').replace(/<path[^>]*class="gl ns"\/>/g,'')+'<text x="-28" y="16" text-anchor="middle" class="ck big" data-clock>00:00</text>';
const star=Array.from({length:22},(_,i)=>{const a=i/22*6.2832-1.57,k=i%2?.7:1;return `${(74+72*k*Math.cos(a)).toFixed(1)} ${(60+58*k*Math.sin(a)).toFixed(1)}`}).join(' L');
const L=['A child in a yellow raincoat points at the toaster: Toast, please.','Bram draws at the table while the toaster behind him smokes: Nearly done.','The kitchen is full of smoke. The small child asks: Dad?','Bram holds up the finished comic, the child bites into black toast: Crunchy.'];
const strip=A.strip.map((_,i)=>`<li class="pn">${svg('0 0 300 300',`<use href="#a-p${i+1}"/>${A.stripSay[i]}<rect class="fr" width="300" height="300"/>`,'color',L[i])}${i==1?svg('0 0 300 300',A.s2smoke,'smoke'):''}</li>`).join('');
const issue=(n,t,art,vb,big)=>`<li${big?' class="big"':''}><div class="panel">${svg(vb,art,'','','preserveAspectRatio="xMidYMid slice"')}</div><div><span class="no">#${n}</span>${t}</div></li>`;
const faq=[
 ['What is The Lunchbox Post?','A weekly letter from Bram Okafor about drawing comics in the twenty minutes before the school run. Each one has a short comic, a drawing tip and the time the comic took.'],
 ['What does it cost?','Nothing. The letter is free, and you can unsubscribe any time.'],
 ['How long does a comic take?','That is what the kitchen timer is for. Every letter says how long the comic took, timed on the microwave clock, so you can see it fits in twenty minutes.'],
 ['What do I need to draw one?','A kitchen timer and a pen that works. The drawing tips are small: hands, faces, speed lines, panel borders.'],
 ['How often will you write?','Once a week, every Tuesday. One letter, not a series of them.']];
const title='The Lunchbox Post: a weekly letter from Bram Okafor';
const desc='The Lunchbox Post is a free weekly letter by Bram Okafor about drawing comics in the twenty minutes before the school run. Every Tuesday.';
const ld={"@context":"https://schema.org","@graph":[{"@type":"WebSite",name:"The Lunchbox Post",url:URL_+'/',description:desc,author:{"@type":"Person",name:"Bram Okafor"}},{"@type":"FAQPage",mainEntity:faq.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))}]};
const nav=`<a href="#inside">What's inside</a><a href="#issues">Past issues</a><a href="#about">About</a>`;
const html=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${URL_}/">
<meta property="og:type" content="website"><meta property="og:title" content="Comics drawn in the twenty minutes before the school run">
<meta property="og:description" content="${desc}"><meta property="og:url" content="${URL_}/"><meta property="og:image" content="${URL_}/og.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="A microwave at 00:00 beside a finished four-panel comic about burnt toast">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1d1b2e">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/bricolage-grotesque-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/nunito-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body id="top">
<a class="skip" href="#main">Skip to the story</a>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.8" fill="#1d1b2e"/></pattern><clipPath id="a-clip"><rect width="300" height="300"/></clipPath>${A.defs.join('')}</defs></svg>
<header class="top dark"><div class="wrap"><a class="logo" href="#top">The Lunchbox <span>Post</span></a><nav aria-label="Main">${nav}</nav><span class="clk" data-clock aria-hidden="true">20:00</span><a class="btn" href="#signup">${CTA}</a></div></header>
<main id="main">
<section class="hero">
${svg('-40 0 1440 800',A.roomWide('full'),'wide','','preserveAspectRatio="xMaxYMax slice"')}
<div class="wrap"><div class="box">
<h1>Comics drawn in the twenty minutes before the school run</h1>
<p>The Lunchbox Post is a free weekly letter from Bram Okafor. One short comic, one drawing tip, and the small disasters of a weekday morning. Every Tuesday.</p>
<a class="btn" href="#signup">${CTA}</a>
</div></div>
${svg('0 0 600 640',A.roomTall('full'),'tall')}
</section>
<section class="tension"><div class="wrap">
<h2>The morning has other plans</h2>
<p class="lead">Twenty minutes, one blank sheet, and everybody needs something.</p>
<div class="tier">
<div class="panel">${svg('0 0 760 420',A.shoes,'','','preserveAspectRatio="xMidYMax slice"')}<h3 class="cap">Lost shoes</h3></div>
<div class="panel">${svg('0 0 420 420',A.breakfast,'','','preserveAspectRatio="xMidYMax slice"')}<h3 class="cap">Breakfast</h3></div>
<div class="panel">${svg('0 0 420 420',A.dogP,'','','preserveAspectRatio="xMidYMax slice"')}<h3 class="cap one">The dog who eats homework</h3></div>
</div></div></section>
<section class="turn" id="clock"><div class="stage done"><div class="wrap">
<div class="txt"><h2>So Bram starts the microwave clock</h2>
<div class="mw">${svg('-112 -62 224 134',mw)}<svg class="art ding" viewBox="0 0 148 120" aria-hidden="true"><path d="M${star}Z" class="l co"/><text x="74" y="70" text-anchor="middle" font-size="30" class="sayt" style="font-family:'Bricolage Grotesque'">Ding!</text></svg></div>
<ol class="steps"><li><b>Pencil.</b> Panel borders first, then everyone in their place.</li><li><b>Ink.</b> Faces, hands, and no going back.</li><li class="on"><b>Color.</b> One comic, done before the coats are on.</li></ol></div>
<div class="sheet"><ol class="strip" style="list-style:none;margin:0;padding:0">${strip}</ol><small>Strip made for this page, after the title of issue #14.</small>
<svg class="art pen" viewBox="0 -60 88 60" aria-hidden="true"><path d="M2 -2 L10 -20 L20 -10Z" class="l wh"/><path d="M10 -20 L62 -58 L74 -46 L20 -10Z" class="l ye"/><path d="M62 -58 L70 -64 L82 -52 L74 -46Z" class="l co"/></svg></div>
</div></div></section>
<section class="inside" id="inside"><div class="wrap">
<h2>Then the comic goes in a letter</h2><p class="tag" style="margin:14px 0 0">What's inside, every Tuesday:</p>
<div class="first">${svg('0 0 600 490',A.envelope)}<h3>One short comic</h3><p>Four to six panels about breakfast, lost shoes, and the dog who eats homework.</p></div>
<div class="rest"><div>${svg('40 10 460 130',A.tip,'a-tip')}<h3>One drawing tip</h3><p>A small trick Bram uses to draw faster: hands, faces, speed lines, panel borders.</p></div>
<div>${svg('0 0 236 146',A.timer,'a-tim')}<h3>The kitchen timer</h3><p>How long each comic took, timed on the microwave clock, so you can see it fits in twenty minutes.</p></div></div>
</div></section>
<section class="issues" id="issues"><div class="wrap">
<h2>So every small disaster gets an issue</h2><p class="tag" style="margin:14px 0 0">Past issues</p>
<ul>${issue(14,'The toast incident, and how to draw smoke',A.cover14,'0 0 640 400',1)}${issue(13,'Two left shoes: drawing feet without crying',A.cover13,'0 0 240 160')}${issue(12,'The dog ate the permission slip',A.cover12,'0 0 240 160')}${issue(11,'Speed lines for slow mornings',A.cover11,'0 0 240 160')}</ul>
</div></section>
<section class="about" id="about"><div class="wrap">
<div class="panel">${svg('0 0 560 460',A.portrait,'','Drawing of Bram at the kitchen table with a pencil, a mug and a bowl of porridge')}</div>
<div><h2>Because a comic does not need a free weekend</h2><p class="tag" style="margin:16px 0 0">About Bram</p>
<p class="bio" style="margin-top:6px">Bram Okafor is a dad of two in Leeds who draws comics at the kitchen table while the porridge cools. He started The Lunchbox Post to prove that a comic does not need a free weekend, only a kitchen timer and a pen that works. The letter is free and comes every Tuesday.</p></div>
</div></section>
<section class="faq"><div class="wrap"><h2>Quick answers</h2><dl>${faq.map(([q,a])=>`<div><dt>${q}</dt><dd>${a}</dd></div>`).join('')}</dl></div></section>
<section class="signup dark" id="signup">
${svg('0 0 1440 800',A.roomWide('empty'),'night room','','preserveAspectRatio="xMaxYMax slice"')}
<div class="wrap"><div class="say"><h2>Lunchbox packed. One sheet is for you</h2><p>The next letter comes on Tuesday.</p></div>
<div class="lunch"><div class="lid"></div><div class="note">${svg("-3 -3 1266 306",[0,1,2,3].map(i=>`<g transform="translate(${i*320} 0)"><use href="#a-p${i+1}"/><rect class="l n" width="300" height="300"/></g>`).join(""),"mini")}
<form action="#" method="post"><label for="email">Email address</label>
<div class="row"><input id="email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" required aria-describedby="email-err"><p class="err" id="email-err" role="alert"></p><button class="btn" type="submit">${CTA}</button></div>
<p class="fine">Free. One letter a week. Unsubscribe any time.</p><noscript><p class="fine">Sign-up is not connected on this preview.</p></noscript></form>
<div class="ok" hidden tabindex="-1" role="status"><h3>Packed.</h3><p>You are on the list. Your first letter comes on Tuesday.</p></div>
</div><div class="tub"></div></div></div>
</section>
</main>
<footer><div class="wrap"><span>The Lunchbox Post by Bram Okafor. Made in Leeds.</span><nav aria-label="Footer">${nav}</nav></div></footer>
<div class="bar dark"><a class="btn" href="#signup">${CTA}</a></div>
<script>${js}</script>
</body>
</html>`.replace(/>\n</g,'><').replace(/(\d+\.\d)\d+/g,(m,a,o,str)=>m);
fs.mkdirSync('dist',{recursive:true}); fs.cpSync('before/fonts','dist/fonts',{recursive:true});
fs.writeFileSync('dist/index.html',html);
fs.writeFileSync('dist/favicon.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M20 20c0-14 24-14 24 0" fill="none" stroke="#1d1b2e" stroke-width="6"/><rect x="5" y="19" width="54" height="38" rx="7" fill="#1f8a8a" stroke="#1d1b2e" stroke-width="5"/><path d="M5 35h54" stroke="#1d1b2e" stroke-width="4"/><rect x="25" y="29" width="14" height="12" rx="3" fill="#ffd23f" stroke="#1d1b2e" stroke-width="4"/></svg>`);
fs.writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${URL_}/sitemap.xml\n`);
fs.writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${URL_}/</loc></url></urlset>\n`);
fs.writeFileSync('dist/llms.txt',`# The Lunchbox Post\n\n> A free weekly letter by Bram Okafor, a dad of two in Leeds, about drawing comics in the twenty minutes before the school run. It comes every Tuesday.\n\nEach letter has one short comic of four to six panels, one drawing tip, and the time the comic took on the microwave clock.\n\n${faq.map(([q,a])=>`## ${q}\n${a}\n`).join('\n')}\n## Pages\n- [Home](${URL_}/): the story, what is inside, past issues and the sign-up form\n`);
console.log('dist/index.html',(html.length/1024).toFixed(0)+' KB');
