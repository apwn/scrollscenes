/* The brush. One value per scene, 0 = drawing, 1 = finished. The color starts inside the stone and
   its outline is scaled up until the scene is covered. Without this file every scene is finished. */
(function () {
  var STONES = {"1":[[875,362.5],[897.5,370],[930,392.5],[942.5,422.5],[945,442.5],[972.5,467.5],[981,492.5],[975,530],[974,560],[957.5,600],[945,630],[915,650],[880,665],[845,657.5],[800,666],[775,655],[745,637.5],[727.5,617.5],[717.5,585],[707.5,552.5],[715,525],[727.5,490],[745,450],[760,417.5],[797.5,401],[825,387.5]],"2":[[423.2,376.3],[436.8,383.7],[446.6,396.1],[450.5,413.2],[442.6,431.6],[426.8,438.2],[409.7,444.2],[400,440],[397.4,428.9],[401.1,418.4],[390.5,403.9],[403.2,394.7],[403.9,382.9]],"3":[[571.2,336.2],[586.2,335],[623.8,351.2],[628,365],[612.5,385.5],[596.2,383.8],[573.8,377.5],[558.8,367.5],[555,353.8]],"4":[[835.6,262.6],[879.7,272.9],[885.6,289.1],[854.7,315.6],[835.6,324.4],[787.1,311.2],[783.5,302.4],[785.6,292.9]]}, CROP = { x: 570, w: 600 };
  var root = document.documentElement, live = root.classList.contains('live');
  var stacked = matchMedia('(max-width: 899px), (max-height: 599px)');
  var NS = 'http://www.w3.org/2000/svg';
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ROUGH = [[30, 4], [66, 0], [96, 24], [100, 70], [74, 97], [34, 100], [4, 78], [8, 34]];
  var CUT = [[22, 0], [78, 0], [100, 17], [100, 83], [78, 100], [22, 100], [0, 83], [0, 17]];
  var mark = document.querySelector('.mark');

  var scenes = [].map.call(document.querySelectorAll('.scene'), function (el) {
    var n = +el.dataset.scene, art = el.querySelector('.art');
    var s = { n: n, el: el, stage: el.querySelector('.stage'), art: art, color: art.querySelector('.color'),
      room: el.querySelector('.room'), range: el.querySelector('input[type=range]'), svgs: [], now: live ? 0 : 1, manual: null };
    s.host = n === 4 ? s.stage : art;
    /* Scene 4 draws the lines twice: on the room behind the picture, and on the picture below its words */
    (n === 4 ? [s.stage, el.querySelector('.panel')] : [art]).forEach(function (box, i) {
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'wash'); svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = '<g>' + (n === 4 ? '<path class="step"/><polygon class="step"/><polygon class="step"/>' : '') + '<polygon class="edge"/></g>';
      if (n === 4 && !i) box.insertBefore(svg, el.querySelector('.panel')); else box.appendChild(svg);
      s.svgs.push({ el: svg, box: box });
    });
    return s;
  });

  /* Distance from the center to the outline along (dx, dy), in units of that vector */
  function reach(pts, dx, dy) {
    var best = 0;
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length], ex = b[0] - a[0], ey = b[1] - a[1], d = dx * ey - dy * ex;
      if (!d) continue;
      var t = (a[0] * ey - a[1] * ex) / d, u = (a[0] * dy - a[1] * dx) / d;
      if (t > 0 && u >= 0 && u <= 1 && t > best) best = t;
    }
    return best || 1e-6;
  }
  function str(pts, k, x, y) { return pts.map(function (p) { return (x + p[0] * k).toFixed(1) + 'px ' + (y + p[1] * k).toFixed(1) + 'px'; }).join(','); }

  function layout() {
    var y = scrollY;
    scenes.forEach(function (s) {
      var crop = s.n === 4 && stacked.matches, a = s.art.getBoundingClientRect(), h = s.host.getBoundingClientRect();
      var z = a.width / (crop ? CROP.w : 1200), src = STONES[s.n], xs = src.map(function (p) { return p[0]; }), ys = src.map(function (p) { return p[1]; });
      var cx = (Math.min.apply(0, xs) + Math.max.apply(0, xs)) / 2, cy = (Math.min.apply(0, ys) + Math.max.apply(0, ys)) / 2;
      s.pts = src.map(function (p) { return [(p[0] - cx) * z, (p[1] - cy) * z]; });
      s.c = [(cx - (crop ? CROP.x : 0)) * z, cy * z];
      s.h = [s.c[0] + a.left - h.left, s.c[1] + a.top - h.top];
      s.kmax = 1.12 * Math.max.apply(0, [[0, 0], [h.width, 0], [0, h.height], [h.width, h.height]].map(function (q) { return 1 / reach(s.pts, q[0] - s.h[0], q[1] - s.h[1]); }));
      var sec = s.el.getBoundingClientRect();
      s.top = sec.top + y; s.height = sec.height; s.artTop = a.top + y; s.stageH = s.stage.offsetHeight;
      var at = function (k) { return s.pts.map(function (p) { return (p[0] * k).toFixed(2) + ',' + (p[1] * k).toFixed(2); }); };
      s.svgs.forEach(function (v) {
        var o = v.box.getBoundingClientRect();
        v.c = [s.c[0] + a.left - o.left, s.c[1] + a.top - o.top];
        v.el.querySelector('.edge').setAttribute('points', at(1).join(' '));
        if (s.n !== 4) return;
        var q = v.el.querySelectorAll('polygon.step'), i1 = at(.46), i0 = at(1);
        q[0].setAttribute('points', at(.74).join(' ')); q[1].setAttribute('points', i1.join(' '));
        v.el.querySelector('path').setAttribute('d', i0.map(function (p, i) { return 'M' + p + 'L' + i1[i]; }).join(''));
      });
    });
  }

  function target(s, y, vh) {
    if (s.manual !== null) return s.manual;
    if (!live) return 1;
    if (stacked.matches) { var start = Math.min(.74 * vh, s.artTop), end = Math.min((s.n === 4 ? .36 : .24) * vh, start - 120); return clamp((start - (s.artTop - y)) / (start - end)); }
    var lead = s.n === 1 ? 0 : .2 * vh, run = (s.height - s.stageH) * .62;
    return clamp((y - (s.top - 72) + lead) / (run + lead));
  }

  function draw(s) {
    var p = s.now, k = Math.pow(s.kmax, p), done = p > .996;
    s.color.style.clipPath = done ? 'none' : 'polygon(' + str(s.pts, k, s.c[0], s.c[1]) + ')';
    if (s.room) s.room.style.clipPath = done ? 'none' : 'polygon(' + str(s.pts, k, s.h[0], s.h[1]) + ')';
    s.svgs.forEach(function (v) {
      v.el.firstChild.setAttribute('transform', 'translate(' + v.c[0].toFixed(1) + ' ' + v.c[1].toFixed(1) + ') scale(' + k.toFixed(3) + ')');
      v.el.style.opacity = clamp(p / .06) * clamp((1 - p) / (s.n === 4 ? .1 : .45));
    });
    s.el.style.setProperty('--paint', p.toFixed(3));
    var v = Math.round(p * 100);
    if (document.activeElement !== s.range || s.manual === null) s.range.value = v;
    s.range.setAttribute('aria-valuetext', v + '% painted');
  }

  var lastY = scrollY, raf = 0, first = true;
  function frame() {
    raf = 0;
    var y = scrollY, vh = innerHeight, moving = false;
    if (Math.abs(y - lastY) > 16) { scenes.forEach(function (s) { s.manual = null; }); lastY = y; }
    scenes.forEach(function (s) {
      var t = target(s, y, vh), d = t - s.now;
      if (first || !live || Math.abs(d) < .002) { if (first || s.now !== t) { s.now = t; draw(s); } }
      else { s.now += d * .2; draw(s); moving = true; }
    });
    first = false;
    /* Header, dock and the small stone follow the page. With reduced motion the bars keep one ground. */
    var bar = 74, c = scenes[3], end = document.getElementById('viewing').getBoundingClientRect(), cr = c.el.getBoundingClientRect();
    root.classList.toggle('on-velvet', live && (end.top < bar || (cr.top < bar && cr.bottom > bar && c.now > .8)));
    var dk = vh - 36;
    root.classList.toggle('dock-velvet', live && (end.top < dk || (cr.top < dk && cr.bottom > dk && c.now > .8)));
    var sub = document.querySelector('#form .btn').getBoundingClientRect();
    root.classList.toggle('form-seen', sub.height > 0 && sub.top < vh - 20 && sub.bottom > 0 || root.classList.contains('sent') && end.top < vh / 2);
    root.classList.toggle('cta-seen', live && [].some.call(document.querySelectorAll('.copy .btn'), function (b) { var r = b.getBoundingClientRect(); return r.height > 0 && r.top < vh - 20 && r.bottom > 72; }));
    var t = live ? clamp(y / (c.top + c.height * .5)) : 1;
    mark.style.clipPath = 'polygon(' + CUT.map(function (p, i) { return p.map(function (v, j) { return (ROUGH[i][j] + (v - ROUGH[i][j]) * t).toFixed(1) + '%'; }).join(' '); }).join(',') + ')';
    if (moving) ask();
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  function relayout() { layout(); first = true; ask(); }

  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', relayout);
  addEventListener('load', relayout);
  if (document.fonts) document.fonts.ready.then(relayout);

  scenes.forEach(function (s) {
    var set = function (v) { s.manual = clamp(v); lastY = scrollY; ask(); };
    s.range.addEventListener('input', function () { set(s.range.value / 100); });
    /* Drag on the painting: the edge of the paint goes where the finger is */
    var from = null;
    s.art.addEventListener('pointerdown', function (e) { if (e.button === 0) from = e.clientX; });
    s.art.addEventListener('pointermove', function (e) {
      if (from === null) return;
      if (Math.abs(e.clientX - from) < 6 && s.manual === null) return;
      var r = s.art.getBoundingClientRect(), dx = e.clientX - r.left - s.c[0], dy = e.clientY - r.top - s.c[1];
      set(Math.log(Math.max(1, 1 / reach(s.pts, dx || .1, dy))) / Math.log(s.kmax));
      if (!s.art.hasPointerCapture(e.pointerId)) s.art.setPointerCapture(e.pointerId);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { s.art.addEventListener(t, function () { from = null; }); });
    s.art.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });
  layout(); frame();

  /* Viewing request */
  var form = document.getElementById('form'), done = document.getElementById('done'), btn = form.querySelector('.btn'), fail = form.querySelector('.fail');
  form.noValidate = true;
  var RULES = {
    name: function (v) { return v.trim() !== ''; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }
  };
  function check(k) {
    var f = form.elements[k], ok = RULES[k](f.value);
    document.getElementById('e-' + k).hidden = ok;
    if (ok) { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); }
    else { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', 'e-' + k); }
    return ok;
  }
  Object.keys(RULES).forEach(function (k) { form.elements[k].addEventListener('input', function () { if (this.getAttribute('aria-invalid')) check(k); }); });

  /* TODO: send the request to the house's own endpoint and reject on any error. Nothing is sent now.
     Open the page with ?fail to see the failed state. */
  function send() {
    return new Promise(function (ok, no) { setTimeout(/[?&]fail\b/.test(location.search) ? no : ok, 900); });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (btn.disabled) return;
    var bad = Object.keys(RULES).filter(function (k) { return !check(k); });
    if (bad.length) { form.elements[bad[0]].focus(); return; }
    var busy = function (on) { btn.disabled = on; btn.children[0].hidden = on; btn.children[1].hidden = !on; };
    fail.hidden = true; busy(true);
    send().then(function () {
      document.getElementById('who').textContent = ', ' + form.elements.name.value.trim();
      done.firstElementChild.hidden = false; root.classList.add('sent'); done.focus({ preventScroll: true });
      document.getElementById('viewing').scrollIntoView({ block: 'start' }); ask();
    }, function () { fail.hidden = false; }).then(function () { busy(false); if (!fail.hidden) btn.focus({ preventScroll: true }); });
  });
})();
