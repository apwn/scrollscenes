const $ = <T extends Element>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
const $$ = <T extends Element>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
/** Must match the sticky-stage media query in style.css. */
const sticky = matchMedia('(min-width: 1100px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)');

/* ---------- Sections below the first screen render as they come near (see .is-early in style.css) ---------- */

// A #link needs the exact height of everything above its target, so render it all before the jump.
addEventListener('click', (e) => {
  if ((e.target as Element).closest('a[href^="#"]')) root.classList.remove('is-early');
}, { capture: true });

/* ---------- Scroll-painted panels ---------- */

interface Panel {
  el: HTMLElement;
  paint: HTMLElement;
  range: HTMLInputElement;
  value: number;
  /** Scroll position where the visitor scrubbed by hand, or null while the scroll drives the paint. */
  heldAt: number | null;
  /** Within about one screen of the viewport. Only these panels are measured and painted. */
  near: boolean;
  /** Just came near: jump to the right value instead of easing there. */
  fresh: boolean;
}

/** Panel VI, The Spark. */
const vault = $<HTMLElement>('#panel-6');

const panels: Panel[] = $$<HTMLElement>('.panel').map((el) => ({
  el,
  paint: $<HTMLElement>('.paint', el),
  range: $<HTMLInputElement>('input[type=range]', el),
  // Matches the starting state in style.css, so loading the script changes nothing on screen.
  value: 0,
  heldAt: null,
  near: false,
  fresh: false,
}));

function show(p: Panel, value: number) {
  if (value === p.value) return;
  p.value = value;
  p.el.style.setProperty('--paint', value.toFixed(4));
  p.el.dataset.stage = value < 0.5 ? 'sketch' : 'fresco';
  p.el.classList.toggle('is-lit', value >= 0.85);
  p.range.value = String(Math.round(value * 100));
}

/** Where the scroll position says the paint should be, 0 to 1. */
function target(p: Panel, vh: number): number {
  if (reduced.matches) return 1;
  if (sticky.matches) {
    const r = p.el.getBoundingClientRect();
    // The Spark finishes before the middle of its hold, so it is complete when centered.
    const start = vh * (p.el === vault ? 0.6 : 0.4);
    const end = -(r.height - vh) * (p.el === vault ? 0.35 : 0.8);
    return clamp01((start - r.top) / (start - end));
  }
  const { top, height } = p.paint.getBoundingClientRect();
  const start = vh * (p.el === vault ? 0.9 : 0.8);
  const end = p.el === vault ? (vh - height) / 2 + vh * 0.06 : vh * 0.2;
  return clamp01((start - top) / (start - end));
}

const scrollLine = $<HTMLElement>('.scrollline span');
const nave = $<HTMLElement>('.nave');
const spineLinks = $$<HTMLAnchorElement>('.spine a');
const spineFill = $<HTMLElement>('.spine__fill');
let running = false;
let lastFrame = 0;

function frame(now: number) {
  // Time-based easing settles equally fast at any frame rate.
  const ease = 1 - Math.exp(-(now - lastFrame) / 85);
  lastFrame = now;
  const vh = innerHeight;
  const max = root.scrollHeight - vh;
  const progress = max > 0 ? clamp01(scrollY / max) : 0;

  // Read every position first, then write, so the browser lays the page out once per frame.
  const goals = panels.map((p) => (p.near ? target(p, vh) : p.value));
  const n = nave.getBoundingClientRect();
  const vaultHeight = vault.offsetHeight;
  const current = panels.reduce((at, p, i) => (p.el.getBoundingClientRect().top < vh * 0.5 ? i : at), 0);

  scrollLine.style.transform = `scaleX(${progress})`;
  spineFill.style.transform = `scaleY(${clamp01((vh * 0.5 - n.top) / (n.height + vaultHeight * 0.3))})`;
  spineLinks.forEach((a, i) => i === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));

  let settled = true;
  panels.forEach((p, i) => {
    if (p.heldAt !== null) {
      if (Math.abs(scrollY - p.heldAt) < 160) return;
      p.heldAt = null;
    }
    const goal = goals[i];
    const gap = goal - p.value;
    if (gap === 0) return void (p.fresh = false);
    // Ease toward the scroll position so wheel steps read as one brush stroke.
    const next = p.fresh || reduced.matches || Math.abs(gap) < 0.002 ? goal : p.value + gap * ease;
    p.fresh = false;
    show(p, next);
    if (next !== goal) settled = false;
  });

  running = !settled;
  if (running) requestAnimationFrame(frame);
}
function wake() {
  if (running) return;
  running = true;
  lastFrame = performance.now() - 16;
  requestAnimationFrame(frame);
}
addEventListener('scroll', wake, { passive: true });
addEventListener('resize', wake);
sticky.addEventListener('change', wake);

