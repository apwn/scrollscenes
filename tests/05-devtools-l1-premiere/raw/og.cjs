// Renders public/og.png from the rig scene. node raw/og.cjs <url> <out>
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'});await p.goto(process.argv[2]);
await p.addStyleTag({content:'.top,.hero,.out,.verdict,.ci,.faq,.end,.foot{display:none!important}.wrap{padding:0 52px!important}.rig{padding:44px 0 0!important;height:630px}.rig .head{padding-top:110px}.rig h2{font-size:54px!important}:root{--row:36px!important}.file{font-size:15px!important}.rigging{margin-top:0}'});
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:process.argv[3]});await b.close()})()
