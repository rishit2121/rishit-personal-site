export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;

/** Progress of `v` across [a, b], clamped to 0–1. */
export const norm = (v, a, b) => clamp((v - a) / (b - a || 1));

export const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => window.matchMedia('(pointer: fine)').matches;

/** rAF-coalesced wrapper — the only way anything in here touches scroll. */
export function raf(fn) {
  let queued = false;
  return (...args) => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fn(...args);
    });
  };
}

/** Fires `fn` once when `el` first crosses into view. */
export function once(el, fn, threshold = 0.35) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.disconnect();
        fn(e.target);
      }
    },
    { threshold }
  );
  io.observe(el);
  return io;
}

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
