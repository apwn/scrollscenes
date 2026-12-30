(() => {
  const CMD = 'curl -fsSL https://halyard.dev/install.sh | sh';
  const say = document.getElementById('say');

  // Copy buttons. Without this script they are links to the command, which selects in one click.
  document.querySelectorAll('a[data-copy]').forEach((a) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = a.className; b.innerHTML = a.innerHTML;
    a.replaceWith(b);
    let t;
    b.addEventListener('click', async () => {
      say.textContent = '';
      try {
        await navigator.clipboard.writeText(CMD);
        // TODO (owner): count the copy here, once there is analytics.
        b.classList.add('copied'); say.textContent = 'Install command copied.';
        clearTimeout(t); t = setTimeout(() => b.classList.remove('copied'), 2000);
      } catch {
        const box = b.closest('.install') || document.getElementById('install');
        const note = box.querySelector('.note');
        getSelection().selectAllChildren(box.querySelector('.cmd'));
        box.scrollIntoView({ block: 'center' });
        note.textContent = say.textContent = 'The command is selected. Press Ctrl+C or Cmd+C to copy.';
      }
    });
  });

  // The rig. `done` is the number of edits made; everything on the stage is drawn from it.
  const rig = document.querySelector('.rigging'), out = document.querySelector('.out');
  const flyer = rig.querySelector('.flyer'), text = rig.querySelector('[role=status]'), btn = rig.querySelector('.btn');
  const steps = [
    [4, text.textContent, 'Make the first edit', '3 settings would break a rollback'],
    [7, 'Stuck at line 7. Migration 0042 drops a column that v41 still reads.', 'Make the second edit', '2 settings would break a rollback'],
    [10, 'Stuck at line 10. The registry no longer has this worker image.', 'Make the last edit', '1 setting would break a rollback'],
    [13, 'Clear. v41 can come back, so v42 can ship.', 'Start again', '0 settings would break a rollback'],
  ];
  let done = 0;
  const draw = () => {
    const [at, status, label, sum] = steps[done];
    rig.classList.remove('aloft');
    flyer.style.setProperty('--at', at);
    text.textContent = status; btn.textContent = label;
    out.querySelector('.sum').textContent = sum;
    for (const set of [rig.querySelectorAll('.snag'), out.querySelectorAll('li')]) set.forEach((el, i) => el.classList.toggle('fixed', i < done));
    rig.querySelectorAll('.knot').forEach((el, i) => el.classList.toggle('free', i < done));
    rig.classList.toggle('clear', done === 3);
  };
  btn.hidden = false;
  btn.addEventListener('click', () => { done = (done + 1) % 4; draw(); });

  // One arrival move: the flag drops and jams at the first knot.
  if (matchMedia('(prefers-reduced-motion: no-preference)').matches && 'IntersectionObserver' in window) {
    rig.classList.add('aloft'); flyer.getBoundingClientRect();
    document.documentElement.classList.add('live');
    const io = new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting)) { io.disconnect(); rig.classList.remove('aloft'); }
    }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(rig.querySelectorAll('.snag')[1]);
  }
})();