// The brush starts late. Until a panel is about one screen away, its images stay unloaded
// (see .is-near in style.css) and nothing measures it.
if (reduced.matches) for (const p of panels) show(p, 1);
const approach = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const p = panels.find((panel) => panel.el === e.target)!;
    p.near = p.fresh = e.isIntersecting;
    if (p.near) {
      p.el.classList.add('is-near');
      if (p.el.id === 'panel-2') auditPigments();
    } else {
      p.heldAt = null;
      show(p, reduced.matches || e.boundingClientRect.top < 0 ? 1 : 0);
    }
  }
  wake();
}, { rootMargin: '100% 0px' });
const observe = () => panels.forEach((p) => { approach.unobserve(p.el); approach.observe(p.el); });
reduced.addEventListener('change', observe);
observe();

for (const p of panels) {
  const hold = (value: number) => {
    p.heldAt = scrollY;
    show(p, clamp01(value));
  };
  p.range.addEventListener('input', () => hold(p.range.valueAsNumber / 100));

  // The painting itself is also a handle. touch-action: pan-y keeps vertical scrolling native.
  const drag = (e: PointerEvent) => {
    const r = p.paint.getBoundingClientRect();
    hold((e.clientX - r.left) / r.width);
  };
  p.paint.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    p.paint.setPointerCapture(e.pointerId);
    if (e.pointerType === 'mouse') drag(e);
  });
  p.paint.addEventListener('pointermove', (e) => {
    if (p.paint.hasPointerCapture(e.pointerId)) drag(e);
  });
}

/* ---------- Hero booth: the agent paints the page once, then the tool calls scrub it ---------- */

const booth = $<HTMLElement>('.booth');
const BUILT = 5;
let boothTimer = 0;
const setStep = (n: number) => (booth.dataset.step = String(n));
function build() {
  removeEventListener('load', build);
  clearTimeout(boothTimer);
  if (reduced.matches) return void setStep(BUILT);
  setStep(0);
  const next = (n: number) => {
    setStep(n);
    // The scene itself (step 4) gets the longest stroke. The whole build takes about 2.5 seconds.
    if (n < BUILT) boothTimer = window.setTimeout(next, n === BUILT - 1 ? 750 : 440, n + 1);
  };
  boothTimer = window.setTimeout(next, 350, 1);
}
const seen = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  seen.disconnect();
  if (booth.dataset.step !== '0') return;
  // The painting has to arrive before it can be painted.
  if (document.readyState === 'complete') build();
  else addEventListener('load', build, { once: true });
}, { threshold: 0.1 });
seen.observe(booth);
for (const chip of $$<HTMLButtonElement>('.chip', booth)) {
  chip.addEventListener('click', () => {
    seen.disconnect();
    removeEventListener('load', build);
    clearTimeout(boothTimer);
    setStep(Number(chip.dataset.step));
  });
}
$<HTMLButtonElement>('.chat__replay').addEventListener('click', build);

