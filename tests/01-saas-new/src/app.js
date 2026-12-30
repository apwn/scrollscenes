const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const calm = matchMedia('(prefers-reduced-motion: reduce)'), tall = matchMedia('(min-height: 600px)'), wide = matchMedia('(min-width: 1000px)');
const number = el => $$('.w', el).forEach((w, i) => w.style.setProperty('--i', i));
number($('.hero-pad .msg'));

/* 1. The turn. Everything is worked out from the scroll position, so it runs both ways. */
const turn = $('.turn'), stage = $('.stage'), pad = $('#turn-pad'), strips = $$('.strips li'), tick = $('.tick', pad), num = $('.count b');
const lines = $$('.msg p', pad).map(p => $$('.w', p));
const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
let spots = [], queued = false, last = '';

function measure() {
  const s = stage.getBoundingClientRect(), W = s.width, H = s.height, big = wide.matches;
  const p = pad.getBoundingClientRect(), top = big ? 10 : p.top - s.top - 6;
  const x0 = big ? W * .43 : -30, x1 = big ? W - 40 : W - 70, cols = big ? 4 : 3, rows = Math.ceil(40 / cols);
  spots = strips.map((li, i) => {
    const cell = (i * 17 + 5) % 40, c = cell % cols, r = Math.floor(cell / cols), w = li.offsetWidth, h = li.offsetHeight;
    const words = lines[+li.dataset.g], to = words[Math.min(words.length - 1, Math.floor((i % 8) / 8 * words.length))].getBoundingClientRect();
    return {
      x: x0 + (c + .15 + rnd(i) * .7) / cols * (x1 - x0) - (big ? 60 : 30), y: top + (r + rnd(i + 50)) / rows * (H - top - h),
      r: (rnd(i + 90) - .5) * (big ? 34 : 26), tx: to.left - s.left - 8, ty: to.top - s.top + to.height / 2 - h / 2, w, h };
  });
}

function draw() {
  queued = false;
  if (!root.classList.contains('pin')) return;
  const b = turn.getBoundingClientRect(), vh = innerHeight;
  const p = clamp((parseFloat(getComputedStyle(stage).top) - b.top) / (b.height - stage.offsetHeight));
  const come = clamp((vh * .8 - b.top) / (vh * .72)); // strips land while the scene scrolls in
  const key = p.toFixed(4) + come.toFixed(3);
  if (key === last) return; last = key;
  let waiting = 0;
  strips.forEach((li, i) => {
    const s = spots[i], g = +li.dataset.g, k = i % 8, order = (i * 17 + 5) % 40;
    const inn = clamp((come - order / 40 * .88) / .06);
    const q = clamp((p - .08 - g * .1 - k * .007) / .1), e = q * q * (3 - 2 * q);
    if (inn === 1 && q < 1) waiting++;
    li.style.opacity = Math.min(inn, clamp((1 - q) / .22));
    li.style.transform = `translate(${(s.x + (s.tx - s.x) * e).toFixed(1)}px,${(s.y + (s.ty - s.y) * e).toFixed(1)}px) rotate(${(s.r * (1 - e)).toFixed(2)}deg) scale(${(1 + (1 - inn) * .12 - e * .25).toFixed(3)})`;
  });
  lines.forEach((ws, g) => {
    const t = clamp((p - .08 - g * .1 - .07) / .13) * ws.length;
    ws.forEach((w, j) => { const c = clamp(t - j); w.style.setProperty('--c', c === 1 ? '-10%' : (100 - c * 100).toFixed(0) + '%'); });
  });
  tick.style.setProperty('--t', (1.1 * (1 - clamp((p - .69) / .07))).toFixed(3));
  stage.classList.toggle('taken', p > .12);
  num.textContent = waiting;
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
function setup() {
  root.classList.toggle('pin', !calm.matches && tall.matches);
  last = '';
  if (root.classList.contains('pin')) { measure(); draw(); }
}
addEventListener('scroll', ask, { passive: true });
let W = innerWidth, H = innerHeight;
addEventListener('resize', () => { if (innerWidth !== W || Math.abs(innerHeight - H) > 130) { W = innerWidth; H = innerHeight; setup(); } else ask(); });
calm.addEventListener('change', setup);
setup();
document.fonts?.ready.then(setup);

/* 2. Ticks and brackets draw once when their row arrives */
if (!calm.matches && 'IntersectionObserver' in window) {
  root.classList.add('draw');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
  $$('.levels li, .trace > li').forEach(li => io.observe(li));
}

/* 3. Waitlist */
// TODO(backend): replace the body of this function with a real request, for example
//   const r = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
//   if (!r.ok) throw new Error(r.status);
// and change the demo line under the button and the reply below. Until then nothing is sent or stored, and the page says so.
// Validate again, rate-limit and de-duplicate on the server.
// Addresses ending in @fail.example show the "could not send" state.
async function joinWaitlist(email) {
  if (email.endsWith('@fail.example')) throw new Error('stub failure');
}

const form = $('#waitlist'), email = $('#email'), error = $('#email-error'), reply = $('#reply'), btn = $('.btn', form);
form.noValidate = true;
const say = (text, bad) => { error.textContent = text; bad ? email.setAttribute('aria-invalid', 'true') : email.removeAttribute('aria-invalid'); };
email.addEventListener('input', () => error.textContent && say(''));
form.addEventListener('submit', async ev => {
  ev.preventDefault();
  if (btn.disabled) return;
  const v = email.value.trim();
  if (!v) { say('Write your email here first, so the note can reach you.', true); return email.focus(); }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { say('That address is missing something. It should look like you@yourteam.com.', true); return email.focus(); }
  say(''); btn.disabled = true;
  try {
    await joinWaitlist(v);
    form.classList.add('joined'); email.readOnly = true; btn.hidden = true; btn.style.display = 'none';
    const p = document.createElement('p');
    `This page is a demo, so nothing was sent and ${v} was not saved. On the real one, your note would start here.`.split(' ').forEach((t, i) => { const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i); s.textContent = t; p.append(s, ' '); });
    const redo = document.createElement('button'); redo.type = 'button'; redo.className = 'redo'; redo.textContent = 'Change the address';
    redo.onclick = () => { form.classList.remove('joined'); reply.textContent = ''; redo.remove(); btn.style.display = ''; btn.hidden = false; email.readOnly = false; email.focus(); };
    reply.replaceChildren(p); reply.after(redo); reply.focus({ preventScroll: true });
  } catch { say('That did not send. Your address is still here, so please try again.', false); }
  btn.disabled = false;
});
$$('a[href="#join"]').forEach(a => a.addEventListener('click', ev => {
  ev.preventDefault();
  const at = wide.matches ? $('#join') : $('.form-pad');
  at.scrollIntoView({ behavior: 'instant', block: 'start' });
  history.replaceState(null, '', '#join');
  email.focus({ preventScroll: true });
}));
