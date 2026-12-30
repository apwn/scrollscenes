// share image and the moment shot, from the built page
import { createRequire } from 'module'; import path from 'path'; const { chromium } = createRequire(process.env.NODE_PATH+'/x.js')('playwright');
const b=await chromium.launch(),u='file://'+path.resolve('dist/index.html');
const go=async(vw,vh,m,f,css)=>{const p=await (await b.newContext({viewport:{width:vw,height:vh},isMobile:m,hasTouch:m,deviceScaleFactor:m?2:1})).newPage();await p.goto(u);if(css)await p.addStyleTag({content:css});await p.waitForTimeout(400);await p.evaluate(()=>{const t=document.querySelector('.turn');scrollTo(0,t.offsetTop+(t.offsetHeight-innerHeight)*.96)});await p.waitForTimeout(1000);await p.screenshot({path:f});await p.close()};
await go(390,844,true,'shots/mobile-moment.png'); await go(1440,900,false,'shots/desktop-moment.png');
await go(1200,630,false,'dist/og.png','.top nav,.top .btn{display:none!important}.sheet{width:460px!important}.sheet small{display:none}');
await b.close();
