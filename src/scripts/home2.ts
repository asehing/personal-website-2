// Home behaviour: infinite-canvas gallery (old /work engine, scaled down into the 398px column) and the Grid/Gallery switch.
const GAP = 32, ROW_SHIFT = 38, FRICTION = 0.92, WHEEL = 1;
const CARD_H = 500, TARGET_H = 157; // Figma: 157px-high tiles, i.e. the 500px cards at 31.4%
const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const mod = (a: number, b: number) => ((a % b) + b) % b;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// The site navigates client-side (Astro ClientRouter), so the gallery is set up on every visit to the home page.
function initHome() {
  if (!document.getElementById('canvas')) return;
  let alive = true;
  const page = $('#page'), root = $('#canvas'), measure = root.querySelector<HTMLElement>('.measure')!, scaler = root.querySelector<HTMLElement>('.scaler')!;
  const items = [...document.querySelectorAll<HTMLElement>('#works > .card')];

  let intro = true, cw = 0, ch = 0, nRows = 0, nCols = 0, dirty = true, rows: HTMLElement[] = [];
  const scale = TARGET_H / CARD_H;
  const pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, drag = { active: false, x: 0, y: 0, moved: 0 };

  function wrow(live: boolean) {
    const r = document.createElement('div');
    r.className = 'wrow';
    for (const li of items) {
      const c = document.createElement('div');
      c.className = li.className;
      c.innerHTML = li.innerHTML;
      c.querySelectorAll('img').forEach((i) => i.removeAttribute('loading')); // only 20 unique URLs: load eagerly so wrapped rows are never blank
      if (!live) c.querySelectorAll('a').forEach((a) => { a.tabIndex = -1; });
      r.appendChild(c);
    }
    return r;
  }

  function build() {
    if (!root.offsetWidth) return; // hidden (Grid view)
    measure.replaceChildren(wrow(true));
    cw = measure.offsetWidth; ch = measure.offsetHeight;
    const vw = root.offsetWidth / scale, vh = root.offsetHeight / scale;
    scaler.style.width = `${100 / scale}%`; scaler.style.height = `${100 / scale}%`; scaler.style.transform = `scale(${scale})`;
    if (!cw || !ch) { scaler.replaceChildren(); rows = []; return; }
    const R = cw + GAP, Z = ch + GAP, nr = Math.ceil(vh / Z) + 2, nc = Math.ceil(vw / R) + 2;
    if (nr === nRows && nc === nCols && !dirty) return;
    nRows = nr; nCols = nc; dirty = false; rows = [];
    const frag = document.createDocumentFragment();
    for (let r = 0; r < nr; r++) {
      const row = document.createElement('div'); row.className = 'row';
      const cp = document.createElement('div'); cp.className = 'copies';
      if (intro && !reduce) { cp.classList.add('enter'); cp.style.animationDelay = `${0.1 + r * 0.07}s`; }
      for (let c = 0; c < nc; c++) cp.appendChild(wrow(false));
      row.appendChild(cp); frag.appendChild(row); rows.push(row);
    }
    scaler.replaceChildren(frag);
    place();
  }

  function place() {
    if (!rows.length) return;
    const R = cw + GAP, Z = ch + GAP, V = (ROW_SHIFT / 100) * R, first = Math.floor(-pos.y / Z);
    for (let r = 0; r < rows.length; r++) {
      const a = first + r;
      rows[r].style.transform = `translate3d(${mod(a * V + pos.x, R) - R}px,${a * Z + pos.y}px,0)`;
    }
  }

  let last = performance.now();
  function tick(t: number) {
    const k = Math.min(64, t - last) / 16.667; last = t;
    if (!drag.active) {
      pos.x += vel.x * k; pos.y += vel.y * k;
      const f = Math.pow(FRICTION, k); vel.x *= f; vel.y *= f;
      if (Math.abs(vel.x) < 0.01) vel.x = 0;
      if (Math.abs(vel.y) < 0.01) vel.y = 0;
    }
    place(); if (alive) requestAnimationFrame(tick);
  }

  root.addEventListener('wheel', (e) => {
    e.preventDefault();
    const m = WHEEL * (1 - FRICTION) * (e.deltaMode === 1 ? 16 : 1);
    vel.x -= e.deltaX * m; vel.y -= e.deltaY * m;
  }, { passive: false });

  root.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    Object.assign(drag, { active: true, x: e.clientX, y: e.clientY, moved: 0 }); vel.x = vel.y = 0;
    root.classList.add('dragging');
    const move = (e: PointerEvent) => {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y, s = 1 / scale;
      drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
      pos.x += dx * s; pos.y += dy * s;
      vel.x = dx * s * 0.8 + vel.x * 0.2; vel.y = dy * s * 0.8 + vel.y * 0.2;
    };
    const up = () => {
      drag.active = false; root.classList.remove('dragging');
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  root.addEventListener('click', (e) => { if (drag.moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  root.addEventListener('dragstart', (e) => e.preventDefault());
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => build()) : null;
  ro?.observe(root);

  // Grid / Gallery switch
  const grid = $('#grid'), tabs = [...document.querySelectorAll<HTMLButtonElement>('.switch button')];
  function setView(v: string, introAnim = true) {
    page.dataset.view = v; grid.hidden = v !== 'grid';
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.view === v)));
    if (v === 'gallery') { intro = introAnim; dirty = true; build(); intro = false; } // canvas was display:none, rebuild
  }

  tabs.forEach((t) => t.addEventListener('click', () => setView(t.dataset.view!)));
  build(); intro = false; requestAnimationFrame(tick);

  // leaving the page (client-side navigation): stop the animation loop
  document.addEventListener('astro:before-swap', () => { alive = false; ro?.disconnect(); }, { once: true });
}
document.addEventListener('astro:page-load', initHome);
