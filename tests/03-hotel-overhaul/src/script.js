(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, top = $('.top'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.min(1, Math.max(0, x)), ramp = (v, a, b) => clamp((v - a) / (b - a));

  /* ---- the evening: every value is worked out from the scroll position, so it also runs backwards ---- */
  const evening = $('.evening'), sunbox = $('.sunbox'), sun = $('.layers .sun'), halo = $('.halo');
  const sky2 = $('.sky-dusk'), land2 = $('.ldusk'), land3 = $('.layers .lbeam'), air = $('.layers .airbox'), flare = $('.layers .flare');
  const [c1, c2, c3] = $$('.copy'), grounds = $$('main > section, footer'), ferry = $('.ferry'), boatleg = $('.boatleg svg');
  let drop = 0, vh = innerHeight, len = 1, queued = false;
  const show = (el, o) => { el.style.opacity = o; el.style.visibility = o < .02 ? 'hidden' : 'visible'; };

  function measure() {
    vh = $('.stage').offsetHeight && root.classList.contains('go') ? $('.stage').offsetHeight : innerHeight;
    len = Math.max(1, evening.offsetHeight - vh);
    const cs = getComputedStyle(evening);
    drop = (parseFloat(cs.getPropertyValue('--ey')) - parseFloat(cs.getPropertyValue('--sun0'))) / 100 * sunbox.offsetHeight;
    draw();
  }
  function draw() {
    queued = false;
    const y = scrollY, live = root.classList.contains('go');
    let now = grounds[0];
    for (const g of grounds) if (g.getBoundingClientRect().top <= 40) now = g;
    const inStage = live && now === evening, v = inStage || y < len + vh ? clamp(y / len) * 4 : 4;
    let ground = now.dataset.ground, suns = '';
    if (live && y < len + vh) {
      const dusk = ramp(v, .45, 1), g = ramp(v, 2.05, 2.4), o = ramp(v, 2.3, 3.15), wide = .035 + .965 * o * o * (3 - 2 * o), lit = ramp(v, 1.95, 2.2);
      /* the sun sets fast behind the ridge, then moves on unseen until it stands behind the Eye */
      const fall = v < 1 ? ramp(v, .04, 1) * .64 : .64 + .36 * ramp(v, 1.7, 2.15);
      sun.style.transform = halo.style.transform = `translate3d(0,${(drop * fall).toFixed(1)}px,0)`;
      sun.style.opacity = v < 1.4 ? 1 - ramp(v, .9, 1) : ramp(v, 1.8, 1.92);
      halo.style.opacity = v < 1.5 ? 1 - ramp(v, .5, 1.05) : 0;
      sky2.style.opacity = land2.style.opacity = dusk;
      land3.style.opacity = air.style.opacity = lit;
      flare.style.opacity = lit * (.55 + .45 * g);
      evening.style.setProperty('--grow', g.toFixed(4)); evening.style.setProperty('--wide', wide.toFixed(4));
      show(c1, 1 - ramp(v, .3, .5)); show(c2, ramp(v, .92, 1.1) * (1 - ramp(v, 1.72, 1.9))); show(c3, ramp(v, 2, 2.2));
      if (inStage) { ground = dusk > .6 ? 'dusk' : 'yellow'; suns = v < .75 ? 's-one' : v < 2.05 ? 's-none' : 's-two'; }
    }
    top.dataset.ground = ground;
    top.className = 'top' + (inStage ? (y <= len + 2 ? ' air-on ' : ' ') + suns : '');
    if (live) {
      const r = boatleg.getBoundingClientRect(), t = ramp(innerHeight - r.top, innerHeight * .25, innerHeight * .95);
      ferry.style.transform = `translate(${(t * 290).toFixed(1)}px,${(Math.sin(t * 6.3) * 3).toFixed(1)}px)`;
    } else ferry.style.transform = 'translate(290px,0)';
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  function mode() {
    root.classList.toggle('go', !calm.matches);
    if (calm.matches) [sun, halo, sky2, land2, land3, air, flare, c1, c2, c3].forEach(e => e.removeAttribute('style')), evening.style.removeProperty('--grow'), evening.style.removeProperty('--wide');
    measure();
  }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', measure);
  calm.addEventListener('change', mode);
  mode();
  document.fonts && document.fonts.ready.then(measure);

  /* ---- shutters open once, when the window is in view ---- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('open'); io.unobserve(e.target); } }), { threshold: .45 });
  $$('.win').forEach((w, i) => { w.querySelectorAll('.sh').forEach(s => s.style.transitionDelay = i * 80 + 'ms'); io.observe(w); });

  /* ---- the bell: sound is made in the browser, and only after a press ---- */
  const bell = $('.bellbtn'), say = $('#bellsay');
  let rings = 0, actx;
  bell.addEventListener('click', () => {
    rings++;
    bell.classList.remove('rang'); void bell.offsetWidth; bell.classList.add('rang');
    say.textContent = rings === 1 ? 'That was the first bell. Now it gets blue.' : rings === 2 ? 'That was the second. Dinner starts when the light is gone.' : 'Bruno has heard you.';
    try {
      actx = actx || new AudioContext(); const t = actx.currentTime;
      [[392, .16, 2.6], [784, .09, 1.7], [942, .07, 1.3], [1175, .05, 1], [2100, .02, .4]].forEach(([f, a, d]) => {
        const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f;
        g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d);
      });
    } catch (e) { /* no sound, the bell still swings */ }
  });

  /* ---- light by month ---- */
  const LIGHT = { 4: ['20:04', 'the boathouse door'], 5: ['20:04', 'the boathouse door'], 6: ['20:31', 'the terrace'], 7: ['20:25', 'table four in the dining room'], 8: ['19:47', 'the walled garden'], 9: ['18:51', 'the front door'], 10: ['17:55', 'the bath in Room 7'] };
  const key = { 4: 'may', 5: 'may', 6: 'jun', 7: 'jul', 8: 'aug', 9: 'sep', 10: 'oct' };

  /* ---- the form ---- */
  const form = $('#stay'), answer = $('#answer'), inn = $('#in'), out = $('#out'), room = $('#room');
  const DAY = 864e5, iso = d => d.toISOString().slice(0, 10), at = s => new Date(s + 'T00:00:00Z');
  const now = new Date(), today = iso(new Date(now - now.getTimezoneOffset() * 6e4));
  let year = +today.slice(0, 4); if (today > `${year}-10-16`) year++;
  const open = `${year}-04-28`, close = `${year}-10-18`, first = today > open ? today : open;
  inn.min = first; inn.max = iso(new Date(at(close) - 2 * DAY)); out.min = iso(new Date(+at(first) + 2 * DAY)); out.max = close;
  const nice = (s, y) => at(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC', ...(y ? { year: 'numeric' } : {}) });
  form.noValidate = true;

  function check(el) {
    const v = el.value, nights = (at(out.value) - at(inn.value)) / DAY; let m = '';
    if (!v) m = el.validity.badInput ? 'This date does not exist. Please try another.' : el === inn ? 'Please choose the day you arrive.' : 'Please choose the day you leave.';
    else if (v < today) m = 'This evening is already over. Please choose a later one.';
    else if (v.slice(5) < '04-28' || v.slice(5) > '10-18') m = 'We sleep in winter. Please choose a day from 28 April to 18 October.';
    else if (el === out && inn.value && nights <= 0) m = 'You leave before you arrive. Please choose a later day.';
    else if (el === out && inn.value && nights < 2) m = 'Two nights at least, please. One evening is not enough.';
    else if (el === out && inn.value && v.slice(0, 4) !== inn.value.slice(0, 4)) m = 'That is a whole winter. Please stay within one season.';
    $('#e-' + el.id).textContent = m; el.setAttribute('aria-invalid', String(!!m)); return !m;
  }
  inn.addEventListener('change', () => {
    if (inn.value) out.min = iso(new Date(+at(inn.value) + 2 * DAY));
    if (inn.hasAttribute('aria-invalid')) check(inn); if (out.value) check(out);
  });
  out.addEventListener('change', () => { if (out.hasAttribute('aria-invalid')) check(out); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = [inn, out].filter(el => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    /* TODO backend: replace this block with a request to the booking system, for example
       POST /api/availability {arrive, leave, room} -> {free: boolean, total}. Until then nothing is
       sent from here. The page says so: only Ilda knows if the room is free. */
    const n = (at(out.value) - at(inn.value)) / DAY, rate = +room.value, name = room.selectedOptions[0].text.split(',')[0];
    const months = []; for (let d = +at(inn.value); d < +at(out.value); d += DAY) { const m = new Date(d).getUTCMonth() + 1; if (!months.some(x => LIGHT[x][1] === LIGHT[m][1])) months.push(m); }
    const total = '€' + (n * rate).toLocaleString('en-GB'), span = `${nice(inn.value)} to ${nice(out.value, 1)}`;
    $('#a-h').textContent = `${n} nights, ${2 * n} sunsets`;
    $('#a-price').textContent = `${name}, ${span}. That is ${total} for two, with breakfast.`;
    $('#a-light').textContent = 'On clear evenings the second light lands ' + (months.length > 1 ? 'first ' : '') + months.map(m => `on ${LIGHT[m][1]} at about ${LIGHT[m][0]}`).join(', then ') + '.';
    $('#a-mail').href = 'mailto:ciao@duesere.example?subject=' + encodeURIComponent(`${name}, ${span}`) + '&body=' + encodeURIComponent(`Dear Ilda,\n\nis a ${name.toLowerCase()} free from ${span}? That would be ${n} nights, ${total}.\n\n`);
    form.hidden = true; answer.hidden = false; answer.focus({ preventScroll: true });
  });
  $('#again').addEventListener('click', () => { answer.hidden = true; form.hidden = false; inn.focus(); });

  /* a month picked in the light picture becomes the suggestion in the form */
  $$('.months input').forEach(r => r.addEventListener('change', () => {
    const m = +Object.keys(key).filter(k => key[k] === r.value).pop(); let d = `${year}-${String(m).padStart(2, '0')}-12`;
    if (!inn.dataset.own && d > today) { inn.value = d; out.min = iso(new Date(+at(d) + 2 * DAY)); out.value = iso(new Date(+at(d) + 3 * DAY)); }
  }));
  [inn, out].forEach(i => i.addEventListener('input', () => { inn.dataset.own = 1; }));
})();