/* ---------- Pigment audit: read the real tokens off this page ---------- */

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
let audited = false;
/** Runs when Panel II comes near, so reading styles never delays the first paint. */
function auditPigments() {
  if (audited) return;
  audited = true;
  const tokens = getComputedStyle(root);
  const token = (name: string) => tokens.getPropertyValue(name).trim();
  const ground = luminance(token('--plaster'));
  for (const li of $$<HTMLElement>('.pigments li')) {
    const hex = token(li.dataset.token!);
    if (!/^#[0-9a-f]{6}$/i.test(hex)) continue;
    $('code', li).textContent = hex.toUpperCase();
    const l = luminance(hex);
    const ratio = (Math.max(l, ground) + 0.05) / (Math.min(l, ground) + 0.05);
    if (ratio >= 4.5) $('span', li).textContent = `${ratio.toFixed(1)}:1`;
  }
}

/* ---------- Before/after slider ---------- */

const compare = $<HTMLElement>('#compare');
const stage = $<HTMLElement>('.compare__stage');
const knob = $<HTMLButtonElement>('.compare__knob');
const beforeLayer = $<HTMLElement>('.compare__before');
const afterLayer = $<HTMLElement>('.compare__after');
const chips = $$<HTMLButtonElement>('.chipset button');
const compareNote = $<HTMLElement>('#cmpnote');
const plain = beforeLayer.firstElementChild!;
const brandNote = compareNote.innerHTML;
/** Finished layers by tab, so a second visit swaps at once. */
const layers = new Map<HTMLButtonElement, { before: Element; after: Element; note: string }>([
  [chips[0], { before: plain, after: afterLayer.firstElementChild!, note: brandNote }],
]);

let cut = 100;
function setCut(value: number) {
  cut = Math.min(100, Math.max(0, value));
  const n = Math.round(cut);
  stage.style.setProperty('--cut', cut.toFixed(2));
  knob.setAttribute('aria-valuenow', String(n));
  knob.setAttribute('aria-valuetext', `${n}% before, ${100 - n}% after`);
}

/** Where this pair reads best: set per pair and screen size in style.css. */
const restingCut = () => Number(getComputedStyle(stage).getPropertyValue('--rest'));

// The wash paints from the plain page to the resting position: once when the slider first scrolls
// into view, and once per picked tab. Any drag or key press takes over at once.
let played = false;
let wash = 0;
const stopWash = () => {
  played = true;
  cancelAnimationFrame(wash);
};
function playWash(hold: number) {
  stopWash();
  const to = restingCut();
  if (reduced.matches) return setCut(to);
  setCut(100);
  let start = 0;
  const tick = (now: number) => {
    start ||= now;
    const t = clamp01((now - start - hold) / 1500);
    if (t) setCut(100 - (100 - to) * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2));
    if (t < 1) wash = requestAnimationFrame(tick);
  };
  wash = requestAnimationFrame(tick);
}
if (reduced.matches) setCut(restingCut());

function buildLayers(chip: HTMLButtonElement) {
  if (chip.dataset.panel) {
    // The same finished mini-site as in the panel above, so its painting is usually loaded already.
    const paint = $<HTMLElement>('.paint', $(`#${chip.dataset.panel}`));
    const after = document.createElement('div');
    after.className = paint.className;
    after.append($('.paint__color', paint).cloneNode(true), $('.site', paint).cloneNode(true));
    return { before: plain, after, note: brandNote };
  }
  const pair = $<HTMLElement>(`#pair-${chip.dataset.pair}`);
  const [before, after] = $$('picture', pair);
  return { before, after, note: $('figcaption', pair).innerHTML };
}

for (const chip of chips) {
  chip.addEventListener('click', () => {
    for (const c of chips) c.setAttribute('aria-pressed', String(c === chip));
    if (!layers.has(chip)) layers.set(chip, buildLayers(chip));
    const { before, after, note } = layers.get(chip)!;
    beforeLayer.replaceChildren(before);
    afterLayer.replaceChildren(after);
    compareNote.innerHTML = note;
    const name = chip.dataset.after ?? $<HTMLElement>(`#pair-${chip.dataset.pair}`).dataset.after;
    $('#after').textContent = `After · ${name}`;
    stage.dataset.pair = chip.dataset.pair ?? chip.dataset.after;
    playWash(500);
  });
}

// touch-action: pan-y in style.css keeps vertical swipes for scrolling. A finger moves the divider
// from where it stands, and only once the swipe is clearly sideways, so scrolling past never nudges it.
let grab: { x: number; y: number; cut: number; sideways: boolean } | null = null;
stage.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  stopWash();
  stage.setPointerCapture(e.pointerId);
  const mouse = e.pointerType === 'mouse';
  if (mouse && !knob.contains(e.target as Node)) {
    const r = stage.getBoundingClientRect();
    setCut(((e.clientX - r.left) / r.width) * 100);
  }
  grab = { x: e.clientX, y: e.clientY, cut, sideways: mouse };
});
stage.addEventListener('pointermove', (e) => {
  if (!grab || !stage.hasPointerCapture(e.pointerId)) return;
  const dx = e.clientX - grab.x;
  if (!grab.sideways) {
    if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - grab.y)) return;
    grab.sideways = true;
  }
  setCut(grab.cut + (dx / stage.clientWidth) * 100);
});
for (const end of ['pointerup', 'pointercancel']) stage.addEventListener(end, () => (grab = null));
knob.addEventListener('keydown', (e) => {
  const step = e.shiftKey ? 10 : 2;
  const to: Record<string, number> = {
    ArrowLeft: cut - step, ArrowDown: cut - step, ArrowRight: cut + step, ArrowUp: cut + step,
    PageDown: cut - 10, PageUp: cut + 10, Home: 0, End: 100,
  };
  if (!(e.key in to)) return;
  e.preventDefault();
  stopWash();
  setCut(to[e.key]);
});

