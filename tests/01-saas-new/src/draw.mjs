// Draws the desk phone, its cord and the pen as SVG strings. Used by build.mjs.
const f = n => +n.toFixed(1);
const rr = (x, y, w, h, r, a) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${a}/>`;

function coil([p0, p1, p2, p3], turns, r) {
  const b = t => [0, 1].map(i => (1 - t) ** 3 * p0[i] + 3 * (1 - t) ** 2 * t * p1[i] + 3 * (1 - t) * t * t * p2[i] + t ** 3 * p3[i]);
  const n = turns * 14, pts = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n, [x, y] = b(t), [x2, y2] = b(Math.min(1, t + .001)), [x1, y1] = b(Math.max(0, t - .001));
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, tx = (x2 - x1) / L, ty = (y2 - y1) / L;
    const ease = Math.min(1, k / 10, (n - k) / 10), a = t * turns * 2 * Math.PI;
    const u = Math.cos(a) * r * .8 * ease, v = Math.sin(a) * r * ease;
    pts.push([x + tx * u - ty * v, y + ty * u + tx * v]);
  }
  return 'M' + pts.map(p => p.map(f).join(' ')).join('L');
}

const LINES = ['checkout', 'payments', 'database', 'deploys', 'api', 'sign-in', 'search', 'mail'];

export function phone() {
  let s = '';
  // cast shadow, light from top left
  s += `<path d="M64 60h440a40 40 0 0 1 40 40v482a40 40 0 0 1-40 40H104a40 40 0 0 1-40-40z" fill="var(--shade)"/>`;
  // body
  s += rr(48, 26, 480, 572, 38, 'fill="#0C1511"') + rr(48, 22, 480, 566, 38, 'fill="#22352C"') + rr(56, 30, 464, 548, 31, 'fill="#1A2A22"');
  s += `<path d="M58 70V66a34 34 0 0 1 34-34h396" fill="none" stroke="#4B6658" stroke-width="2.5" stroke-linecap="round"/>`;
  // cradle wells
  s += rr(76, 48, 132, 140, 30, 'fill="#0C1511"') + rr(76, 436, 132, 130, 30, 'fill="#0C1511"');
  // display
  s += rr(236, 54, 262, 76, 7, 'fill="#0C1511"') + rr(242, 60, 250, 64, 4, 'fill="#CBD8CB"') + `<path d="M242 64a4 4 0 0 1 4-4h242a4 4 0 0 1 4 4v5H242z" fill="#9DB0A1"/>`;
  s += `<g font-family="Recursive Log,monospace" fill="#14211B"><g opacity="var(--busy)"><text x="256" y="102" font-size="27">40 calls</text><text x="478" y="102" font-size="17" text-anchor="end">3:07</text></g><g opacity="var(--quiet)"><text x="256" y="102" font-size="27">No calls</text><text x="478" y="102" font-size="17" text-anchor="end">9:00</text></g></g>`;
  // line keys, named after services
  LINES.forEach((l, i) => {
    const x = 236 + (i % 2) * 134, y = 150 + (i >> 1) * 46, on = i < 6 ? 'var(--lamp)' : '#1C4636';
    s += rr(x, y + 3, 128, 36, 6, 'fill="#0C1511"') + rr(x, y, 128, 35, 6, 'fill="#E3EAE0"') + rr(x + 8, y + 9, 10, 17, 2.5, `fill="${on}" stroke="#14211B" stroke-width="1.5"`);
    s += `<text x="${x + 27}" y="${y + 23}" font-family="Recursive Log,monospace" font-size="15.5" fill="#14211B">${l}</text>`;
  });
  // keypad
  '123456789*0#'.split('').forEach((k, i) => {
    const x = 236 + (i % 3) * 90, y = 350 + Math.floor(i / 3) * 55;
    s += rr(x, y + 4, 82, 43, 8, 'fill="#0C1511"') + rr(x, y, 82, 42, 8, 'fill="#3F5047"') + `<path d="M${x + 8} ${y + 1.5}h66" stroke="#6E8577" stroke-width="1.5" stroke-linecap="round"/>`;
    s += `<text x="${x + 41}" y="${y + (k === '*' ? 34 : 29)}" text-anchor="middle" font-family="Archivo,Arial" font-weight="650" font-size="22" fill="#E3EAE0">${k}</text>`;
  });
  // cord, from the bottom of the handset round to the body
  const c = coil([[142, 596], [120, 720], [330, 742], [470, 668]], 23, 13);
  s += `<path d="${c}" fill="none" stroke="var(--shade)" stroke-width="7" transform="translate(9 11)"/><path d="${c}" fill="none" stroke="#14211B" stroke-width="7" stroke-linejoin="round"/><path d="${c}" fill="none" stroke="#4B6658" stroke-width="1.6" stroke-linejoin="round" transform="translate(-1.2 -1.4)"/><path d="M470 668q34-20 30-82" fill="none" stroke="#14211B" stroke-width="7"/>`;
  // handset
  const hs = 'M86 62a42 42 0 0 1 42-42h28a42 42 0 0 1 42 42v78c0 26-17 36-17 62v210c0 26 17 36 17 62v78a42 42 0 0 1-42 42h-28a42 42 0 0 1-42-42v-78c0-26 17-36 17-62V202c0-26-17-36-17-62z';
  s += `<g class="handset"><path d="${hs}" fill="#060C09" opacity=".55" transform="translate(9 10)"/><path d="${hs}" fill="#2C4338"/><path d="M95 66a34 34 0 0 1 34-36h16M112 206v196M95 478v70" fill="none" stroke="#6E8577" stroke-width="3" stroke-linecap="round"/><path d="M189 66v72c0 26-17 38-17 64v210c0 26 17 38 17 64v70" fill="none" stroke="#1A2A22" stroke-width="5" stroke-linecap="round"/>`;
  s += rr(112, 268, 60, 74, 4, 'fill="#E3EAE0"') + `<text x="142" y="298" text-anchor="middle" font-family="Archivo,Arial" font-weight="700" font-size="14" fill="#14211B">Night</text><text x="142" y="318" text-anchor="middle" font-family="Archivo,Arial" font-weight="700" font-size="14" fill="#14211B">line</text></g>`;
  return `<symbol id="phone" viewBox="0 0 580 740">${s}</symbol>`;
}

export function pen() {
  return `<symbol id="pen" viewBox="0 0 420 60"><path d="M22 36 70 24h316q14 0 14 12t-14 12H70z" fill="var(--shade)" transform="translate(6 12)"/>
<path d="M4 25l12-2.500v5z" fill="#14211B"/><path d="M14 21 62 9v32L14 29z" fill="#E3EAE0"/><path d="M14 21 62 9v8L14 24z" fill="#fff"/><path d="M62 8h54v34H62z" fill="#14211B"/><path d="M70 8v34M78 8v34M86 8v34M94 8v34M102 8v34" stroke="#4B6658" stroke-width="2"/>
<path d="M116 8h232v34H116z" fill="#2B36C2"/><path d="M116 13h232" stroke="#8A92EE" stroke-width="3"/><path d="M116 38h232" stroke="#1B2388" stroke-width="7"/><path d="M348 10h22v30h-22z" fill="#E3EAE0"/><path d="M370 14h30q8 0 8 11t-8 11h-30z" fill="#14211B"/>
<path d="M356 21H238q-6 0-6 4t6 4h118z" fill="#E3EAE0"/><path d="M238 27.500h118" stroke="#9DB0A1" stroke-width="2.500"/></symbol>`;
}
