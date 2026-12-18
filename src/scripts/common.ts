// Shared by every page: copy e-mail (footer), the Yogyakarta clock (header) and the page transition.
// The site navigates client-side (Astro ClientRouter): the header is persisted between pages, everything else is swapped.
const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// copy e-mail (icon swaps to a check, tooltip pops) — the footer is new on every page, so bind on every page-load
document.addEventListener('astro:page-load', () => {
  const copy = $<HTMLButtonElement>('#copy'), tip = $('#tip');
  if (!copy) return;
  let copyTimer = 0;
  copy.addEventListener('click', async () => {
    const email = copy.dataset.email!;
    try { await navigator.clipboard.writeText(email); }
    catch { const t = Object.assign(document.createElement('textarea'), { value: email }); t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
    tip.textContent = 'Copied!'; copy.classList.add('done');
    clearTimeout(copyTimer); copyTimer = window.setTimeout(() => { copy.classList.remove('done'); tip.textContent = ''; }, 1600);
  });
});

// local time (Yogyakarta) as "10.41 AM" — the header is persisted, so one timer for the whole visit
const fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Jakarta', hour12: true });
const tickClock = () => {
  const clock = $<HTMLTimeElement>('#clock'); if (!clock) return;
  const parts = Object.fromEntries(fmt.formatToParts(new Date()).map((p) => [p.type, p.value]));
  $('#clock-t').textContent = `${parts.hour}.${parts.minute}`; $('#clock-p').textContent = parts.dayPeriod; clock.dateTime = `${parts.hour}:${parts.minute} ${parts.dayPeriod}`;
};
tickClock(); setInterval(tickClock, 15000);

// page transition (Figma "Section 2"): the navbar pill shrinks to the 46px avatar square while the page fades out,
// the page is swapped, then the pill stretches back to full width on the new page and its content fades in.
const SHRINK_MS = 420;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const k = 1.7; // duration multiplier chosen by the user: shrink 714ms, grow 1020ms (CSS --pt-k matches)
document.addEventListener('astro:before-preparation', (e: any) => {
  if (reduce) return;
  const bar = $('.bar'), load = e.loader;
  e.loader = async () => {
    document.documentElement.classList.add('pt-out');
    bar?.classList.add('collapsed');
    await Promise.all([load(), wait(SHRINK_MS * k)]);
  };
});
document.addEventListener('astro:after-swap', () => {
  if (reduce) return;
  const bar = $('.bar');
  requestAnimationFrame(() => requestAnimationFrame(() => bar?.classList.remove('collapsed')));
});

// content reveal, ported from officecommun.com: an IntersectionObserver (bottom margin -6%) marks .reveal blocks
// as they enter; blocks entering in the same batch are staggered 60ms apart (capped at 8). A block waits for its
// images to decode (at most 700ms). After 1.2s anything already on screen is shown regardless.
function reveal() {
  const els = [...document.querySelectorAll<HTMLElement>('.reveal')];
  if (reduce || document.hidden) { document.documentElement.classList.add('is-still'); els.forEach((el) => el.classList.add('is-in')); return; }
  const ready = (el: HTMLElement) => Promise.race([
    Promise.all([...el.querySelectorAll('img')].map((img) => (img.complete ? null : img.decode().catch(() => {})))),
    wait(700),
  ]);
  const io = new IntersectionObserver((entries) => {
    let i = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      io.unobserve(target);
      const d = `${Math.min(i++, 8) * 60}ms`, el = target as HTMLElement;
      ready(el).then(() => { el.style.setProperty('--d', d); el.classList.add('is-in'); });
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  els.forEach((el) => io.observe(el));
  setTimeout(() => els.forEach((el) => { const r = el.getBoundingClientRect(); if (r.height && r.top < innerHeight) el.classList.add('is-in'); }), 1200); // r.height: skip hidden blocks (Grid view) so they still reveal when shown
}
// on the first visit the loader covers the page: its entrance waits until the loader lets go (scripts/loader.ts)
document.addEventListener('astro:page-load', () => {
  if (document.documentElement.classList.contains('loading')) addEventListener('h2:loaded', reveal, { once: true }); else reveal();
});

// first visit only: the navbar drops in (officecommun's nav-in)
const navIn = () => { document.documentElement.classList.add('first-visit'); setTimeout(() => document.documentElement.classList.remove('first-visit'), 800); };
if (!reduce) { if (document.documentElement.classList.contains('loading')) addEventListener('h2:loaded', navIn, { once: true }); else navIn(); }
