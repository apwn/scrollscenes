// The street: everything is worked out from the scroll position, so it runs backwards too.
(() => {
  const root = document.documentElement, $ = s => document.querySelector(s);
  const W = 2640, STOPS = [668, 1172, 1560];
  const street = $('.street'), pin = $('.pin'), world = $('.world'), cut = $('.cut'), w = $('#w'),
    flow = $('.flow path'), rings = document.querySelectorAll('.rings circle'), poses = document.querySelectorAll('.wilma .p'),
    says = ['.hero', '.walk', '.open'].map($), steps = document.querySelectorAll('.walk li');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const part = (p, a, b) => clamp((p - a) / (b - a));
  const soft = t => t * t * (3 - 2 * t);
  let vw, vh, start, len, phone, queued = false;

  function measure() {
    vw = pin.clientWidth; vh = pin.clientHeight; phone = vw < 700;
    start = street.offsetTop; len = street.offsetHeight - vh; draw();
  }
  function draw() {
    queued = false;
    if (!root.classList.contains('walks')) return;
    const p = clamp((scrollY - start) / len);
    if (scrollY > start + len + vh) return;
    // where she is
    const x0 = phone ? 200 : 330;
    let x = lerp(x0, STOPS[0], soft(part(p, .04, .16)));
    x = lerp(x, STOPS[1], soft(part(p, .29, .41)));
    x = lerp(x, STOPS[2], soft(part(p, .54, .64)));
    const still = STOPS.some(s => Math.abs(x - s) < 1);
    const pose = still ? 2 : Math.floor(x / 26) % 2;
    poses.forEach((e, i) => e.classList.toggle('on', i === pose));
    w.setAttribute('transform', `translate(${x.toFixed(1)} 0)`);
    // the view
    const open = soft(part(p, .77, .9));
    const s0 = phone ? vh / 1170 : Math.max(vh / 900, vw / W);
    const s1 = phone ? s0 * .62 : Math.max(vw / W, s0 * .5);
    const z = lerp(s0, s1, open), settle = soft(part(p, .04, .16)),
      py = vh * lerp(lerp(phone ? .745 : .7, phone ? .7 : .625, settle), phone ? .53 : .54, open);
    const look = lerp(x, phone ? 1330 : W / 2, open);
    const cam = clamp(look - lerp(phone ? .5 : .4, .5, open) * vw / z, 0, W - vw / z);
    world.style.transform = `translate(${(-cam * z).toFixed(2)}px,${py.toFixed(2)}px) scale(${z.toFixed(4)})`;
    // the opening at the foot of the stick
    const full = Math.min(225, (vh - py) / z * .62);
    const hear = Math.max(soft(part(p, .155, .2)) * (1 - soft(part(p, .28, .31))), soft(part(p, .405, .45)) * (1 - soft(part(p, .53, .56))), soft(part(p, .635, .68)));
    const r = full * hear + open * open * 2600;
    cut.style.clipPath = `circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${(full * .8).toFixed(1)}px)`;
    rings.forEach((c, i) => { c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', (full * .8).toFixed(1)); c.setAttribute('r', r < 2 ? 0 : (r * (1 + i * .09)).toFixed(1)); });
    flow.style.strokeDashoffset = (-p * 900).toFixed(0);
    // the words
    const scene = p < .1 ? 0 : p < .78 ? 1 : 2;
    says.forEach((e, i) => e.classList.toggle('on', i === scene));
    const step = p < .35 ? 0 : p < .59 ? 1 : 2;
    steps.forEach((e, i) => e.classList.toggle('on', i === step && scene === 1));
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  measure();
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', measure);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => location.reload());

  // The form
  const form = $('form'), email = $('#email'), err = $('#err'), done = $('.done'), btn = form.querySelector('button');
  // TODO(backend): POST the address to the newsletter service here, with double opt-in, and throw when it fails.
  // Then remove the demo line under the form and write the real success text in .done,
  // and add the class "sent" to .mouth: the envelope then floats out of the tunnel. Until then nothing is sent, and the page says so.
  const subscribe = async address => {};
  const say = t => { err.textContent = t; t ? email.setAttribute('aria-invalid', 'true') : email.removeAttribute('aria-invalid'); };
  email.addEventListener('input', () => say(''));
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (btn.getAttribute('aria-busy') === 'true') return;
    const v = email.value.trim();
    if (!v) { say('Type your email first, so I know where to send it.'); return email.focus(); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { say('Part of it is missing. Write it like name@example.com.'); return email.focus(); }
    say(''); btn.setAttribute('aria-busy', 'true');
    try {
      await subscribe(v);
      form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
    } catch { say('That did not go through. Please try once more.'); }
    btn.removeAttribute('aria-busy');
  });
})();
