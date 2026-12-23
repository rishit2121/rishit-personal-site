import { $, $$, clamp, lerp, raf, reduced } from './util.js';

const LETTERBOX_VH = 6;

export function initScroll() {
  const scenes = $$('[data-scene]');
  const nav = $('[data-nav]');
  const chapters = $('[data-chapters]');
  const track = $('[data-chapters-track]');
  const bar = $('[data-chapters-progress]');
  const creditsPin = $('[data-credits-pin]');
  const roll = $('[data-credits-roll]');
  const fin = $('[data-fin]');

  const soft = reduced();
  let horizontal = !soft && window.innerWidth > 860;

  const update = () => {
    const vh = window.innerHeight;

    nav?.classList.toggle('is-stuck', window.scrollY > 40);

    // ── Letterbox: bars swell as a scene seam crosses mid-screen ──
    if (!soft) {
      const ref = vh * 0.5;
      const zone = vh * 0.34;
      let peak = 0;

      for (let i = 1; i < scenes.length; i++) {
        const top = scenes[i].getBoundingClientRect().top;
        peak = Math.max(peak, 1 - clamp(Math.abs(top - ref) / zone, 0, 1));
      }
      document.documentElement.style.setProperty(
        '--letterbox',
        `${(peak * LETTERBOX_VH * vh) / 100}px`
      );
    }

    // ── Scene "on air" state (drives the eyebrow slide-in) ──
    for (const s of scenes) {
      const r = s.getBoundingClientRect();
      s.classList.toggle('is-live', r.top < vh * 0.78 && r.bottom > vh * 0.22);
    }

    // ── Scene 03: scrolling down walks the reel right, up walks it back ──
    if (horizontal && chapters && track) {
      const r = chapters.getBoundingClientRect();
      const span = r.height - vh;
      const p = span > 0 ? clamp(-r.top / span) : 0;
      const maxX = Math.max(0, track.scrollWidth - window.innerWidth);
      track.style.transform = `translate3d(${-p * maxX}px, 0, 0)`;
      if (bar) bar.style.width = `${p * 100}%`;
    }

    // ── Scene 05: the credits roll ──
    if (creditsPin && roll && !soft) {
      const r = creditsPin.getBoundingClientRect();
      const span = r.height - vh;
      const p = span > 0 ? clamp(-r.top / span) : 0;
      const H = roll.offsetHeight;
      const start = (vh + H) / 2 - vh * 0.18;
      const end = -((vh + H) / 2) + vh * 0.18;
      roll.style.transform = `translate3d(0, ${lerp(start, end, p)}px, 0)`;
    }

    if (fin) {
      const r = fin.getBoundingClientRect();
      if (r.top < vh * 0.6 && r.bottom > 0) fin.classList.add('is-in');
    }
  };

  const onScroll = raf(update);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener(
    'resize',
    raf(() => {
      horizontal = !soft && window.innerWidth > 860;
      if (!horizontal && track) track.style.transform = '';
      update();
    }),
    { passive: true }
  );

  update();
  // Fonts landing changes measured heights; re-measure once they do.
  document.fonts?.ready.then(update);

  return update;
}

/** Generic "fade up when it enters" for content outside a pinned stage. */
export function initReveal(selectors) {
  const els = selectors.flatMap((s) => $$(s));
  els.forEach((el) => el.setAttribute('data-reveal', ''));

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    },
    { threshold: 0.18, rootMargin: '0px 0px -8% 0px' }
  );

  els.forEach((el) => io.observe(el));
}