new IntersectionObserver((entries, watcher) => {
  if (!entries.some((e) => e.isIntersecting)) return;
  compare.classList.add('is-near');
  watcher.disconnect();
}, { rootMargin: '100% 0px' }).observe(compare);

// Starts when the top of the frame has passed the middle of the screen.
new IntersectionObserver((entries, watcher) => {
  if (!entries.some((e) => e.isIntersecting)) return;
  watcher.disconnect();
  if (!played) playWash(500);
}, { rootMargin: '0px 0px -50% 0px' }).observe(stage);

/* ---------- Immersion dial ---------- */

const dial = $<HTMLElement>('#dial');
const dialRange = $<HTMLInputElement>('.dial__range');
const dialTabs = $$<HTMLButtonElement>('.dial__tabs button');
function setLevel(level: number) {
  dial.dataset.level = String(level);
  dialRange.value = String(level);
  for (const b of dialTabs) {
    const on = Number(b.dataset.set) === level;
    b.setAttribute('aria-pressed', String(on));
    if (on) dialRange.setAttribute('aria-valuetext', b.textContent!.trim());
  }
}
dialRange.addEventListener('input', () => setLevel(dialRange.valueAsNumber));
dialTabs.forEach((b) => b.addEventListener('click', () => setLevel(Number(b.dataset.set))));

/* ---------- Style cards ---------- */

for (const b of $$<HTMLButtonElement>('button.card__media')) {
  b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));
}

/* ---------- X-follow unlock gate ---------- */

const STORAGE_KEY = 'scrollscenes:unlocked';
const gate = $<HTMLElement>('#unlock');
const status = $<HTMLElement>('#status');
const confirmButton = $<HTMLButtonElement>('#confirm');

/**
 * Honor system: the page takes the visitor's word for it.
 * A real check would belong on a server. Never put X API keys or OAuth secrets in this file.
 */
async function verifyFollow(): Promise<boolean> {
  return true;
}

// Storage throws when the browser blocks site data. The unlock then lasts for this visit only.
function wasUnlocked(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}
function rememberUnlock() {
  try {
    localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    /* see above */
  }
}

const open = () => gate.classList.add('is-open');
if (wasUnlocked()) open();

confirmButton.addEventListener('click', async () => {
  confirmButton.disabled = true;
  if (!(await verifyFollow())) {
    confirmButton.disabled = false;
    status.textContent = 'We could not see your follow yet. Try again in a moment.';
    return;
  }
  rememberUnlock();
  const reveal = () => {
    open();
    $<HTMLElement>('.gate__title').focus({ preventScroll: true });
  };
  if (reduced.matches) return reveal();
  // The wash covers the frame at the halfway point, which is when the content swaps.
  gate.classList.add('is-washing');
  setTimeout(reveal, 900);
  setTimeout(() => gate.classList.remove('is-washing'), 1800);
});

/* ---------- Install tabs in the unlocked gate ---------- */

const agentTabs = $$<HTMLButtonElement>('.agents__tabs button');
function pickAgent(tab: HTMLButtonElement) {
  for (const t of agentTabs) {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    $<HTMLElement>(`#agent-${t.dataset.agent}`).hidden = !on;
  }
}
$('.agents__tabs').setAttribute('role', 'tablist');
agentTabs.forEach((tab, i) => {
  const panel = $<HTMLElement>(`#agent-${tab.dataset.agent}`);
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  tab.addEventListener('click', () => pickAgent(tab));
  tab.addEventListener('keydown', (e) => {
    const last = agentTabs.length - 1;
    const to: Record<string, number> = { ArrowLeft: i ? i - 1 : last, ArrowRight: i < last ? i + 1 : 0, Home: 0, End: last };
    if (!(e.key in to)) return;
    e.preventDefault();
    pickAgent(agentTabs[to[e.key]]);
    agentTabs[to[e.key]].focus();
  });
});
pickAgent(agentTabs[0]);

for (const button of $$<HTMLButtonElement>('[data-copy]')) {
  let timer = 0;
  button.addEventListener('click', async () => {
    const code = button.previousElementSibling!;
    try {
      await navigator.clipboard.writeText(code.textContent!);
      button.textContent = 'Copied';
      status.textContent = `Copied ${button.dataset.copy}.`;
    } catch {
      getSelection()?.selectAllChildren(code);
      button.textContent = 'Selected';
      status.textContent = 'Your browser blocked copying. The text is selected, so press Ctrl or Cmd + C.';
    }
    clearTimeout(timer);
    timer = window.setTimeout(() => (button.textContent = 'Copy'), 2000);
  });
}

export {};
