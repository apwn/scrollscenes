// node src/capture.cjs [og|shots]  Share image and test screenshots from dist/.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..'),T={html:'text/html',js:'text/javascript',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',jpg:'image/jpeg'};
const sv=http.createServer((q,r)=>{let f=q.url.split('?')[0];if(f==='/')f='/index.html';try{const b=fs.readFileSync(R+'/dist'+f);r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(0,async()=>{
 const b=await chromium.launch(),u=`http://localhost:${sv.address().port}/`;
 const open=async(w,h,o={})=>{const p=await b.newPage({viewport:{width:w,height:h},...o});await p.goto(u+'#top');await p.waitForTimeout(900);return p};
 if(process.argv[2]==='og'){const p=await open(1200,630,{reducedMotion:'reduce'});await p.addStyleTag({content:'.bar,.brush,.climax__cta{display:none!important}.s4 .stage{--bar:0px;--pw:1000px!important;height:630px}'});
  await p.locator('.s4').scrollIntoViewIfNeeded();await p.evaluate(()=>scrollTo(0,document.querySelector('.s4').offsetTop));await p.waitForTimeout(900);await p.screenshot({path:R+'/src/public/og.jpg',type:'jpeg',quality:84});}
 else{const S=R+'/shots/';let p;
  p=await open(390,844);await p.screenshot({path:S+'mobile-top.png'});
  const y=await p.evaluate(()=>document.querySelector('.panel').getBoundingClientRect().top+scrollY-76);await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(2500);await p.screenshot({path:S+'mobile-moment.png'});
  p=await open(1440,900);await p.screenshot({path:S+'desktop-top.png'});
  await p.evaluate(()=>{const s=document.querySelector('.s4');scrollTo(0,s.offsetTop+s.offsetHeight-innerHeight-60)});await p.waitForTimeout(2500);await p.screenshot({path:S+'desktop-moment.png'});
  for(const[n,w,h]of[['mobile',390,844],['desktop',1440,900]]){p=await open(w,h,{reducedMotion:'reduce'});for(let y=0;y<9000;y+=600){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(120)}await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(500);await p.screenshot({path:S+n+'-full.png',fullPage:true})}}
 await b.close();sv.close()});
