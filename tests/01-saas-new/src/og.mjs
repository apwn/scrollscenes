// Renders the end of the turn as the 1200x630 share image. Needs Playwright and the page on :4311
import { createRequire } from 'module'; const { chromium } = createRequire(process.env.NODE_PATH + '/')('playwright');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 698 } });
await p.goto('http://127.0.0.1:4311/'); await p.waitForTimeout(600);
await p.evaluate(() => { const t = document.querySelector('.turn'); scrollTo(0, t.offsetTop + (t.offsetHeight - innerHeight) * .95); }); await p.waitForTimeout(900);
await p.screenshot({ path: new URL('../dist/og.png', import.meta.url).pathname, clip: { x: 0, y: 68, width: 1200, height: 630 } }); await b.close();
