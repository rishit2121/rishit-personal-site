import { $, clamp, finePointer, reduced } from './util.js';

const FULL_NAME = 'RISHIT AGRAWAL';
const SHOOTING = ['Talkode', 'Spolm', 'Talkode & Spolm'];

/** Each letter thins out as the cursor passes it — the hero's one trick. */
export function initVariableName() {
  const host = $('[data-vf-name]');
  if (!host) return;

  const frag = document.createDocumentFragment();
  const letters = [];

  // Words wrap as units; letters inside them stay on one line.
  for (const word of FULL_NAME.split(' ')) {
    const wrapEl = document.createElement('span');
    wrapEl.className = 'vf-word';
    wrapEl.setAttribute('aria-hidden', 'true');

    for (const ch of word) {
      const span = document.createElement('span');
      span.className = 'vf';
      span.textContent = ch;
      letters.push(span);
      wrapEl.appendChild(span);
    }
    frag.appendChild(wrapEl);
  }
  host.appendChild(frag);

  if (!finePointer() || reduced()) return;

  const REACH = 190;
  let raf_ = 0;
  let mx = -9999;
  let my = -9999;

  const paint = () => {
    raf_ = 0;
    for (const l of letters) {
      const r = l.getBoundingClientRect();
      const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
      const falloff = 1 - clamp(d / REACH);
      l.style.fontVariationSettings = `"wght" ${Math.round(800 - 300 * falloff)}`;
    }
  };

  const schedule = () => {
    if (!raf_) raf_ = requestAnimationFrame(paint);
  };

  window.addEventListener(
    'mousemove',
    (e) => {
      mx = e.clientX;
      my = e.clientY;
      schedule();
    },
    { passive: true }
  );

  host.addEventListener('mouseleave', () => {
    mx = my = -9999;
    schedule();
  });
}

/** "Currently shooting:" types itself over and over. */
export function initTypewriter() {
  const out = $('[data-cycle-out]');
  if (!out) return;

  if (reduced()) {
    out.textContent = SHOOTING[SHOOTING.length - 1];
    return;
  }

  let i = 0;
  let ch = 0;
  let deleting = false;

  const tick = () => {
    const word = SHOOTING[i];
    ch += deleting ? -1 : 1;
    out.textContent = word.slice(0, ch);

    let wait = deleting ? 34 : 62;
    if (!deleting && ch === word.length) {
      wait = 3400;
      deleting = true;
    } else if (deleting && ch === 0) {
      deleting = false;
      i = (i + 1) % SHOOTING.length;
      wait = 420;
    }
    setTimeout(tick, wait);
  };

  tick();
}
