import { $, lerp, finePointer } from './util.js';

const LINK_SEL = 'a, button, [role="button"], input, [tabindex]:not([tabindex="-1"])';

/** The cricket ball is the cursor. It rolls in the direction you move it. */
export function initCursor() {
  if (!finePointer()) return;

  const root = $('[data-cursor]');
  const beam = $('[data-cursor-beam]');
  const ball = $('[data-cursor-ball]');
  if (!root) return;

  document.body.classList.add('cursor-on');

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let bx = mx;
  let by = my;
  let lastX = mx;
  let spin = 0;

  window.addEventListener(
    'mousemove',
    (e) => {
      mx = e.clientX;
      my = e.clientY;

      const t = e.target;
      const overPoster = !!t.closest?.('[data-poster]');
      const overLink = !overPoster && !!t.closest?.(LINK_SEL);

      root.classList.toggle('is-poster', overPoster);
      root.classList.toggle('is-link', overLink);
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => (root.style.opacity = '0'));
  document.addEventListener('mouseenter', () => (root.style.opacity = '1'));

  // The beam trails the ball — that lag is what sells the roll.
  const tick = () => {
    bx = lerp(bx, mx, 0.16);
    by = lerp(by, my, 0.16);

    spin += (mx - lastX) * 1.6; // a ball travelling right spins clockwise
    lastX = mx;

    ball.style.transform = `translate3d(${mx}px, ${my}px, 0) rotate(${spin}deg)`;
    beam.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
    requestAnimationFrame(tick);
  };
  tick();
}

/** Buttons lean toward the cursor when it gets close. */
export function initMagnetic(els) {
  if (!finePointer()) return;

  els.forEach((el) => {
    const RADIUS = 70;
    const PULL = 6;

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const reach = Math.max(r.width, r.height) / 2 + RADIUS;

      if (dist > reach) {
        el.style.transform = '';
        return;
      }
      const strength = (1 - dist / reach) * PULL;
      el.style.transform = `translate(${(dx / dist || 0) * strength}px, ${
        (dy / dist || 0) * strength - strength * 0.4
      }px)`;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    el.addEventListener('mouseleave', () => {
      el.style.transition = 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)';
      el.style.transform = '';
      setTimeout(() => (el.style.transition = ''), 460);
    });
  });
}
