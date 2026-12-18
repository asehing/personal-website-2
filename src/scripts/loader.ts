// First-visit loader (Figma "loader", node 2304-25444): "I'm Ase!  a Visual Designer ... 0-100%".
// Motion after kopetzki.law's preloader (GSAP timeline), without their brand-blue band: the three items wipe in
// top-down, the counter runs 0 -> 100, the items wipe out, then the white screen wipes away top-down while the page's
// own entrance (reveal + navbar drop) starts under the moving edge. Timing: T below.
// Shown once per session; skipped with reduced motion (see the inline script in Base.astro).
const html = document.documentElement;
const P3 = 'cubic-bezier(.645,.045,.355,1)', P2 = 'cubic-bezier(.455,.03,.515,.955)'; // GSAP power3/power2.inOut
// Timing (ms), tuned by the user: speed scales everything; hold: time at 100%; wipe: the white screen's exit; enter: from exit start to the page entrance
const T = { speed: 0.7, hold: 600, wipe: 1100, enter: 200 };
const HIDDEN = 'inset(0% 0% 100% 0%)', SHOWN = 'inset(-20% -4% -20% -4%)', GONE = 'inset(100% 0% 0% 0%)'; // shown: room for descenders

function run() {
  const root = document.getElementById('loader');
  if (!html.classList.contains('loading') || !root) return done();
  root.classList.add('ld-on'); // keeps it on screen after html.loading is dropped
  const items = [...root.querySelectorAll<HTMLElement>('.ld-item')];
  const num = root.querySelector<HTMLElement>('.ld-num')!;

  const k = 1 / T.speed, ms = (v: number) => v * k;
  const EXIT = 1100 + T.hold; // the counter reaches 100% at 1.1s

  items.forEach((el, i) => el.animate([{ clipPath: HIDDEN }, { clipPath: SHOWN }], { duration: ms(700), delay: ms(100 + i * 50), easing: P3, fill: 'both' }));

  const c0 = performance.now() + ms(500), cDur = ms(600);
  const count = (now: number) => {
    const p = Math.min(1, Math.max(0, (now - c0) / cDur));
    num.textContent = String(Math.round(p * 100));
    if (p < 1) requestAnimationFrame(count);
  };
  requestAnimationFrame(count);

  setTimeout(() => {
    items.forEach((el, i) => el.animate([{ clipPath: SHOWN }, { clipPath: GONE }], { duration: ms(900), delay: ms(i * 60), easing: P2, fill: 'forwards' }));
    root.animate([{ clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: GONE }], { duration: ms(T.wipe), delay: ms(150), easing: P3, fill: 'forwards' })
      .finished.then(() => root.remove());
  }, ms(EXIT));
  setTimeout(done, ms(EXIT + T.enter)); // page entrance starts while the white is still sliding off
}

let fired = false;
function done() {
  if (fired) return; fired = true;
  try { sessionStorage.setItem('h2-seen', '1'); } catch {}
  html.classList.remove('loading');
  dispatchEvent(new Event('h2:loaded'));
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true }); else run();
