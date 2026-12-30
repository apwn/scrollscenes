(()=>{
const d=document,root=d.documentElement,$=s=>d.querySelector(s),reduce=matchMedia('(prefers-reduced-motion:reduce)');
root.classList.add('js');const turn=$('.turn'),stage=$('.stage'),clocks=[...d.querySelectorAll('[data-clock]')],pns=[...d.querySelectorAll('.pn')],steps=[...d.querySelectorAll('.steps li')],sheet=$('.sheet'),pen=$('.pen');
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
// One drawing, three passes: clone the finished panel and give it the pencil and ink variables
pns.forEach(pn=>{const col=pn.querySelector('.art');
  for(const k of ['ink','pencil']){const n=col.cloneNode(true);n.classList.remove('color');n.classList.add(k);n.removeAttribute('role');n.removeAttribute('aria-label');n.setAttribute('aria-hidden','true');pn.prepend(n)}});
const PASS=[['.pencil',0,.27],['.ink',.31,.58],['.color',.62,.88]],END=.88;
let last=-1;
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
function frame(){
  if(!root.classList.contains('live'))return;
  const b=turn.getBoundingClientRect(),top=stage.offsetTop||0,h=turn.offsetHeight-innerHeight;
  const p=cl(-b.top/h); if(p===last)return; last=p;       // always from the scroll position, so it runs backwards too
  const t=fmt(Math.round(1200*(1-cl(p/END)))); clocks.forEach(c=>c.textContent=t);
  const run=p>0&&p<END; stage.classList.toggle('running',run); stage.classList.toggle('done',p>=END);
  const st=p<.29?0:p<.6?1:2; steps.forEach((s,i)=>s.classList.toggle('on',i===st));
  let tip=null;
  PASS.forEach(([sel,a,z])=>{const q=cl((p-a)/(z-a))*4;
    pns.forEach((pn,i)=>{const w=cl(q-i);pn.querySelector(sel).style.setProperty('--w',w);if(w>0&&w<1)tip=[pn,w]})});
  if(run){ if(!tip){const i=p<.29||p>.6&&p<.62?3:0;tip=[pns[3],1]}
    const [pn,w]=tip,x=pn.offsetLeft+w*pn.offsetWidth,y=pn.offsetTop+pn.offsetHeight*(.5+.36*Math.sin(w*19));
    pen.style.transform=`translate(${x}px,${y}px)`; }
}
function mode(){const live=!reduce.matches;root.classList.toggle('live',live);last=-1;
  if(!live){pns.forEach(p=>p.querySelectorAll('.pencil,.ink').forEach(n=>n.style.display='none'));clocks[0].textContent='20:00';$('.mw [data-clock]').textContent='00:00'}
  else pns.forEach(p=>p.querySelectorAll('.pencil,.ink').forEach(n=>n.style.display=''));
  frame()}
let tick=0;const ask=()=>{if(!tick){tick=1;requestAnimationFrame(()=>{tick=0;frame()})}};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',()=>{last=-1;ask()});reduce.addEventListener('change',mode);mode();

// speed lines, once
const tipEl=$('.a-tip');tipEl.classList.add('wait');
new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){tipEl.classList.remove('wait');o.disconnect()}}),{threshold:.8}).observe(tipEl);

// phone bar: away while another button with the same words is in view
const bar=$('.bar'),seen=new Set();let done=false;
const io=new IntersectionObserver(es=>{es.forEach(e=>seen[e.isIntersecting?'add':'delete'](e.target));bar.classList.toggle('off',done||seen.size>0)},{rootMargin:'-60px 0px 0px'});
[$('.hero .btn'),$('#signup form .btn')].forEach(n=>io.observe(n));

// sign-up
const form=$('#signup form'),inp=$('#email'),err=$('#email-err'),btn=form.querySelector('button'),label=btn.textContent;
form.noValidate=true;let tried=false,busy=false;
const check=()=>{const v=inp.value.trim();const m=!v?'Please add your email address, so the letter knows where to go.':!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'That address is missing something. It should look like name@example.com.':'';
  err.textContent=m;m?inp.setAttribute('aria-invalid','true'):inp.removeAttribute('aria-invalid');return !m};
inp.addEventListener('input',()=>tried&&check());
// TODO: connect the newsletter provider here. Return {ok:true} only after it has stored the address, and set the form's action for visitors without JavaScript.
async function subscribe(email){await new Promise(r=>setTimeout(r,500));if(/^fail@/.test(email))throw new Error('test');return{ok:true,preview:true}}
form.addEventListener('submit',async ev=>{ev.preventDefault();if(busy)return;tried=true;if(!check()){inp.focus();return}
  busy=true;btn.setAttribute('aria-disabled','true');btn.textContent='Packing it in...';
  try{const r=await subscribe(inp.value.trim());const ok=$('.ok');
    if(r.preview)ok.querySelector('p').textContent='The form works, but this page is a preview: nothing was sent or saved.';
    form.hidden=true;ok.hidden=false;ok.focus({preventScroll:true});const lu=$('.lunch'),li=$('.lid');lu.classList.add('closed');li.style.setProperty('--dy',lu.offsetHeight-$('.tub').offsetHeight-li.offsetHeight+20+'px');done=true;bar.classList.add('off')}
  catch(e){err.textContent='That did not go through. Your address is still in the box, so please try again in a minute.'}
  finally{busy=false;btn.removeAttribute('aria-disabled');btn.textContent=label}});
})();
