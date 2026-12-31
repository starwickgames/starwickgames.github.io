// The scroll story: five full-screen painted scenes melt into each other while the rivet rolls on.
// Nothing slides sideways, and all soft edges are baked into the pictures so slow graphics chips keep up.
(() => {
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  // Everything is measured in pixels of the 1536 x 1024 pictures.
  // crop: on wide screens, how much of the hidden height is cut from the top. tall: height on phones against the screen.
  // focus: the part phones centre on. rivet: where it rests; phone: the same on phones, where the left side is out of view.
  const PW = 1536, PH = 1024;
  const SCENES = {
    idea: { crop: 0.68, tall: 0.68, focus: 1060, rivet: [1250, 898] },
    cast: { crop: 0.78, tall: 0.66, focus: 1180, rivet: [1190, 938] },
    bug: { crop: 0.68, tall: 0.66, focus: 1090, rivet: [1180, 902] },
    play: { crop: 0.62, tall: 0.66, focus: 1110, rivet: [600, 872], phone: [1330, 800] },
    loop: { crop: 0.35, tall: 0.66, focus: 1130 },
  };
  // The road home on the last picture: across, down, size of the rivet.
  const ROAD = [[700, 752, 0.8], [850, 700, 0.7], [1000, 630, 0.6], [1110, 563, 0.5], [1190, 497, 0.42], [1232, 445, 0.36], [1212, 408, 0.32], [1142, 378, 0.28], [1135, 360, 0.25], [1180, 338, 0.2]];
  const PHONE_ROAD = [[875, 690, 1], ...ROAD.slice(2).map(([u, v, k]) => [u, v, k * 1.35])];
  const still = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement, story = $('.story'), stage = $('.stage'), rivet = $('.rivet'), ball = $('.ball'), hint = $('.hint');
  const words = all('.words'), jumps = all('.stops a'), arts = all('.art').map(el => ({ el, ...SCENES[el.dataset.name] })), LAST = arts.length - 1, HOME = 1.2;
  let W = 0, H = 0, wide = false, start = 0, span = 1, p = -1, drawn = -1, last = 0, shown = -1;
  const low = root.classList.contains('low');
  let ready = false; // the first scene is in, so others may load
  // Gives a scene its pictures, unpacked ahead of showing, or takes them away so the phone can free them.
  const hold = (el, near) => el.querySelectorAll('img').forEach(im => {
    if (!near) return im.removeAttribute('src');
    if (!im.getAttribute('src')) { im.src = `/site/scenes/${im.dataset.src}${window.SIZE}.webp`; im.decode().catch(() => {}); }
  });

  function resize() {
    W = stage.clientWidth; H = stage.clientHeight; wide = W > H; root.classList.toggle('wide', wide);
    start = story.getBoundingClientRect().top + scrollY; span = story.offsetHeight - H; drawn = -1;
    arts.forEach(a => {
      a.h = wide ? Math.max(H, (W * PH) / PW) : Math.max(H * a.tall, (W * PH) / PW); a.w = (a.h * PW) / PH; a.top = (H - a.h) * (wide ? a.crop : 1);
      a.left = wide ? W - a.w : clamp(W / 2 - (a.focus / PW) * a.w, W - a.w, 0);
      Object.assign(a.el.style, { width: `${a.w}px`, height: `${a.h}px`, left: `${a.left}px`, top: `${a.top}px` });
    });
  }
  const road = () => wide ? ROAD : PHONE_ROAD;
  const spot = (a, u, v) => [a.left + (u / PW) * a.w, a.top + (v / PH) * a.h];
  const onRoad = t => { const r = road(), k = clamp(t) * (r.length - 1), i = Math.min(r.length - 2, Math.floor(k)), at = r[i].map((v, j) => lerp(v, r[i + 1][j], k - i)); return [...spot(arts[LAST], at[0], at[1]), at[2]]; };
  const rest = k => k === LAST ? onRoad(0) : [...spot(arts[k], ...((!wide && arts[k].phone) || arts[k].rivet)), 1];

  function draw() {
    const s = Math.min(p, LAST), i = Math.min(LAST - 1, Math.floor(s)), e = smooth(s - i, 0.2, 0.8), here = Math.round(s), home = smooth(p, LAST + 0.12, LAST + HOME - 0.08);
    // A fully clear scene is not painted until it shows, which froze phones for a moment, so every scene stays faintly on.
    // The next scene melts in on top while the camera moves gently into the one below.
    arts.forEach((a, k) => { const o = k === i ? (e < 1 ? 1 : 0) : k === i + 1 ? e : 0; a.el.style.opacity = Math.max(o, 0.004); a.el.style.transform = `scale(${k === i ? 1 + e * 0.14 : 1})`; a.el.classList.toggle('here', k === here && Math.abs(s - k) < 0.3); });
    const A = rest(i), B = rest(i + 1), [x, y, size] = home > 0 ? onRoad(home) : A.map((v, k) => lerp(v, B[k], e)), turns = home > 0 ? home * 5 : e * 2, rolling = turns % 1 > 0.001;
    const f = Math.round((turns % 1) * 36) % 36;
    rivet.style.transform = `translate3d(${x}px,${y}px,0) scale(${size})`; rivet.classList.toggle('idle', !rolling);
    ball.style.transform = rolling ? `translateY(${-Math.abs(Math.sin(turns * Math.PI)) * 26}px)` : ''; ball.style.backgroundPosition = `${(f % 6) * 20}% ${Math.floor(f / 6) * 20}%`;
    words.forEach((w, k) => { const o = k === LAST ? smooth(s, k - 0.3, k - 0.12) : clamp((0.34 - Math.abs(s - k)) / 0.12); w.style.opacity = o; w.style.transform = `translateY(${wide ? -50 : 0}%) translateY(${(k - s) * 40}px)`; });
    hint.style.opacity = clamp(1 - p * 6);
    if (here !== shown) {
      shown = here;
      // Weak phones hold only this scene and its neighbours.
      if (low && ready) arts.forEach((a, k) => { const near = Math.abs(k - here) <= 1; a.el.style.display = near ? '' : 'none'; hold(a.el, near); });
      jumps.forEach((a, k) => k === here ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')); }
  }
  function tick(ms) {
    requestAnimationFrame(tick);
    const dt = Math.min(100, ms - last); last = ms;
    let want = clamp((scrollY - start) / span) * (LAST + HOME); if (still.matches) want = Math.round(want);
    // A mouse wheel jumps in steps; the story glides after it.
    p = p < 0 || still.matches || Math.abs(want - p) < 0.0008 ? want : p + (want - p) * (1 - Math.exp(-dt / 110));
    if (p !== drawn) { drawn = p; draw(); }
  }
  jumps.forEach((a, k) => a.addEventListener('click', ev => { ev.preventDefault(); scrollTo({ top: start + (k / (LAST + HOME)) * span, behavior: still.matches ? 'auto' : 'smooth' }); }));
  // Links into the old home page now live on the game's own page.
  if (/^#(gameplay|screenshots|features|coming-soon)$/.test(location.hash)) location.replace('/coalstride/#play');
  new ResizeObserver(resize).observe(stage); resize();
  // The first scene loads alone. Then come the others (weak phones: only the neighbour), so none holds up the scroll when it first shows.
  $('.art img').decode().catch(() => {}).then(() => {
    root.classList.add('full'); ready = true;
    if (low) { shown = drawn = -1; } else arts.forEach(a => hold(a.el, true));
  });
  requestAnimationFrame(tick);
})();
