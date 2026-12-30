// The comic, drawn in code. One geometry; pencil, ink, color and night are only CSS variables.
// Character sheet (never change per panel):
//  Bram: teal jumper, short dark hair, short beard, round glasses, yellow pencil behind the ear.
//  Tall child: two hair puffs, yellow raincoat. Small child: curls, coral striped top, one sock, one bare foot.
//  Dog: white, one ink ear, coral collar. Light from the top left, one line weight.
const L='class="l"';
const p=(d,f='n',x='')=>`<path d="${d}" class="l ${f}" ${x}/>`;
const c=(x,y,r,f='n')=>`<circle cx="${x}" cy="${y}" r="${r}" class="l ${f}"/>`;
const e=(x,y,rx,ry,f='n',x2='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="l ${f}" ${x2}/>`;
const r=(x,y,w,h,rx,f='n',x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="l ${f}" ${x2}/>`;
const dot=(x,y,rr=4)=>`<circle cx="${x}" cy="${y}" r="${rr}" class="dt"/>`;
const flat=(d,f)=>`<path d="${d}" class="${f} ns"/>`;           // no outline: shade, highlight
const limb=(d,f,w=20)=>`<path d="${d}" class="lo" style="stroke-width:calc(${w}px + var(--lw)*2px)"/><path d="${d}" class="s-${f}" stroke-width="${w}"/>`;
const g=(t,s)=>`<g transform="${t}">${s}</g>`;
const use=(id,x=0,y=0,s=1,extra='')=>`<use href="#a-${id}" transform="translate(${x} ${y}) scale(${Array.isArray(s)?s.join(' '):s})" ${extra}/>`;
const shadow=(x,y,rx,ry=9)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="shade"/>`;

/* ---------- heads, origin = centre of the face ---------- */
const bramHead=(m)=>{
  const eye = m==='down' ? dot(-15,7,4)+dot(15,7,4) : m==='alarm' ? dot(-15,0,3)+dot(15,0,3) : dot(-13,0,4)+dot(17,0,4);
  const mouth = m==='alarm' ? e(0,29,8,9,'co') : m==='down' ? p('M-7 27 Q0 30 7 27','n sp') : p('M-12 24 Q0 38 12 24Z','wh');
  const brow = m==='alarm' ? 'M-25 -22 Q-15 -30 -6 -24 M6 -24 Q15 -30 25 -22' : 'M-25 -18 Q-15 -23 -6 -18 M6 -18 Q15 -23 25 -18';
  return e(-40,2,9,12,'sk')+e(40,2,9,12,'sk')
  + p('M-39 -14 C-39 -46 39 -46 39 -14 L39 10 C39 40 20 52 0 52 C-20 52 -39 40 -39 10Z','sk')
  + p('M-39 6 C-30 12 -26 17 -18 17 C-10 17 -8 14 0 14 C8 14 10 17 18 17 C26 17 30 12 39 6 C41 40 20 55 0 55 C-20 55 -41 40 -39 6Z','so')
  + p('M-42 -4 C-50 -48 -22 -62 2 -58 C30 -62 50 -44 42 -4 C38 -20 30 -30 14 -29 C0 -27 -16 -31 -28 -26 C-36 -22 -39 -14 -42 -4Z','so')
  + p(brow) + c(-15,2,13,'wh')+c(15,2,13,'wh')+p('M-2 1 L2 1')+eye+mouth
  + g('translate(54 -20) rotate(-34)', r(-22,-4,40,8,2,'ye')+p('M18 -4 L28 0 L18 4Z','wh'));
};
const kidAHead=(m)=>{
  const mouth = m==='shout'? e(0,17,8,9,'co') : m==='grin'? p('M-14 11 Q0 30 14 11Z','wh') : p('M-8 16 Q0 12 8 16');
  return c(-27,-29,17,'so')+c(27,-29,17,'so')
  + e(-33,3,7,9,'sk')+e(33,3,7,9,'sk')
  + p('M-32 -8 C-32 -40 32 -40 32 -8 L32 6 C32 28 16 36 0 36 C-16 36 -32 28 -32 6Z','sk')
  + p('M-34 -4 C-38 -38 -14 -44 0 -42 C14 -44 38 -38 34 -4 C28 -20 14 -26 0 -26 C-14 -26 -28 -20 -34 -4Z','so')
  + dot(-12,0)+dot(12,0)+mouth;
};
const kidBHead=(m)=>{
  const mouth = m==='shout'? e(0,16,7,8,'co') : p('M-9 13 Q0 21 9 13');
  return e(-30,3,7,8,'sk')+e(30,3,7,8,'sk')
  + p('M-29 -8 C-29 -36 29 -36 29 -8 L29 6 C29 26 15 33 0 33 C-15 33 -29 26 -29 6Z','sk')
  + p('M-31 -6 C-42 -14 -36 -30 -26 -29 C-26 -42 -10 -46 -4 -37 C4 -47 20 -44 21 -33 C34 -34 40 -18 31 -6 C24 -18 14 -20 6 -17 C0 -23 -10 -22 -14 -17 C-22 -20 -28 -14 -31 -6Z','so')
  + dot(-11,0)+dot(11,0)+mouth;
};

/* ---------- props ---------- */
const shoe = p('M-44 14 L-44 -20 C-44 -27 -36 -30 -28 -27 C-20 -24 -14 -24 -8 -28 L-2 -30 C6 -16 20 -10 36 -6 C46 -3 48 6 47 14Z','co')
  + p('M-48 12 L49 12 C50 21 46 24 40 24 L-40 24 C-47 24 -49 20 -48 12Z','wh')
  + p('M-2 -13 L9 -22 M9 -7 L20 -16')+p('M-44 -8 C-36 -4 -30 -6 -26 -14')+flat('M-36 6 L20 6 L26 9 L-38 9Z','shd');
const toaster=(slot)=> shadow(0,45,66)
  + (slot==='bread'? p('M-30 -32 L-30 -54 C-40 -66 -28 -74 0 -72 C28 -74 40 -66 30 -54 L30 -32Z','wd') : slot==='burnt'? p('M-30 -32 L-30 -54 C-40 -66 -28 -74 0 -72 C28 -74 40 -66 30 -54 L30 -32Z','so'):'')
  + p('M-56 40 L-56 -14 C-56 -30 -46 -36 -34 -36 L34 -36 C46 -36 56 -30 56 -14 L56 40Z','wh')+p('M-34 -36 L34 -36')
  + r(-50,40,18,8,3,'so')+r(32,40,18,8,3,'so')+p('M56 -6 L68 -6 L68 6 L56 6','co')+c(-34,22,6,'co')+flat('M-46 -14 C-46 -24 -42 -28 -34 -28 L-28 -28 L-28 -24 C-38 -24 -40 -20 -40 -12 L-40 4 L-46 4Z','shd');
const toast = p('M-24 24 L-24 -4 C-34 -16 -22 -26 0 -24 C22 -26 34 -16 24 -4 L24 24Z','so')+p('M10 24 C6 16 16 14 14 6 C22 8 24 4 27 0 L24 24Z','pa');
const bowl = p('M-34 -6 L34 -6 C34 18 20 26 0 26 C-20 26 -34 18 -34 -6Z','te')+e(0,-6,34,8,'wh')+p('M20 -8 L42 -34','n')+flat('M-26 4 C-24 14 -18 19 -10 21 L-8 17 C-15 15 -19 10 -20 4Z','shl');
const mug = p('M20 -12 C38 -14 38 14 18 12')+p('M-20 -22 L20 -22 L18 22 L-18 22Z','co')+e(0,-22,20,5,'so');
const steam = `<path d="M-14 0 C-24 -14 -4 -22 -14 -38 M4 -4 C-6 -18 14 -28 4 -46 M22 0 C12 -14 32 -22 22 -38" class="l n thin"/>`;
const sheet = p('M-60 0 L44 0 L62 38 L-46 38Z','wh');   // blank sheet lying on the table
const microwave=(clock,open)=> shadow(0,64,112,8)
  + r(-108,-58,216,116,10,'wh')+r(-96,-46,136,92,8,open?'tp':'so','data-glass')
  + (open? '' : flat('M-84 -34 L-52 -34 L-76 30 L-84 30Z','gl')+flat('M-44 -34 L-34 -34 L-58 30 L-68 30Z','gl'))
  + p('M50 -30 L50 32','n')+ r(56,-46,48,24,4,'so') + `<text x="80" y="-29" class="ck" text-anchor="middle">${clock}</text>`
  + [0,1,2].map(i=>[0,1].map(j=>`<circle cx="${70+j*20}" cy="${-8+i*17}" r="4.5" class="dt"/>`).join('')).join('')
  + r(62,40,36,9,4,'co')+r(-92,58,18,7,2,'so')+r(74,58,18,7,2,'so');
const paperBall = p('M-20 -4 L-12 -18 L6 -20 L20 -8 L16 10 L0 18 L-16 12Z','wh')+p('M-12 -18 L-4 -4 L20 -8 M-4 -4 L0 18');
const lunchbox = p('M-22 -40 C-22 -58 22 -58 22 -40','n fat')+r(-60,-40,120,80,10,'te')+p('M-60 -8 L60 -8')+r(-14,-16,28,16,4,'ye')+flat('M-52 -30 L-20 -30 L-20 -25 L-52 -25Z','shl');

/* ---------- people, origin = floor or seat, y up is negative ---------- */
// Bram behind a table; origin = table edge below his chest
const bram=(m,arms)=>{
  const tor=p('M-74 40 C-78 -44 -58 -74 -20 -78 L20 -78 C58 -74 78 -44 74 40Z','te')+p('M-20 -78 C-12 -62 12 -62 20 -78 L12 -88 L-12 -88Z','sk')
    +flat('M52 -40 C62 -20 66 10 66 38 L50 38 C54 8 52 -18 44 -42Z','shd');
  const hd=g('translate(0 -126)',bramHead(m));
  const drawArms=limb('M-56 -30 C-80 0 -70 20 -34 20','te',26)+c(-28,20,13,'sk')
     +limb('M56 -30 C82 -4 74 14 34 10','te',26)+g('translate(22 4) rotate(205)',r(-4,-5,46,10,2,'ye')+p('M42 -5 L54 0 L42 5Z','so'))+c(28,8,13,'sk');
  if(arms==='only') return drawArms;
  if(arms==='up') return limb('M-54 -46 C-96 -60 -100 -100 -92 -128','te',26)+c(-92,-138,13,'sk')+tor+hd+limb('M54 -46 C96 -60 100 -100 92 -128','te',26)+c(92,-138,13,'sk');
  return tor+hd;
};
// tall child, standing; origin = floor. 190 high
const kidA=(m,arm)=> limb('M-16 -52 L-16 -14','sk',14)+limb('M16 -52 L16 -14','sk',14)
  + p('M-34 0 L-34 -14 C-34 -22 -8 -24 -6 -14 L-6 0Z','te')+(arm==='one'? p('M4 0 C2 -12 12 -18 22 -14 C32 -12 38 -6 38 0Z','wh') : p('M34 0 L34 -14 C34 -22 8 -24 6 -14 L6 0Z','te'))
  + p('M-24 -122 L24 -122 C36 -100 42 -70 44 -44 L-44 -44 C-42 -70 -36 -100 -24 -122Z','ye')+p('M0 -118 L0 -46')+dot(8,-96,3)+dot(8,-76,3)+dot(8,-58,3)
  + (arm==='wave'||arm==='one'||arm==='bite' ? '' : limb('M28 -108 C44 -96 46 -80 44 -66','ye',18)+c(44,-58,9,'sk'))
  + g('translate(0 -156)',kidAHead(m))
  + (arm==='wave'||arm==='one' ? limb('M28 -108 C54 -108 66 -128 68 -146','ye',18)+c(69,-155,10,'sk')+limb('M-28 -108 C-44 -96 -46 -80 -44 -66','ye',18)+c(-44,-58,9,'sk')
    : arm==='bite'? limb('M28 -108 C50 -96 52 -104 46 -122','ye',18)+c(45,-130,10,'sk')+limb('M-28 -108 C-44 -96 -46 -80 -44 -66','ye',18)+c(-44,-58,9,'sk')
    : limb('M-28 -108 C-44 -96 -46 -80 -44 -66','ye',18)+c(-44,-58,9,'sk'));
// small child, standing; origin = floor. 140 high
const kidB=(m,arm)=> limb('M-13 -40 L-13 -8','te',16)+limb('M13 -40 L13 -8','te',16)
  + p('M-32 0 C-32 -12 -20 -14 -4 -12 L-4 0Z','wh')+p('M4 0 L4 -12 C20 -14 32 -12 32 0Z','sk')
  + (arm==='up'? limb('M-20 -82 C-40 -92 -44 -104 -44 -118','co',15)+c(-44,-124,8,'sk')+limb('M20 -82 C40 -92 44 -104 44 -118','co',15)+c(44,-124,8,'sk') : '')
  + p('M-22 -90 L22 -90 C30 -72 32 -52 32 -36 L-32 -36 C-32 -52 -30 -72 -22 -90Z','co')+p('M-27 -72 L27 -72 M-31 -54 L31 -54','n wl')
  + p('M-22 -90 L22 -90 C30 -72 32 -52 32 -36 L-32 -36 C-32 -52 -30 -72 -22 -90Z','n')
  + (arm==='up'? '' : limb('M-20 -80 C-34 -70 -34 -56 -32 -48','co',15)+c(-32,-41,8,'sk')+limb('M20 -80 C34 -70 34 -56 32 -48','co',15)+c(32,-41,8,'sk'))
  + g('translate(0 -118)',kidBHead(m));
// dog, sitting, facing right; origin = floor
const dog=(m)=> p('M-52 -8 C-76 -12 -80 -36 -72 -46','n fat')+p('M-52 -8 C-76 -12 -80 -36 -72 -46','n fatw')
  + p('M-56 0 C-62 -34 -40 -66 -10 -78 L26 -78 C34 -52 34 -24 34 0Z','wh')+p('M-14 0 C-14 -22 -30 -30 -40 -24')+p('M14 0 L14 -34')+p('M34 0 L42 0 C46 -8 40 -12 33 -12')
  + p('M-18 -76 C-6 -66 18 -66 30 -76 L30 -86 L-18 -86Z','co')
  + p('M-24 -104 C-26 -132 6 -142 28 -130 C36 -124 40 -118 44 -114 L62 -112 C72 -110 72 -92 60 -90 L40 -86 C20 -76 -20 -76 -24 -104Z','wh')
  + p('M-16 -124 C-36 -128 -46 -104 -38 -80 C-24 -78 -14 -96 -10 -112Z','so') + dot(22,-114,m==='sorry'?4:4)+ (m==='sorry'?p('M12 -126 L26 -122'):p('M14 -126 Q22 -130 30 -125')) + e(66,-107,7,6,'so')
  + (m==='paper'||m==='sorry' ? p('M44 -92 L84 -100 L98 -78 L88 -74 L90 -60 L78 -66 L70 -54 L62 -66 L50 -66Z','wh')+p('M58 -86 L82 -90 M62 -76 L80 -80','n thin') : p('M44 -92 C52 -88 56 -90 60 -92'));

/* ---------- speech ---------- */
const bubble=(x,y,w,h,tail,txt,fs=24)=>{ const lines=Array.isArray(txt)?txt:[txt]; const lh=fs*1.15;
  return `<g class="bub"><path d="M${x+16} ${y} h${w-32} q16 0 16 16 v${h-32} q0 16 -16 16 h${-(w-32)} q-16 0 -16 -16 v${-(h-32)} q0 -16 16 -16Z" class="l wh"/><path d="${tail}" class="l wh"/><path d="${tail}" class="wh ns tail"/>`+
  lines.map((t,i)=>`<text x="${x+w/2}" y="${y+h/2+fs*.35+(i-(lines.length-1)/2)*lh}" text-anchor="middle" font-size="${fs}" class="sayt">${t}</text>`).join('')+`</g>`; };

/* ---------- smoke: rows of curls, the subject of issue #14 ---------- */
const puff=(x,y,s=1,f='gr')=>g(`translate(${x} ${y}) scale(${s})`,p('M-40 20 C-62 20 -64 -8 -42 -10 C-44 -34 -14 -40 -4 -24 C8 -42 40 -34 36 -10 C60 -8 58 20 38 20Z',f)+p('M-22 4 C-22 -8 -4 -8 -6 4 M8 6 C8 -6 26 -6 22 6'));

export const defs = [
  ['bram-draw',bram('down','')],['bram-arms',bram('down','only')],['bram-alarm',bram('alarm','')],['bram-up',bram('smile','up')],
  ['kida-one',kidA('shout','one')],['kida-wave',kidA('shout','wave')],['kida-bite',kidA('grin','bite')],['kida',kidA('grin','')],
  ['kidb',kidB('smile','')],['kidb-up',kidB('shout','up')],
  ['dog',dog('')],['dog-paper',dog('paper')],['dog-sorry',dog('sorry')],
  ['shoe',shoe],['toaster',toaster('bread')],['toaster-burnt',toaster('burnt')],['toaster-empty',toaster('')],['toast',toast],['bowl',bowl],['mug',mug],['steam',steam],['sheet',sheet],
  ['mw20',microwave('20:00')],['mw0',microwave('00:00')],['ball',paperBall],['lunchbox',lunchbox],['puff',puff(0,0)],
].map(([id,s])=>`<g id="a-${id}">${s}</g>`);

/* ---------- the room, one drawing for hero and ending ---------- */
const windowG=(x,y)=>g(`translate(${x} ${y})" class="win`, r(0,0,190,190,6,'sky')
  + `<circle cx="132" cy="62" r="24" class="sun"/>`
  + p('M4 150 L4 128 L34 104 L64 128 L64 118 L76 118 L76 128 L104 104 L134 128 L134 116 L146 116 L146 130 L166 112 L186 128 L186 186 L4 186Z','roof')
  + ['18 146','44 146','90 146','116 146','156 146'].map(q=>{const [a,b]=q.split(' ');return `<rect x="${a}" y="${b}" width="12" height="16" class="wd2 ns"/>`}).join('')
  + p('M95 0 L95 190 M0 92 L190 92')+r(0,0,190,190,6,'n')+r(-10,186,210,14,4,'wh'));
const back=(W,cy,tiles)=>`<rect x="-400" y="-200" width="${W+800}" height="${cy+220}" class="wall ns"/><rect x="-400" y="-200" width="${W+800}" height="${cy+200}" fill="url(#dots)" class="tone"/>`
  + `<rect x="-400" y="${cy}" width="${W+800}" height="500" class="cab ns"/>`+ p(`M-400 ${cy+14} L${W+400} ${cy+14}`)
  + `<rect x="-400" y="${cy-8}" width="${W+800}" height="20" class="l wh"/>`
  + tiles.map(x=>p(`M${x} ${cy+14} L${x} ${cy+400}`)+c(x-18,cy+60,5,'ye')).join('');
const table=(x,y,w)=>shadow(x+w/2,y+190,w/2+20,14)+r(x+30,y+24,22,166,4,'wd')+r(x+w-52,y+24,22,166,4,'wd')
  +p(`M${x+44} ${y-34} L${x+w-44} ${y-34} L${x+w} ${y+12} L${x} ${y+12}Z`,'wd')+r(x,y+10,w,20,5,'wd')+flat(`M${x+4} ${y+21} h${w-8} v7 h${-(w-8)}Z`,'shd');
const floor=(W,y)=>`<rect x="-400" y="${y}" width="${W+800}" height="500" class="flo ns"/>`+p(`M-400 ${y} L${W+400} ${y}`);

export const roomWide=(state)=>{ const full=state==='full';
  return back(1440,430,[300,480,660,840,1020,1200,1380])+floor(1440,640)+windowG(815,110)
  + g('translate(1060 150)" class="shelf',r(0,0,330,14,4,'wd')+ (full? use('lunchbox',70,-42,.95):'')+use('bowl',170,-20,.8)+use('mug',240,-20,.85)+use('mug',290,-20,.85))
  + use(full?'mw20':'mw0',1235,362,1.05) + use(full?'toaster':'toaster-empty',1062,382,.9)
  + (full? use('bram-draw',930,520,1.18):'')
  + shadow(960,752,330,14)
  + (full? table(700,566,540):'')
  + (full? use('sheet',926,537,.95)+use('bram-arms',930,522,1.18)+use('bowl',1130,540,.95)+use('steam',1128,512,.95,'class="steam"') : '')
  + (full? shadow(742,768,56)+use('kida-one',742,766,1.28)+use('shoe',838,560,.62)
         + bubble(636,404,206,74,'M716 474 L734 500 L744 474',['Has anyone seen','my other shoe?'],24)
         + shadow(1300,770,50)+use('kidb-up',1300,768,1.28)
         + shadow(960,778,80)+use('dog-paper',960,776,1.05) : '');
};
export const roomTall=(state)=>{ const full=state==='full';
  return back(600,300,[110,290,470])+floor(600,560)+ windowG(46,40)
  + use(full?'mw20':'mw0',470,228,.98)
  + (full? use('bram-draw',330,374,1.18):'')
  + table(150,416,420)
  + (full? use('sheet',326,388,.95)+use('bram-arms',330,376,1.18)+use('bowl',500,390,.9)+use('steam',498,364,.9,'class="steam"')+shadow(110,612,56)+use('kida-one',110,610,1.22)+shadow(390,622,80)+use('dog-paper',380,620,1.05)+bubble(14,262,212,78,'M100 336 L108 362 L126 336',['Has anyone seen','my other shoe?'],25):'');
};

export { bubble,use,shadow,puff,p,c,r,e,g,flat,limb,dot };

/* ---------- scene 2 panels ---------- */
export const bg=(w,h,f,y,ff)=>`<rect width="${w}" height="${h}" class="${f} ns"/><rect width="${w}" height="${h}" fill="url(#dots)" class="tone"/>`+(y?`<rect y="${y}" width="${w}" height="${h-y}" class="${ff} ns"/>`+p(`M0 ${y} L${w} ${y}`):'');
export const shoes = bg(760,420,'yp',330,'wdf')
  + p('M40 0 L40 330 M210 0 L210 330 M40 60 L210 60 M40 200 L210 200')+ use('ball',90,185,.8)+use('mug',160,180,.9)+use('lunchbox',122,292,.9)
  + shadow(420,388,60)+use('kida-one',400,386,1.5)
  + use('shoe',505,130,.95)+ shadow(546,398,56)+use('shoe',546,374,1.06)
  + p('M620 342 L650 326 M628 368 L666 364 M620 392 L652 402')
  + bubble(322,14,276,50,'M418 60 L420 88 L444 60','Both of these are left.',24);
export const breakfast = bg(420,420,'tp',300,'cof')
  + use('toaster-burnt',98,262,.9)
  + use('puff',96,164,.75)+use('puff',126,112,.55)
  + shadow(270,388,54)+use('kidb-up',270,386,1.55)
  + p('M60 396 C40 380 70 366 100 370 C140 360 170 376 164 392 C168 410 90 414 60 396Z','wh') + g('translate(112 360) rotate(158)',use('bowl',0,0,.95))
  + p('M196 384 L212 376 M200 402 L216 406')
  + bubble(196,60,214,76,'M262 132 L268 160 L288 132',['It was like this','when I got here.'],25);
export const dogP = bg(420,420,'pa',316,'wdf')
  + shadow(176,388,92)+use('dog-sorry',164,386,1.72)
  + use('ball',352,366,.9)+use('ball',60,392,.7)+p('M330 398 L350 406 L342 390Z','wh')+p('M384 330 L398 336 L392 322Z','wh')
  + bubble(214,94,194,50,'M366 140 L404 164 L392 138','He looks sorry.',25);

/* ---------- the strip: four panels, 300 x 300 ---------- */
export const s1 = bg(300,300,'yp',214,'wdf') + use('toaster',196,176,1.05)+ shadow(86,296,44)+use('kida-wave',74,306,1.12);
export const s2 = bg(300,300,'tp',0,'')+ use('toaster-burnt',232,140,.72)+p('M150 172 L300 172')+use('bram-draw',118,246,1.0)
  + r(-10,252,320,60,0,'wd')+use('sheet',122,254,1.1)+use('bram-arms',118,250,1);
export const s2smoke = p('M232 84 C206 64 258 48 232 24 C206 0 262 -18 238 -44 C222 -62 246 -76 252 -84','n fat')+p('M232 84 C206 64 258 48 232 24 C206 0 262 -18 238 -44 C222 -62 246 -76 252 -84','n fatg');
export const s3 = bg(300,300,'gr0',0,'')+use('puff',60,64,1.25)+use('puff',214,46,1.3)+use('puff',150,110,1.2)+use('puff',280,120,1)
  + use('bram-alarm',196,306,.98)+use('kidb',56,318,1)+use('puff',282,214,1.2)+use('puff',48,300,1.5)+use('puff',190,292,1.35);
export const s4 = bg(300,300,'co0',238,'wdf')+use('bram-up',212,276,.82)
  + g('translate(212 112) rotate(-4)', r(-74,-56,148,88,3,'wh')+p('M0 -56 L0 32 M-74 -12 L74 -12','n thin')+flat('M-64 -46 h54 v26 h-54Z','yp')+flat('M10 -46 h54 v26 h-54Z','tp')+flat('M-64 -4 h54 v26 h-54Z','gr')+flat('M10 -4 h54 v26 h-54Z','co'))
    + shadow(62,296,40)+use('kida-bite',56,306,1.0)+use('toast',104,164,.6);
export const strip=[s1,s2,s3,s4];
/* ---------- scenes 4 to 6 ---------- */
export const envelope = shadow(300,470,250,16)
  + g('translate(300 196) rotate(-3)', r(-196,-176,392,392,6,'wh')+[0,1,2,3].map(i=>g(`translate(${-180+(i%2)*184} ${-160+(i>>1)*184}) scale(.5867)`,`<use href="#a-p${i+1}"/>`+r(0,0,300,300,0,'n'))).join(''))
  + p('M52 236 L300 372 L548 236 L548 462 L52 462Z','te')+p('M52 462 L262 350 M548 462 L338 350');
const speed='M-150 -14 L-66 -14 M-174 4 L-62 4 M-138 22 L-64 22';
export const tip = g('translate(92 74)',shadow(0,30,52)+use('shoe'))+p('M168 60 L196 60 M186 48 L198 60 L186 72')+g('translate(400 74) rotate(-7)',use('shoe')+`<path d="${speed}" class="l n draw" pathLength="1"/>`)+`<ellipse cx="410" cy="124" rx="44" ry="6" class="shade"/>`;
export const timer = use('mw0',118,72,.98);
export const cover14 = bg(640,400,'gr0',300,'wdf')+use('toaster-burnt',320,262,1.7)
  + use('puff',318,100,1.5)+use('puff',214,58,1.1)+use('puff',446,48,1.25)+use('puff',120,130,.8)+use('puff',540,142,.85)+use('kidb',92,392,1.2)+use('bram-alarm',552,392,.95);
export const cover13 = bg(240,160,'yp',112,'wdf')+shadow(72,136,44,6)+use('shoe',72,112,.9)+shadow(172,136,44,6)+use('shoe',172,112,.9);
export const cover12 = bg(240,160,'tp',118,'wdf')+shadow(104,150,56,7)+use('dog-paper',100,150,.98);
export const cover11 = bg(240,160,'co0',122,'wdf')+shadow(156,150,34,6)+use('kida',156,150,.7)+p('M20 58 L96 58 M44 82 L104 82 M14 106 L92 106');
export const portrait = bg(560,460,'tp',0,'')+windowG(40,34)+use('bram-draw',300,344,1.45)
  + p('M-10 330 L570 330 L570 470 L-10 470Z','wd')+use('sheet',296,362,1.35)+use('bram-arms',300,348,1.45)+use('mug',478,352,1.15)+use('bowl',92,362,1.2)+use('steam',88,326,1.2);
export const stripSay=[
  bubble(24,18,170,46,'M66 62 L74 88 L92 62','Toast, please.'),
  bubble(20,14,158,46,'M92 58 L104 80 L118 58','Nearly done.'),
  bubble(12,96,98,46,'M46 138 L56 160 L72 138','Dad?'),
  bubble(12,14,124,46,'M52 58 L60 82 L78 58','Crunchy.'),
];
strip.forEach((q,i)=>defs.push(`<g id="a-p${i+1}"><g clip-path="url(#a-clip)">${q}</g></g>`));
