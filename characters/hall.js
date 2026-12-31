// The hall: one canvas, one row of turntables. Page scrolling stays native; drawing stops when the hall is off screen.
// To add a figure: pack its model as <model>.js in this folder and add a row here.
const ITEMS = [
  { model: 'frostmaw', name: 'Glacier Maw', line: 'The first boss you meet', say: 'Tusks first, questions later. Stop it and the road out of the valley opens.', facts: { Home: 'Frozen Valley', Attack: 'Snowballs down the side lanes', Tip: 'Cover the sides, not only the middle' } },
  { model: 'shardlord', name: 'Shardlord', line: 'The light in the Ice Caves', say: 'You see the crystals before you see the rest of it.', facts: { Home: 'Ice Caves', Defense: 'Crystal armor that stops some hits', Tip: 'Steam power breaks through' } },
  { model: 'cragjaw', name: 'Cragjaw', line: 'The stone giant on the peak', say: 'A walking rockfall with snow on its shoulders and fists the size of a boiler.', facts: { Home: 'Glacier Peak', Attack: 'A stomp that shakes out your coal', Tip: 'Two Boilers keep the steam going' } },
];
(async () => {
  const $ = s => document.querySelector(s), hall = $('.hall'), canvas = $('canvas'), card = $('.card'), knob = $('.knob'), track = $('.track'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const GAP = 2.7, el = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props);
  const items = ITEMS.map((it, i) => {
    const longest = Math.max(...it.name.split(' ').map(w => w.length)), big = el('b', it.name); big.style.setProperty('--size', `min(${(118 / it.name.length).toFixed(1)}vw, 30vh)`); big.style.setProperty('--tall', `${(122 / longest).toFixed(1)}vw`); $('.names').append(big);
    const pick = el('button', it.name, { type: 'button', onclick: () => go(i) }); $('.picks').append(pick); return { ...it, big, pick, spin: 0, push: 0 };
  });
  let bring = () => {}, sel = 0, open = false, cam = 0, zoom = 0, seen = true, id = 0, before = 0, wide = 1, drag = null, stage = null, table, shadow;

  function go(i, show = open) {
    sel = (i + items.length) % items.length; open = show; const it = items[sel];
    items.forEach((o, n) => { o.big.className = n === sel ? 'on' : n < sel ? 'gone' : ''; o.pick.setAttribute('aria-pressed', n === sel); });
    $('.plate h1').textContent = it.name; $('.plate p').textContent = `${it.line}.`; $('.card h2').textContent = it.name; $('.say').textContent = it.say;
    $('dl').replaceChildren(...Object.entries(it.facts).map(([k, v]) => { const d = el('div', ''); d.append(el('dt', k), el('dd', v)); return d; }));
    hall.classList.toggle('open', open); card.inert = !open; knob.style.transform = `translate3d(${((sel + 0.5) / items.length * wide).toFixed(1)}px,0,0)`; bring(); wake();
  }
  const measure = () => { wide = track.clientWidth; const w = hall.clientWidth, h = hall.clientHeight; stage?.resize(w, h, w < 761 ? 1.75 : 1.5); hall.tall = w < 761 || w <= h; go(sel); }; // the only place sizes are read

  function frame(t) {
    id = 0; const dt = Math.min(0.05, (t - before) / 1000 || 0.016), quiet = calm.matches; before = t; if (!seen || !stage) return;
    const near = quiet ? 1 : 1 - Math.exp(-dt * 6); cam += (sel - cam) * near; zoom += ((open ? 1 : 0) - zoom) * near; if (Math.abs(sel - cam) < 0.0005) cam = sel;
    const tall = hall.tall, far = tall ? 5.6 + Math.max(0, 0.6 - stage.aspect) * 4 : 4.5, x = cam * GAP;
    stage.begin({ fov: 0.6, eye: [x, 1.15, far + zoom * (tall ? 1.3 : -0.6)], to: [x, tall ? 0.42 - zoom * 0.7 : 0.5, 0], shift: tall ? 0 : zoom * -0.3 });
    items.forEach((it, i) => {
      it.spin += it.push * dt; it.push *= Math.exp(-dt * 3); if (!quiet && !(drag && i === sel)) it.spin += dt * 0.28; if (Math.abs(i - cam) > 1.8) return;
      const at = [i * GAP, 0, 0], dim = 1 - Math.min(1, Math.abs(i - cam)) * 0.42, turn = it.spin;
      stage.draw(shadow, { at: [at[0], -0.004, 0], scale: 1.45 }); stage.draw(table, { at, turn, tint: [0.09, 0.065, 0.05], rim: [1, 0.68, 0.3], dim });
      if (it.mesh) stage.draw(it.mesh, { at, turn, lift: 0.1, rim: [1, 0.86, 0.66], glow: 1.1, light: 1.05, dim });
    });
    if (!quiet || drag || cam !== sel || Math.abs(zoom - (open ? 1 : 0)) > 0.001) wake();
  }
  const wake = () => { id ||= requestAnimationFrame(frame); };

  document.querySelectorAll('.step').forEach(b => { b.onclick = () => go(sel + +b.dataset.by); });
  $('.look').onclick = () => { go(sel, true); $('.shut').focus({ preventScroll: true }); }; const shut = () => { go(sel, false); $('.look').focus({ preventScroll: true }); }; $('.shut').onclick = shut;
  hall.addEventListener('keydown', e => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); go(sel + by); } else if (e.key === 'Escape' && open) shut(); else if (e.target === canvas && /Arrow(Up|Down)/.test(e.key)) { e.preventDefault(); items[sel].push = e.key === 'ArrowUp' ? 3 : -3; wake(); } });
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, from: e.clientX, moved: false }; canvas.setPointerCapture(e.pointerId); wake(); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; const by = e.clientX - drag.x; drag.x = e.clientX; if (Math.abs(e.clientX - drag.from) > 6) drag.moved = true; items[sel].spin += by * 0.011; items[sel].push = by * 0.25; wake(); });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('pointerup', e => { const d = drag; drag = null; if (!d || d.moved) return; const side = (e.clientX / innerWidth - 0.5) * 2, hit = Math.abs(side) < 0.4 || open ? sel : sel + Math.sign(side); if (hit === sel) go(sel, !open); else if (items[hit]) go(hit); });
  canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => location.reload());
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(hall); calm.addEventListener('change', wake);

  try { stage = window.Stage && Stage(canvas); } catch { stage = null; } if (stage) { table = stage.table(); shadow = stage.shadow(); } new ResizeObserver(measure).observe(hall); measure();
  const note = text => { $('.note')?.remove(); if (text) $('.names').after(el('p', text, { className: 'note' })); };
  if (!stage) return note('This browser cannot show the 3D figures. The cards still work.');
  // A boss loads only when asked for: the chosen one, and on wide screens the two beside it, which are in view.
  // One at a time, so loading never blocks the page for long.
  const fetchModel = name => new Promise((ok, no) => document.head.append(el('script', '', { src: `/characters/${name}.js`, onload: ok, onerror: no })));
  let queue = Promise.resolve();
  const load = it => { it.coming ||= queue = queue.then(async () => {
    try { await fetchModel(it.model); it.mesh = await stage.model(MODELS[it.model], { size: 1.5 }); delete MODELS[it.model]; if (items[sel].mesh) note(''); wake(); await new Promise(r => setTimeout(r, 30)); }
    catch { it.coming = null; note('Some figures did not load. The cards still work.'); }
    document.documentElement.dataset.ready = 1;
  }); };
  bring = () => { note(items[sel].mesh ? '' : 'Rolling them out…'); (hall.tall ? [0] : [0, 1, -1]).forEach(d => items[sel + d] && load(items[sel + d])); };
  bring();
})();
