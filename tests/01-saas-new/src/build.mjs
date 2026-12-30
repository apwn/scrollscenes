// node src/build.mjs  ->  dist/index.html, app.js and style.css
import fs from 'fs';
import { phone, pen } from './draw.mjs';

const NOTE = [
  ['Checkout was down for 11 minutes, from 3:07 to 3:18.',
    ['DOWN checkout, 502', 'DOWN checkout, 503', 'probe london: timeout', 'probe tokyo: timeout', 'probe virginia: timeout', 'health check failed x3', '5xx rate over 40%', 'DOWN checkout, 4 min'],
    [['3:07:04', 'probe london   GET /checkout  502'], ['3:07:09', 'probe tokyo    GET /checkout  timeout'], ['3:18:02', 'probe london   GET /checkout  200', 1]]],
  ['Nobody could pay by card. The rest of the site was fine.',
    ['POST /pay 500', 'POST /pay 500 x12', 'payment queue 118', 'webhook retry 3 of 5', 'webhook retry 4 of 5', 'orders per minute: 0', 'p95 /pay 9.8 s', 'cart timeout x31'],
    [['3:07:06', 'POST /pay      500  no db connection', 1], ['3:07:11', 'GET /          200  84 ms'], ['3:07:11', 'GET /search    200  112 ms']]],
  ['The 3:05 deploy cut the database connections from 40 to 8, and they ran out.',
    ['db pool 100%', 'db pool exhausted', 'too many connections', 'worker-2 waiting on db', 'worker-3 waiting on db', 'slow query 8.1 s', 'deploy 3:05 finished', 'config changed: db.yml'],
    [['3:05:40', 'deploy         db.yml pool_size 40 -> 8', 1], ['3:06:58', 'db             pool 8 of 8 in use'], ['3:07:02', 'worker-2       waited 5000 ms, gave up']]],
  ['It was rolled back at 3:16. Payments work again.',
    ['deploy 3:05 reverted', 'worker-2 restarted', 'worker-3 restarted', 'db pool 31%', 'UP checkout, 200', 'RESOLVED 5xx rate', 'RESOLVED p95 /pay', 'RESOLVED payment queue'],
    [['3:16:20', 'deploy         reverted to previous', 1], ['3:17:55', 'db             pool 12 of 40 in use'], ['3:18:02', 'POST /pay      200  190 ms']]],
  ['Raise the limit before you deploy again.',
    ['WARN pool_size is 8', 'WARN pool_size below 20', 'worker-2 pool warning', 'worker-3 pool warning', 'deploy blocked', 'deploy check failed', 'retry deploy?', 'db.yml differs from main'],
    [['3:16:31', 'check          db.yml on main still says 8', 1], ['3:16:31', 'deploy         next one is on hold']]],
];
const FAQ = [
  ['Is Outnote available yet?', 'No. We are building it now. Join the waitlist and you get one email on the day it opens.'],
  ['What does it need from us?', 'The addresses you want watched, and a place to send your logs. Outnote checks the addresses itself. When one fails, it reads the logs from around that minute and writes the note.'],
  ['Will a summary hide something important?', 'Nothing is thrown away. Every alert and every log line stays on the carbon, next to the sentence it led to.'],
  ['What if the cause in the note is wrong?', 'You can check it in seconds, because the lines it came from sit beside it. If the logs don&#39;t show a cause, the note says so and tells you what it does know.'],
  ['Who is it for?', 'Teams small enough that the person on call also wrote the code. If you have a staffed operations room, you need more than one note.'],
  ['What will it cost?', 'We haven&#39;t set a price yet. Joining the waitlist is free and doesn&#39;t commit you to anything.'],
  ['What happens to my email address?', 'It is used for one thing, telling you that Outnote is open.'],
];
const TICKS = ['Needs you now', 'Can wait till morning', 'Fixed itself'];

const box = (on, cls = '') => `<svg class="box ${cls}" viewBox="0 0 40 40" aria-hidden="true"><path d="M5 8h27v27H5z" fill="none" stroke="currentColor" stroke-width="2.500"/>${on ? '<path class="tick" pathLength="1" d="M9 20c4 3 6 6 8.500 11C21 19 27 10 38 3" fill="none"/>' : ''}</svg>`;
const words = t => t.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
const slip = ({ lines, tick = -1, cls = '', id = '' }) => `<div class="pad ${cls}"${id ? ` id="${id}"` : ''}><div class="slip">
  <p class="slip-title">While you were out</p>
  <dl class="fields"><div><dt>To</dt><dd>Mara, on call</dd></div><div><dt>Time</dt><dd>3:07</dd></div></dl>
  <ul class="boxes">${TICKS.map((t, i) => `<li${i === tick ? ' class="on"' : ''}>${box(i === tick)}${t}${i === tick ? '<span class="sr"> (ticked)</span>' : ''}</li>`).join('')}</ul>
  <div class="msg">${lines.map(l => `<p>${words(l)}</p>`).join('')}</div>
  <p class="by"><span>Taken by</span> <b>Outnote</b> <em>Example</em></p>
</div></div>`;

const strips = NOTE.flatMap(([, a], g) => a.map(t => `<li data-g="${g}">${t}</li>`)).join('');
const trace = NOTE.map(([s, , l]) => `<li><p class="said">${s}</p><svg class="brace" viewBox="0 0 30 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" vector-effect="non-scaling-stroke" d="M24 5C9 6 17 45 5 50c12 4 5 44 20 46"/></svg><ul class="log">${l.map(([t, x, m]) => `<li${m ? ' class="key"' : ''}><time>${t}</time><span>${x.replace('->', '→').replace(/^(\S+(?: \S+)?)\s{2,}/, '<b>$1</b> ').replace(/\s{2,}/g, ' ').replace(/<\/b> (.*)$/, '</b> <i>$1</i>')}</span></li>`).join('')}</ul></li>`).join('\n');

const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': [
  { '@type': 'Organization', '@id': 'https://outnote.example/#org', name: 'Outnote', url: 'https://outnote.example/' },
  { '@type': 'SoftwareApplication', name: 'Outnote', url: 'https://outnote.example/', applicationCategory: 'DeveloperApplication', operatingSystem: 'Web', description: 'Uptime and log tool for small dev teams that writes one plain-language incident note instead of forty alerts. Not open yet; waitlist only.', publisher: { '@id': 'https://outnote.example/#org' } },
  { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/&#39;/g, "'") } })) }] });

const html = fs.readFileSync(new URL('page.html', import.meta.url), 'utf8')
  .replace('{{SPRITE}}', phone() + pen())
  .replace('{{HERO_SLIP}}', slip({ lines: [NOTE[0][0]], cls: 'hero-pad' }))
  .replace('{{TURN_SLIP}}', slip({ lines: NOTE.map(n => n[0]), tick: 1, id: 'turn-pad' }))
  .replace('{{STRIPS}}', strips).replace('{{TRACE}}', trace)
  .replace('{{TICK}}', box(true, 'big')).replaceAll('{{OPEN}}', box(false, 'big')).replace('{{BOX_OPEN}}', box(true))
  .replace('{{FAQ}}', FAQ.map(([q, a]) => `<details${q === FAQ[0][0] ? ' open' : ''}><summary><h3>${q}</h3><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10h16"/><path class="v" d="M10 2v16"/></svg></summary><p>${a}</p></details>`).join('\n'))
  .replace('{{LD}}', ld);
fs.writeFileSync(new URL('../dist/index.html', import.meta.url), html);
for (const f of ['app.js', 'style.css']) fs.copyFileSync(new URL(f, import.meta.url), new URL('../dist/' + f, import.meta.url));
