import { $$, clamp, finePointer, reduced } from './util.js';

const MAX_TILT = 8;

export function initPosters() {
  const posters = $$('[data-poster]');

  posters.forEach((p, i) => {
    p.style.animationDelay = `${i * -2}s`; // knock the idle sway out of phase

    // Keyboard and touch get the reveal without the tilt.
    p.addEventListener('focus', () => p.classList.add('is-hot'));
    p.addEventListener('blur', () => p.classList.remove('is-hot'));

    if (!finePointer() || reduced()) {
      p.addEventListener('click', () => p.classList.toggle('is-hot'));
      return;
    }

    p.addEventListener('mouseenter', () => p.classList.add('is-hot'));

    p.addEventListener('mousemove', (e) => {
      const r = p.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      p.style.transform =
        `perspective(1000px) rotateY(${clamp(px, -0.5, 0.5) * 2 * MAX_TILT}deg) ` +
        `rotateX(${clamp(-py, -0.5, 0.5) * 2 * MAX_TILT}deg) translateZ(12px)`;
    });

    p.addEventListener('mouseleave', () => {
      p.classList.remove('is-hot');
      p.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
      p.style.transform = '';
      setTimeout(() => (p.style.transition = ''), 620);
    });
  });
}
